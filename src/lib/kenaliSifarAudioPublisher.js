import { reviewKenaliSifarLesson } from "../../base44/shared/kenaliSifarLessonReview.mjs";
import { reviewKenaliSifarTeroka } from "../../base44/shared/kenaliSifarTerokaReview.mjs";
import {
  audioBlockPayload, readZeroAudioManifest, validZeroAudioAsset, zeroAudioPlan, ZERO_AUDIO_STATIC, ZERO_PENCIL_COMPLETE_CLIP, ZERO_BASKET_REVEAL_CLIP, ZERO_CORE_INTRO_CLIP, ZERO_WELCOME_CLIP,
} from "../../base44/shared/kenaliSifarAudioPlan.mjs";

const configuredAppId = () => import.meta.env?.VITE_BASE44_APP_ID || "6a3f271e41dc4ee0d0d5abdf";

function summarizeAudio(blocks, plan, manifest, appId) {
  if (!plan) return null;
  const keys = Object.keys(plan);
  const savedKeys = new Set(keys.filter(id => validZeroAudioAsset(manifest[id], plan[id], appId)));
  const baked = new Set(ZERO_AUDIO_STATIC);
  const assigned = new Set();
  const block = type => audioBlockPayload(blocks.find(row => row.block_type === type));
  const row = (id, label, entries) => ({
    id, label, parts: entries.map(([key, part]) => {
      assigned.add(key);
      return { key, label: part, status: baked.has(key) ? "built-in" :
        savedKeys.has(key) ? "saved" : manifest[key] ? "stale" : "missing" };
    }),
  });
  const {revision} = reviewKenaliSifarTeroka(block("CONCEPT_CPA"),block("WORKED_EXAMPLE"));
  const copy = reviewKenaliSifarLesson({story:block("STORY_HOOK"),practice:block("INTERACTIVE_PRACTICE"),recap:block("KEY_TAKEAWAY"),quiz:block("KNOWLEDGE_CHECK"),terokaRevision:revision});
  const practice = copy.practice?.seed_data?.items;
  const flashes = copy.recap?.flashcards || [];
  const quiz = copy.quiz?.questions || [];
  const quizRows = quiz.map((q, i) => row("question-" + i, "Soalan " + (i % 5 + 1) + " · " + (q.stem || q.question || ""), [
    ["quiz-" + i, "Soalan dan pilihan jawapan"], ["quiz-" + i + "-feedback", "Penerangan jawapan betul"],
    ...(keys.includes("quiz-" + i + "-hint") ? [["quiz-" + i + "-hint", "Petunjuk selepas cubaan salah"]] : []),
  ]));
  const groups = [
    { title: "Misi", rows: [
      ...(keys.includes(ZERO_WELCOME_CLIP) ? [row(ZERO_WELCOME_CLIP, "Sedia untuk misi pertama?", [[ZERO_WELCOME_CLIP, "Sapaan pada butang Mula pengembaraan"]])] : []),
      row("mission", "Kad pembukaan", [[keys.includes("mission-r2") ? "mission-r2" : "mission","Cerita dan soalan"],["mission-result","Jawapan betul"],["mission-retry","Cuba lagi"]])] },
    { title: "Teroka", rows: [
      ...["Konkrit","Bergambar","Abstrak","Contoh berpandu"].map((label, i) => row("concept-" + i,label,[["concept-" + i,"Bacaan kad"]])),
      ...(keys.includes(ZERO_PENCIL_COMPLETE_CLIP) ? [row(ZERO_PENCIL_COMPLETE_CLIP, "Kotak pensel kosong", [[ZERO_PENCIL_COMPLETE_CLIP,"Penerangan selepas pensel terakhir"]])] : []),
      ...(keys.includes(ZERO_BASKET_REVEAL_CLIP) ? [row(ZERO_BASKET_REVEAL_CLIP, "Bakul Adam kosong", [[ZERO_BASKET_REVEAL_CLIP, "Bacaan selepas Lihat bilangan epal"]])] : []),
      ...keys.filter(key => /^worked-step-\d+$/.test(key)).map(key => row(key,"Langkah " + key.split("-").pop(),[[key,"Bacaan langkah"]])),
    ] },
    { title: "Cuba", rows: [
      ...(Array.isArray(practice) ? practice : []).map((item,i) => row("practice-" + i, "Kad " + (i+1) + " · " + (item.label || "Latihan"), [
        ["practice","Arahan bersama"], [/^(sifar|kosong|tiada_objek)$/i.test(String(item.category).trim()) ? "practice-feedback-empty" : "practice-feedback-full","Jawapan betul (dikongsi)"], ["practice-feedback-retry","Cuba lagi (dikongsi)"],
      ])),
      row("practice-number","Arahan bilangan (jika digunakan)",[["practice-number","Arahan bersama"]]),
    ] },
    { title: "Ingat dan Kad Imbas", rows: [
      row("recap","Kad rumusan",[["recap","Bacaan rumusan"]]),
      ...flashes.map((card,i)=>row("flash-"+i,"Kad imbas "+(i+1)+" · "+(card.term || ""),[["flash-"+i+"-front","Hadapan"],["flash-"+i+"-back","Belakang"]])),
    ] },
    { title: "Pengukuhan (5 soalan)", rows: [
      ...(keys.includes(ZERO_CORE_INTRO_CLIP) ? [row(ZERO_CORE_INTRO_CLIP, "Arahan pembukaan", [[ZERO_CORE_INTRO_CLIP, "Baca sekali sebelum soalan pertama"]])] : []),
      ...quizRows.slice(0,5),
    ] },
    { title: "Laluan Rahsia (5 soalan bonus)", rows: quizRows.slice(5) },
  ];
  const extras = keys.filter(key => !assigned.has(key));
  if (extras.length) groups.push({title:"Maklum balas berkongsi dan klip sedia ada", rows:[
    row("shared","Klip umum",extras.map(key=>[key,({
      "worked-guli-1":"Contoh guli: langkah 1","worked-guli-2":"Contoh guli: langkah 2","worked-guli-3":"Contoh guli: langkah 3",
      "worked-pencil-1":"Contoh pensel: langkah 1","worked-pencil-2":"Contoh pensel: langkah 2","worked-pencil-3":"Contoh pensel: langkah 3",
      "quiz-feedback-correct":"Jawapan betul umum","quiz-feedback-retry":"Cuba lagi (kuiz)",
      "practice-feedback-empty":"Bekas kosong","practice-feedback-full":"Bekas berisi","practice-feedback-retry":"Cuba lagi (latihan)",
    })[key] || key])),
  ]});
  return { saved: savedKeys.size, total: keys.length, complete: keys.length > 0 && savedKeys.size === keys.length, groups };
}

export async function inspectKenaliSifarAudio(blocks, appId = configuredAppId()) {
  return summarizeAudio(blocks, await zeroAudioPlan(blocks), readZeroAudioManifest(blocks), appId);
}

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
  const appId = configuredAppId();
  const plan = Object.entries(data.plan);
  let done = 0, reused = 0, generated = 0;
  let failure = null;
  const report = (label = "Menyimpan audio Suku Penyu...") =>
    onProgress?.({ completed: done, total: plan.length, reused, generated, label, coverage: summarizeAudio(blocks, data.plan, manifest, appId) });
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
    coverage: summarizeAudio(blocks, data.plan, durable, appId),
  };
}