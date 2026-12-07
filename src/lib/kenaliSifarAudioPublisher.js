
function payloadOf(row) {
  const raw = row?.payload ?? row?.content ?? {};
  return typeof raw === "string" ? JSON.parse(raw) : raw;
}

function stable(value) {
  if (Array.isArray(value)) return value.map(stable);
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(Object.keys(value).sort().filter(k => k !== "suku_audio").map(k => [k, stable(value[k])]));
}

export function zeroDraftAudioSignature(blocks = []) {
  return JSON.stringify(blocks.map(block => [block.block_type, stable(payloadOf(block))])
    .sort(([a], [b]) => a.localeCompare(b)));
}

export function sukuManifestEntry(entry, hash, appId) {
  if (!entry || entry.voice !== "leda" || entry.hash !== hash || !appId) return false;
  try {
    const url = new URL(entry.url);
    if (url.protocol !== "https:") return false;
    if (url.hostname === "media.base44.com") {
      return url.pathname.startsWith("/files/public/" + appId + "/");
    }
    if (url.hostname === "base44.app") {
      return url.pathname.startsWith("/api/apps/" + appId + "/files/mp/public/" + appId + "/") ||
        url.pathname.startsWith("/files/public/" + appId + "/");
    }
    return false;
  } catch { return false; }
}

export async function prepareKenaliSifarAudio({
  base44,
  versionId,
  blocks,
  onProgress,
  clipDelayMs = 0,
  retryDelaysMs = [],
}) {
  const story = blocks.find(row => row.block_type === "STORY_HOOK");
  if (!story?.id || story.lesson_version_id !== versionId || story.status !== "draft") {
    throw new Error("Simpan semula draf sebelum menyediakan audio.");
  }
  const raw = payloadOf(story);
  const manifest = { ...(raw.suku_audio || {}) };
  const { data } = await base44.functions.invoke("generateSukuPenyuVoice", { prepare_version_id: versionId });
  if (!data?.plan || !Object.keys(data.plan).length) throw new Error("Senarai audio draf tidak tersedia.");
  const appId = import.meta.env?.VITE_BASE44_APP_ID || "6a3f271e41dc4ee0d0d5abdf";
  const plan = Object.entries(data.plan);
  let done = 0, reused = 0, generated = 0;
  let failure = null;
  const report = (label = "Menyimpan audio Suku Penyu...") =>
    onProgress?.({ completed: done, total: plan.length, reused, generated, label });
  const persist = async () => {
    await base44.entities.LessonBlock.update(story.id, { payload: { ...raw, suku_audio: manifest } });
  };
  report();
  for (const [clip, hash] of plan) {
    try {
      if (sukuManifestEntry(manifest[clip], hash, appId)) { reused++; }
      else if (sukuManifestEntry(data.previous?.[clip], hash, appId)) {
        manifest[clip] = data.previous[clip];
        await persist();
        reused++;
      } else {
        if (generated > 0 && clipDelayMs > 0) {
          await new Promise(resolve => setTimeout(resolve, clipDelayMs));
        }
        let result = null;
        let lastInvokeErr = null;
        for (let attempt = 0; attempt <= retryDelaysMs.length; attempt++) {
          if (attempt > 0) {
            const waitMs = retryDelaysMs[attempt - 1];
            report(`Menunggu had kadar suara Leda (${Math.round(waitMs / 1000)}s), menyambung automatik...`);
            await new Promise(resolve => setTimeout(resolve, waitMs));
            report();
          }
          try {
            result = await base44.functions.invoke("generateSukuPenyuVoice", { prepare_version_id: versionId, clip });
            lastInvokeErr = null;
            break;
          } catch (invokeErr) {
            lastInvokeErr = invokeErr;
          }
        }
        if (lastInvokeErr) throw lastInvokeErr;
        const voice = result?.data;
        if (voice?.voiceVariant !== "leda" || voice.hash !== hash || !voice.audioBase64) {
          throw new Error("Klip asal Suku Penyu tidak tersedia.");
        }
        const bytes = Uint8Array.from(atob(voice.audioBase64), c => c.charCodeAt(0));
        if (bytes.length <= 44) throw new Error("Fail audio kosong.");
        const file = new File([bytes], "suku-" + hash + ".wav", { type: "audio/wav" });
        const core = base44.integrations.Core;
        const uploaded = await (core.UploadPublicFile || core.UploadFile).call(core, { file });
        const entry = { url: uploaded?.file_url || uploaded?.url, hash, voice: "leda" };
        if (!sukuManifestEntry(entry, hash, appId)) throw new Error("Storan audio tidak memulangkan pautan StudyQuest yang sah.");
        manifest[clip] = entry;
        await persist();
        generated++;
      }
      done++;
      report();
    } catch (error) {
      // Stop on provider limits. All previously completed clips are already persisted.
      failure = error?.response?.data?.error || error?.message || "Klip belum dapat dijana.";
      break;
    }
  }
  const stored = await base44.entities.LessonBlock.get(story.id);
  const storedPayload = payloadOf(stored);
  const durable = storedPayload.suku_audio ?? {};
  const saved = plan.filter(([clip, hash]) => sukuManifestEntry(durable[clip], hash, appId)).length;
  return {
    blocks: blocks.map(block => block.id === story.id ? { ...block, payload: storedPayload } : block),
    saved, total: plan.length, failure, complete: saved === plan.length,
  };
}
