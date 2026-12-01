// src/lib/lessonAudioPublisher.js
// Enjin Pra-Jana & Segerak Audio Kekal ke Storan Fail Base44 semasa Penerbitan (Publish)
// Menggunakan cincangan kandungan teks (content hash) supaya:
// - Nota yang tidak berubah mengguna semula fail audio sedia ada di Base44 (0 janaan baharu)
// - Nota yang disunting atau ditambah secara automatik dijana semula dan dikemas kini

import { getAgeTier } from "./ageTierConfig";
import { personalize } from "./personalize";
import {
  AUDIO_ACCENT_VERSION,
  base64ToUint8Array,
  computeClipHash,
  normalizeSpeechText,
} from "./teacherVoice";

const CPA_PHASES = [
  { key: "concrete", label: "Konkrit" },
  { key: "pictorial", label: "Bergambar" },
  { key: "abstract", label: "Abstrak" },
];

/**
 * Mengumpul semua rekod audio_manifest sedia ada daripada senarai blok pelajaran.
 */
export function collectManifestFromBlocks(blocks = []) {
  const merged = {};
  (blocks || []).forEach((block) => {
    const bag = block?.content?.audio_manifest || block?.payload?.audio_manifest;
    if (bag && typeof bag === "object") {
      Object.entries(bag).forEach(([hash, entry]) => {
        const url = typeof entry === "string" ? entry : entry?.url;
        if (hash && typeof url === "string" && /^https?:\/\//i.test(url)) {
          merged[hash] = typeof entry === "string" ? { url } : entry;
        }
      });
    }
  });
  return merged;
}

/**
 * Mendapatkan manifest audio terdahulu daripada LessonBlock yang pernah diterbitkan di Base44
 * untuk kod SP yang sama, supaya nota yang tidak berubah tidak perlu dijana semula.
 */
export async function fetchExistingPublishedManifest(base44, spCode) {
  if (!base44?.entities?.LessonBlock || !spCode) return {};
  try {
    const existingBlocks = await base44.entities.LessonBlock.filter({
      sp_code: spCode,
      status: "published",
    });
    return collectManifestFromBlocks(existingBlocks || []);
  } catch {
    return {};
  }
}

/**
 * Mengekstrak senarai klip suara yang tepat daripada setiap blok pelajaran
 * (mesti sepadan 100% dengan teks yang dibaca oleh TeacherVoiceButton di UI).
 */
export function extractLessonAudioClips(lesson) {
  const meta = lesson?.meta || lesson?.metadata || {};
  const ageTier = getAgeTier(meta.grade || "Tahun 1");
  const ageTierId = ageTier?.id || "early_primary";
  const blocks = lesson?.blocks || [];
  const clips = [];

  blocks.forEach((block, blockIdx) => {
    const content = block?.content || block?.payload || {};
    const type = String(block?.block_type || "").toUpperCase();

    if (type === "STORY_HOOK") {
      const storyText = personalize(content.story_text || "", "Adik");
      const challengeText = personalize(content.help_continuation || "", "Adik");
      const dialogue = personalize(content.mascot_dialogue || "", "Adik");
      const fullNarration = [
        storyText,
        challengeText ? `Cabaran hari ini: ${challengeText}` : "",
        content.tts_script || dialogue,
      ]
        .filter(Boolean)
        .join(". ");

      if (normalizeSpeechText(fullNarration)) {
        clips.push({
          blockIdx,
          label: "Kisah Permulaan",
          text: fullNarration,
          mode: "story",
          ageTierId,
        });
      }
    } else if (type === "CONCEPT_CPA") {
      CPA_PHASES.forEach((phase) => {
        const phaseContent = content[phase.key] || {};
        const titleText = personalize(phaseContent.title || phase.label, "Adik");
        const explanationText = personalize(phaseContent.explanation || "", "Adik");
        const keyTermText =
          phase.key === "abstract" && phaseContent.key_term
            ? `Istilah penting: ${phaseContent.key_term}. ${personalize(
                phaseContent.key_definition || "",
                "Adik"
              )}`
            : "";
        const narration = `${titleText}. ${explanationText}. ${keyTermText}`;
        if (normalizeSpeechText(narration)) {
          clips.push({
            blockIdx,
            label: `Nota CPA (${phase.label})`,
            text: narration,
            mode: "note",
            ageTierId,
          });
        }
      });
    } else if (type === "WORKED_EXAMPLE") {
      const problem = personalize(content.problem_statement || "", "Adik");
      const steps = Array.isArray(content.solution_steps) ? content.solution_steps : [];
      const allStepsText = steps
        .map((s, idx) => `Langkah ${idx + 1}. ${personalize(s, "Adik")}`)
        .join(". ");
      const exampleNarration = `Soalan contoh. ${problem}. ${allStepsText}`;
      if (normalizeSpeechText(problem)) {
        clips.push({
          blockIdx,
          label: "Contoh Terbimbing",
          text: exampleNarration,
          mode: "note",
          ageTierId,
        });
      }
    } else if (type === "INTERACTIVE_PRACTICE") {
      const instruction = personalize(
        content.instruction || "Selesaikan aktiviti interaktif di bawah.",
        "Adik"
      );
      const text = `Latihan interaktif. ${instruction}`;
      if (normalizeSpeechText(text)) {
        clips.push({
          blockIdx,
          label: "Arahan Latihan Interaktif",
          text,
          mode: "note",
          ageTierId,
        });
      }
    } else if (type === "KEY_TAKEAWAY") {
      const points = (content.summary_points || []).map((p) => personalize(p, "Adik"));
      const tip = personalize(content.memory_tip || "", "Adik");
      const poster = content.poster || null;
      const summaryNarration = [
        poster?.posterTitle
          ? `Poster rumusan: ${poster.posterTitle}.`
          : "Rumusan pelajaran hari ini.",
        poster?.tagline || "",
        ...points.map((pt, i) => `Isi penting ${i + 1}. ${pt}`),
        tip ? `Petua emas cikgu: ${tip}` : "",
      ]
        .filter(Boolean)
        .join(". ");

      if (normalizeSpeechText(summaryNarration)) {
        clips.push({
          blockIdx,
          label: "Poster Rumusan",
          text: summaryNarration,
          mode: "summary",
          ageTierId,
        });
      }

      const flashcards = Array.isArray(content.flashcards) ? content.flashcards : [];
      flashcards.forEach((fc, idx) => {
        const term = personalize(fc.term || "", "Adik");
        const def = personalize(fc.definition || "", "Adik");
        if (normalizeSpeechText(term)) {
          clips.push({
            blockIdx,
            label: `Kad Imbas #${idx + 1} (Depan)`,
            text: term,
            mode: "note",
            ageTierId,
          });
        }
        if (normalizeSpeechText(term) && normalizeSpeechText(def)) {
          clips.push({
            blockIdx,
            label: `Kad Imbas #${idx + 1} (Jawapan)`,
            text: `${term}. Maksudnya: ${def}`,
            mode: "note",
            ageTierId,
          });
        }
      });
    } else if (type === "KNOWLEDGE_CHECK") {
      const questions = Array.isArray(content.questions) ? content.questions : [];
      questions.forEach((q, idx) => {
        const stem = personalize(q.question || q.stem || "", "Adik");
        const options = Array.isArray(q.options)
          ? q.options.map((o) =>
              personalize(typeof o === "string" ? o : o?.text || "", "Adik")
            )
          : [];
        const optionsSpoken = options
          .map((opt, oIdx) => `Pilihan ${String.fromCharCode(65 + oIdx)}: ${opt}`)
          .join(". ");
        const questionNarration = `${stem} ${optionsSpoken}.`;

        if (normalizeSpeechText(stem)) {
          clips.push({
            blockIdx,
            label: `Soalan PBD #${idx + 1}`,
            text: questionNarration,
            mode: "quiz",
            ageTierId,
          });
        }

        const explanation = personalize(q.explanation || "", "Adik");
        if (normalizeSpeechText(explanation)) {
          clips.push({
            blockIdx,
            label: `Penerangan Soalan #${idx + 1}`,
            text: `Penerangan jawapan. ${explanation}`,
            mode: "note",
            ageTierId,
          });
        }
      });
    }
  });

  return clips;
}

/**
 * Menjana satu klip audio melalui /api/tts lalu memuat naiknya secara kekal ke storan Base44.
 */
async function generateAndUploadSingleClip({ base44, clip, voiceId, hash }) {
  const normalizedText = normalizeSpeechText(clip.text, "Adik");
  let bytes = null;
  let mimeType = "audio/wav";

  const ttsRes = await fetch("/api/tts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text: normalizedText,
      voiceId,
      ageTierId: clip.ageTierId,
      mode: clip.mode,
    }),
  }).catch(() => null);

  const contentType = ttsRes ? ttsRes.headers.get("content-type") || "" : "";

  if (ttsRes && ttsRes.ok && contentType.includes("application/json")) {
    const data = await ttsRes.json().catch(() => ({}));
    if (data?.audioBase64) {
      bytes = base64ToUint8Array(data.audioBase64);
      mimeType = data.mimeType || "audio/wav";
    }
  } else if (
    (!ttsRes || ttsRes.status === 404 || ttsRes.status === 405 || !contentType.includes("application/json")) &&
    base44?.functions?.invoke
  ) {
    try {
      const fnRes = await base44.functions.invoke("generateTeacherVoice", {
        text: normalizedText,
        voiceId,
        ageTierId: clip.ageTierId,
        mode: clip.mode,
      });
      const fnData = fnRes?.data;
      if (fnData?.audioBase64) {
        bytes = base64ToUint8Array(fnData.audioBase64);
        mimeType = fnData.mimeType || "audio/wav";
      } else if (fnData?.audioUrl) {
        const audioFetch = await fetch(fnData.audioUrl);
        if (audioFetch.ok) {
          const buf = await audioFetch.arrayBuffer();
          bytes = new Uint8Array(buf);
          mimeType = audioFetch.headers.get("content-type") || "audio/mpeg";
        }
      }
    } catch {
      // Jatuh ke ralat TTS_SERVER_UNAVAILABLE di bawah
    }
  }

  if (!bytes) {
    if (!ttsRes || ttsRes.status === 404 || ttsRes.status === 405 || !contentType.includes("application/json")) {
      const err = new Error("TTS_SERVER_UNAVAILABLE");
      err.code = "TTS_SERVER_UNAVAILABLE";
      throw err;
    }
    const errData = await ttsRes.json().catch(() => ({}));
    throw new Error(errData?.error || `Gagal menjana audio (${clip.label}).`);
  }

  const ext = mimeType.includes("mpeg") || mimeType.includes("mp3") ? "mp3" : "wav";
  const file = new File([bytes], `studyquest_${hash}.${ext}`, { type: mimeType });

  const uploadRes = await base44.integrations.Core.UploadFile({ file });
  const fileUrl = uploadRes?.file_url || uploadRes?.url;
  if (!fileUrl) {
    throw new Error(`Gagal memuat naik audio ke storan Base44 (${clip.label}).`);
  }

  return {
    url: fileUrl,
    voiceId,
    mode: clip.mode,
    accentVersion: AUDIO_ACCENT_VERSION,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Pra-jana & segerakkan semua klip audio pelajaran ke storan kekal Base44 secara pintar:
 * - Klip yang teksnya tidak berubah menggunakan semula URL Base44 sedia ada (jimat kos & pantas)
 * - Klip yang teksnya disunting / baharu dijana semula dan dimuat naik secara automatik
 * - Klip lapuk dibuang daripada manifest versi terbaharu
 */
export async function pregenerateAndUploadLessonAudio({
  base44,
  lesson,
  voices = ["cikgu_aisyah"],
  existingManifest = {},
  onProgress,
}) {
  const clips = extractLessonAudioClips(lesson);
  const localManifest = {
    ...(lesson?.audio_manifest || {}),
    ...collectManifestFromBlocks(lesson?.blocks || []),
    ...(existingManifest || {}),
  };

  // Bina senarai tugas unik mengikut (hash)
  const taskMap = new Map();
  const blockHashes = new Map(); // blockIdx -> Set<hash>

  clips.forEach((clip) => {
    voices.forEach((voiceId) => {
      const hash = computeClipHash({
        text: clip.text,
        voiceId,
        ageTierId: clip.ageTierId,
        mode: clip.mode,
      });

      if (!blockHashes.has(clip.blockIdx)) {
        blockHashes.set(clip.blockIdx, new Set());
      }
      blockHashes.get(clip.blockIdx).add(hash);

      if (!taskMap.has(hash)) {
        taskMap.set(hash, { hash, clip, voiceId });
      }
    });
  });

  const tasks = Array.from(taskMap.values());
  const total = tasks.length;
  const nextManifest = {};

  let completed = 0;
  let reused = 0;
  let generated = 0;
  let failed = 0;
  let ttsUnavailable = false;

  const notify = (label = "") => {
    if (typeof onProgress === "function") {
      onProgress({ completed, total, reused, generated, failed, label });
    }
  };

  notify("Menyemak perubahan teks nota...");

  // Asingkan tugas yang boleh diguna semula vs tugas yang perlu dijana baharu
  const toGenerate = [];
  tasks.forEach((task) => {
    const existing = localManifest[task.hash];
    const existingUrl = typeof existing === "string" ? existing : existing?.url;
    if (existingUrl && /^https?:\/\//i.test(existingUrl)) {
      nextManifest[task.hash] =
        typeof existing === "string"
          ? { url: existingUrl, voiceId: task.voiceId, mode: task.clip.mode }
          : existing;
      reused++;
      completed++;
    } else {
      toGenerate.push(task);
    }
  });

  notify(
    toGenerate.length === 0
      ? "Semua audio telah terkini!"
      : `Menjana ${toGenerate.length} klip baharu (${reused} diguna semula)...`
  );

  // Jana dan muat naik klip yang berubah/baharu dengan konkurensi terkawal (2 serentak)
  const CONCURRENCY = 2;
  let cursor = 0;

  async function worker() {
    while (cursor < toGenerate.length && !ttsUnavailable) {
      const idx = cursor++;
      const task = toGenerate[idx];
      try {
        notify(`Menjana & menyimpan: ${task.clip.label}`);
        const entry = await generateAndUploadSingleClip({
          base44,
          clip: task.clip,
          voiceId: task.voiceId,
          hash: task.hash,
        });
        nextManifest[task.hash] = entry;
        generated++;
      } catch (err) {
        if (err?.code === "TTS_SERVER_UNAVAILABLE") {
          ttsUnavailable = true;
          return;
        }
        failed++;
      } finally {
        completed++;
        notify(`Disegerakkan ${completed}/${total} klip`);
      }
    }
  }

  if (toGenerate.length > 0) {
    const workerCount = Math.min(CONCURRENCY, toGenerate.length);
    await Promise.all(Array.from({ length: workerCount }, () => worker()));
  }

  // Sematkan hanya manifest yang masih aktif ke dalam setiap blok pelajaran
  // (teks lama yang telah diubah/dibuang secara automatik digugurkan)
  const enrichedBlocks = (lesson?.blocks || []).map((block, blockIdx) => {
    const hashesForBlock = blockHashes.get(blockIdx);
    const blockManifest = {};
    if (hashesForBlock) {
      hashesForBlock.forEach((h) => {
        if (nextManifest[h]) {
          blockManifest[h] = nextManifest[h];
        }
      });
    }

    const baseContent = block.content || block.payload || {};
    return {
      ...block,
      content: {
        ...baseContent,
        audio_manifest: blockManifest,
      },
    };
  });

  return {
    enrichedLesson: {
      ...lesson,
      audio_manifest: nextManifest,
      blocks: enrichedBlocks,
    },
    stats: {
      total,
      reused,
      generated,
      failed,
      synced: reused + generated,
      ttsUnavailable,
    },
  };
}
