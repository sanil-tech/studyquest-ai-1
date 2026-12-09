import { narrationScript } from "../../shared/reviewedNumberNarration.mjs";
import { reviewedNumberEnding } from "../../shared/reviewedNumberEnding.mjs";
import { createClientFromRequest } from "npm:@base44/sdk@0.8.64";

import { ZERO_AUDIO_LESSON_ID, ZERO_WELCOME_CLIP, ZERO_CORE_INTRO_CLIP, ZERO_BASKET_REVEAL_CLIP, ZERO_PENCIL_COMPLETE_CLIP, audioBlockPayload, zeroAudioPlan, zeroVersionScripts, readZeroAudioManifest } from "../../shared/kenaliSifarAudioPlan.mjs";
import { ZERO_ACCESS_REVIEW } from "../../shared/kenaliSifarAccessibleReview.mjs";
import { requireRole, verifyChildSessionToken } from "../../shared/authGuard.ts";

// Skrip ujian tetap: tiada nama murid atau teks bebas dihantar kepada penjana.
const scripts: Readonly<Record<string, string>> = Object.freeze({
  mission: "Hai, adik! Hari ini kita belajar cara menyebut bilangan apabila tiada apa-apa di dalam bekas. Di beranda rumah, Aina dan Adam meletakkan bakul masing-masing di atas meja. Adam menjenguk ke dalam bakulnya. Berapakah bilangan epal di dalam bakul Adam?",
  "mission-result": "Bakul Adam masih ada, tetapi tiada epal di dalamnya. Kita tulis angka sifar.",
  "mission-retry": "Cuba lagi. Lihat bakul Adam di sebelah kanan. Ada epal di dalamnya?",
  "practice-feedback-empty": "Betul. Bekas masih ada, tetapi tiada isi. Bilangannya sifar.",
  "practice-feedback-full": "Betul. Bekas ini ada isi, jadi bilangannya bukan sifar.",
  "practice-feedback-retry": "Cuba lagi. Perhatikan sama ada bekas itu berisi atau kosong.",
  "practice-number": "Lihat mangkuk. Berapa biji epal di dalamnya? Ketik satu nombor.",
  "worked-guli-1": "Lihat bekas Adam.",
  "worked-guli-2": "Ada guli di dalamnya? Tiada.",
  "worked-guli-3": "Jadi, Adam ada sifar guli. Kita sebut sifar.",
  "worked-pencil-1": "Lihat Kotak B.",
  "worked-pencil-2": "Ada pensel di dalamnya? Tiada.",
  "worked-pencil-3": "Jadi, ada sifar batang pensel dalam Kotak B.",
  "concept-0": "Aina dan Adam masing-masing ada satu bakul. Jika ada bekas di rumah, lihat satu bekas berisi dan satu lagi tanpa isi.",
  "concept-1": "Ini rajah bakul yang sama: lima epal untuk Aina dan tiada epal untuk Adam. Bakul Adam masih ada.",
  "concept-2": "Apabila tiada epal di dalam bakul, bilangan epal ialah sifar. Kita sebut sifar.",
  "concept-3": "Lihat dua kotak ini. Kotak manakah yang tidak berisi pensel?",
  practice: "Lihat bekas dalam kad. Ketik Ada isi atau Tiada isi.",
  recap: "Bakul Adam masih ada, tetapi tiada epal di dalamnya. Kita tulis angka sifar.",
  "quiz-feedback-correct": "Bagus! Jawapan kamu betul.",
  "quiz-feedback-retry": "Cuba lagi. Baca soalan sekali lagi. Fikirkan maksud sifar.",
  "quiz-guide-five-core": "Jawab lima soalan untuk ingat apa yang kamu belajar. Ini bukan ujian. Selepas itu, kamu boleh tamat atau buka Laluan Rahsia.",
  "quiz-guide-five-practice": "Selamat datang ke Laluan Rahsia! Ada lima soalan bonus. Kamu boleh berhenti bila-bila masa. Hasil pengukuhan kamu tetap sama.",
  "quiz-guide-core": "Jawab tiga soalan, satu demi satu. Semak pilihan kamu, kemudian hantar jawapan.",
  "quiz-guide-practice": "Mari cuba dengan bekas dan objek lain. Latihan ini tidak mengubah keputusan kuiz tadi.",
  // Reviewed Kenali Sifar version 2 teaching-card copy. No names from pupil accounts.
  "published-6b0f58757ce65866b848cf77-concept-0": "Bayangkan kita ada dua buah kotak pensel. Kotak pertama ada pensel, manakala kotak kedua tiada apa-apa isi di dalamnya. Keadaan tiada objek di dalam kotak itulah kita panggil sebagai sifar.",
  "published-6b0f58757ce65866b848cf77-concept-1": "Lihat rajah di bawah yang menunjukkan perbezaan antara kumpulan yang mempunyai objek dan kumpulan yang sifar. Sifar ditulis dengan simbol angka sifar.",
  "published-6b0f58757ce65866b848cf77-concept-2": "Apabila kita membilang objek dan mendapati tiada apa-apa, kita menggunakan simbol nombor sifar. Sifar bermaksud tiada objek yang dikira.",
  "published-6b0f58757ce65866b848cf77-concept-3": "Aina ada tiga biji guli dalam satu bekas. Adam pula ada bekas yang kosong. Berapakah guli yang ada dalam bekas Adam?",
  "published-6b0f58757ce65866b848cf77-recap": "Sifar bermaksud tiada objek. Bekas yang kosong mempunyai nilai sifar. Simbol bagi sifar ditulis sebagai sifar.",
});

const fixedQuiz: Readonly<Record<string, string>> = Object.freeze({
  "quiz-fixed-identify": "Pinggan manakah yang tiada biskut? Pilihan jawapan. Pinggan A. Pinggan B. Kedua-duanya.",
  "quiz-fixed-symbol": "Kotak Rizal tidak berisi pensel. Pilih nombor yang menunjukkan bilangan pensel. Pilihan jawapan. Sifar. Satu. Dua.",
  "quiz-fixed-explain": "Alya nampak mangkuk kosong. Apakah yang masih ada? Pilihan jawapan. Buah sahaja. Buah dan mangkuk. Mangkuk sahaja.",
  "quiz-fixed-match-word": "Lihat angka dalam soalan. Bagaimanakah kita menyebut nombor ini? Pilihan jawapan. Satu. Sifar. Dua.",
  "quiz-fixed-one-box": "Di atas meja ada satu kotak tanpa pensel. Berapakah bilangan pensel di dalamnya? Pilihan jawapan. Satu pensel. Dua pensel. Sifar pensel.",
  "quiz-fixed-register": "Guru mahu merekod bilangan guli dalam beg kosong. Apakah yang ditulis? Pilihan jawapan. Sifar. Satu. Tiga.",
  "quiz-fixed-distinguish": "Yang manakah bukan sifar biskut? Pilihan jawapan. Pinggan tanpa biskut. Pinggan dengan satu biskut. Kotak tanpa biskut.",
  "quiz-fixed-select-container": "Suku Penyu meminta kamu tunjuk bekas yang mempunyai sifar epal. Bekas mana patut dipilih? Pilihan jawapan. Bakul dengan dua epal. Mangkuk dengan satu epal. Mangkuk tanpa epal.",
  "quiz-fixed-spot-error": "Irfan tulis satu kerana nampak satu pinggan kosong. Dia diminta merekod bilangan kuih. Apakah yang betul? Pilihan jawapan. Sifar, kerana tiada kuih. Satu, kerana ada pinggan. Dua, kerana pinggan itu bulat.",
  "quiz-fixed-make-example": "Suku Penyu mahu satu contoh yang sepadan dengan nombor sifar. Pernyataan mana betul? Pilihan jawapan. Ada dua buku dalam beg. Tiada pemadam dalam bekas. Ada satu bola di dalam bakul.",
});

const yearOneFallback: Readonly<Record<string, string>> = Object.freeze({
  "mission-retry": "Cuba lagi. Lihat bakul Adam. Ada epal di dalamnya?",
  "practice-feedback-empty": "Betul. Bekas itu kosong. Bilangannya sifar.",
  "practice-feedback-full": "Betul. Bekas itu ada isi. Bilangannya bukan sifar.",
  "practice-feedback-retry": "Cuba lagi. Lihat bekas itu. Ada isi?",
  "practice-number": "Lihat mangkuk. Ada berapa biji epal? Pilih satu nombor.",
  practice: "Lihat bekas itu. Pilih Ada isi atau Tiada isi.",
});

const style = "Bahasa Melayu Malaysia semula jadi. Suku Penyu ialah watak kartun rekaan dengan suara bernada muda, ceria dan lembut, seperti rakan yang mengajak murid meneroka. Baca pada tempo sederhana, dengan sebutan yang jelas untuk murid Tahun Satu. Berhenti sekejap antara ayat. Sebut 'sifar' dengan jelas. Tanpa muzik atau kesan bunyi.";

type Clip = { voiceId: "suku_penyu"; voiceVariant?: "leda" | "sunny" } & (
  { audioBase64: string; mimeType: "audio/wav" } | { audioUrl: string; mimeType: "audio/mpeg" }
);
type OutputPart = { type?: string; data?: string; mime_type?: string; mimeType?: string };
type OutputStep = { type?: string; content?: OutputPart[] };
const cache = new Map<string, Promise<Clip>>();
const MAX_CACHE_CLIPS = 48;
const QUOTA_COOLDOWN_MS = 60_000;
let directQuotaUntil = 0;
let gatewayQuotaUntil = 0;

function quotaUntil(response: Response): number {
  const retryAfter = response.headers.get("Retry-After");
  const seconds = /^\d+$/.test(retryAfter || "") ? Number(retryAfter) * 1000 : 0;
  const date = retryAfter ? Date.parse(retryAfter) : NaN;
  return Math.max(Date.now() + QUOTA_COOLDOWN_MS, Date.now() + seconds, Number.isFinite(date) ? date : 0);
}

function bytesToBase64(bytes: Uint8Array): string {
  let value = "";
  for (let i = 0; i < bytes.length; i += 8192) {
    value += String.fromCharCode(...bytes.subarray(i, i + 8192));
  }
  return btoa(value);
}


function wavOutput(data: string, mime: string): string {
  const raw = atob(data);
  if (raw.startsWith("RIFF") && raw.slice(8, 12) === "WAVE" && raw.length > 44) return data;
  if (!/^audio\/(?:l16|pcm)(?:;|$)/i.test(mime) || !raw.length || raw.length % 2) {
    throw new Error("Format audio watak tidak disokong.");
  }
  const rate = Number(/\brate=(\d+)/i.exec(mime)?.[1] || 24000);
  const header = new Uint8Array(44);
  const view = new DataView(header.buffer);
  for (const [offset, code] of [[0,"RIFF"],[8,"WAVE"],[12,"fmt "],[36,"data"]] as const) {
    header.set(new TextEncoder().encode(code), offset);
  }
  view.setUint32(4, 36 + raw.length, true);
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  view.setUint32(40, raw.length, true);
  return btoa(String.fromCharCode(...header) + raw);
}

async function generateClip(text: string, key: string): Promise<Clip> {
  for (const model of ["gemini-3.8-flash-lite-tts", "gemini-3.8-flash-tts"]) {
    try {
      const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        signal: AbortSignal.timeout(12_000),
        body: JSON.stringify({
          model,
          store: false,
          input: [{ type: "user_input", content: [{ type: "text", text,
            annotations: [{ type: "speech_metadata", style }],
          }] }],
          response_format: { type: "audio" },
          generation_config: { speech_config: [{ voice: "Leda" }] },
        }),
      });
      if (!response.ok) {
        console.warn("[SukuPenyu] Gemini status", model, response.status);
        if (response.status === 429) {
          directQuotaUntil = quotaUntil(response);
          break;
        }
        if ([401, 403].includes(response.status)) break;
        continue;
      }
      const output = await response.json();
      const parts: OutputPart[] = (output?.steps || [])
        .filter((step: OutputStep) => step.type === "model_output")
        .flatMap((step: OutputStep) => step.content || []);
      const audio = parts.findLast((part) => part.type === "audio" && part.data);
      if (audio?.data) {
        return {
          audioBase64: wavOutput(audio.data, audio.mime_type || audio.mimeType || ""),
          mimeType: "audio/wav", voiceId: "suku_penyu", voiceVariant: "leda",
        };
      }
      console.warn("[SukuPenyu] Gemini returned no audio", model);
    } catch {
      console.warn("[SukuPenyu] Gemini audio request or decoding failed", model);
    }
  }
  throw new Error("Suara watak tidak tersedia.");
}

type AudioAttempt = { route: "gemini" | "base44"; status: number | "transport" | "unavailable" | "no-audio" };

type Gateway = {
  connection?: () => { baseURL?: string; token?: string; headers?: Record<string, string> };
};

// Use the same server-side gateway already used by generateTeacherVoice, but
// lock the voice to Leda. No credentials or untrusted text are accepted from clients.
async function generateGatewayClip(text: string, gateway?: Gateway, useCeriaGateway = false, report?: AudioAttempt[]): Promise<Clip> {
  let connection: ReturnType<NonNullable<Gateway["connection"]>> | undefined;
  try {
    connection = gateway?.connection?.();
  } catch {
    console.warn("[SukuPenyu] Leda gateway connection unavailable");
    report?.push({route:"base44",status:"unavailable"});
    throw new Error("Laluan audio tidak tersedia.");
  }
  const base = String(connection?.baseURL || "").replace(/\/+$/, "");
  const token = connection?.token;
  if (!base.startsWith("https://") || !token) {
    console.warn("[SukuPenyu] Leda gateway configuration unavailable");
    report?.push({route:"base44",status:"unavailable"});
    throw new Error("Laluan audio tidak tersedia.");
  }
  for (const model of useCeriaGateway ? ["gemini_2_5_flash_tts"] : ["google/gemini-3.8-flash-tts", "google/gemini-3.8-flash-lite-tts"]) {
    let response: Response;
    try {
      response = await fetch(base + "/audio/speech", {
        method: "POST",
        headers: {
          ...connection?.headers,
          Authorization: "Bearer " + token,
          "Content-Type": "application/json",
        },
        signal: AbortSignal.timeout(12_000),
        body: JSON.stringify({ model, input: text, voice: "Leda", ...(useCeriaGateway ? {} : { instructions: style }), response_format: "wav" }),
      });
    } catch {
      report?.push({route:"base44",status:"transport"});
      console.warn("[SukuPenyu] Leda gateway transport failed", model);
      continue;
    }
    if (!response.ok) {
      report?.push({route:"base44",status:response.status});
      console.warn("[SukuPenyu] Leda gateway status", model, response.status);
      if (response.status === 429) {
        gatewayQuotaUntil = quotaUntil(response);
        break;
      }
      if ([401, 403].includes(response.status)) break;
      continue;
    }
    try {
      const bytes = new Uint8Array(await response.arrayBuffer());
      const audioBase64 = wavOutput(bytesToBase64(bytes), response.headers.get("Content-Type") || "");
      report?.push({route:"base44",status:200});
      console.info("[SukuPenyu] Leda audio ready via Base44 gateway");
      return { audioBase64, mimeType: "audio/wav", voiceId: "suku_penyu", voiceVariant: "leda" };
    } catch {
      report?.push({route:"base44",status:"no-audio"});
      console.warn("[SukuPenyu] Leda gateway response was not usable audio", model);
    }
  }
  throw new Error("Laluan audio tidak tersedia.");
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return Response.json({ error: "Kaedah tidak disokong." }, { status: 405 });
  const base44 = createClientFromRequest(req);
  const { clip, child_session_token, prepare_version_id, review_number_ending, review_number_narration } = (await req.json().catch(() => null)) ?? {};
  const user = await base44.auth.me().catch(() => null);
  const db = base44.asServiceRole.entities;
  const key = Deno.env.get("GEMINI_APP_KEY")?.trim() || Deno.env.get("GEMINI_API_KEY")?.trim();
  const service = base44.asServiceRole;
  const gateway = (service as typeof service & { aiGateway?: Gateway }).aiGateway;

  async function generateCharacter(text: string): Promise<Clip> {
    if (key && Date.now() >= directQuotaUntil) {
      try {
        return await generateClip(text, key);
      } catch {
        // The managed gateway may still serve the same voice if direct Gemini is unavailable.
      }
    }
    if (Date.now() >= gatewayQuotaUntil) return await generateGatewayClip(text, gateway);
    throw new Error("Suara Suku Penyu tidak tersedia.");
  }

  async function generatePreparedLedaClip(text: string, report?: AudioAttempt[]): Promise<Clip> {
    if (key && (!report || Date.now() >= directQuotaUntil)) {
      for (const ttsModel of ["gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts", "gemini-2.5-flash-preview-tts"]) {
        try {
          const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${ttsModel}:generateContent?key=${encodeURIComponent(key)}`;
          const res = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: AbortSignal.timeout(15_000),
            body: JSON.stringify({
              contents: [{
                role: "user",
                parts: [{ text, speechMetadata: { style } }],
              }],
              generationConfig: {
                responseModalities: ["AUDIO"],
                speechConfig: {
                  voiceConfig: { prebuiltVoiceConfig: { voiceName: "Leda" } },
                },
              },
            }),
          });
          if (!res.ok) {
            report?.push({route:"gemini",status:res.status});
            if (report && res.status===429) { directQuotaUntil=quotaUntil(res); break; }
            console.warn("[SukuPenyu] Prepared generateContent status", ttsModel, res.status);
            if ([401, 403].includes(res.status)) break;
            continue;
          }
          const payload = await res.json();
          const part = payload?.candidates?.[0]?.content?.parts?.findLast?.((p: any) => p?.inlineData?.data)
            || payload?.candidates?.[0]?.content?.parts?.[0];
          const rawData = part?.inlineData?.data;
          const rawMime = part?.inlineData?.mimeType || "audio/L16;rate=24000";
          if (rawData) {
            const audioBase64=wavOutput(rawData,rawMime);
            report?.push({route:"gemini",status:200});
            return {
              audioBase64,
              mimeType: "audio/wav",
              voiceId: "suku_penyu",
              voiceVariant: "leda",
            };
          }
          report?.push({route:"gemini",status:"no-audio"});
        } catch {
          report?.push({route:"gemini",status:"transport"});
          console.warn("[SukuPenyu] Prepared generateContent failed", ttsModel);
        }
      }

      for (const model of report && Date.now()<directQuotaUntil ? [] : ["gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts"]) {
        try {
          const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-goog-api-key": key },
            signal: AbortSignal.timeout(15_000),
            body: JSON.stringify({
              model,
              store: false,
              input: [{ type: "user_input", content: [{ type: "text", text,
                annotations: [{ type: "speech_metadata", style }],
              }] }],
              response_format: { type: "audio" },
              generation_config: { speech_config: [{ voice: "Leda" }] },
            }),
          });
          if (!response.ok) {
            report?.push({route:"gemini",status:response.status});
            if (report && response.status===429) { directQuotaUntil=quotaUntil(response); break; }
            console.warn("[SukuPenyu] Prepared interactions status", model, response.status);
            if ([401, 403].includes(response.status)) break;
            continue;
          }
          const output = await response.json();
          const parts: OutputPart[] = (output?.steps || [])
            .filter((step: OutputStep) => step.type === "model_output")
            .flatMap((step: OutputStep) => step.content || []);
          const audio = parts.findLast((part) => part.type === "audio" && part.data);
          if (audio?.data) {
            const audioBase64=wavOutput(audio.data,audio.mime_type || audio.mimeType || "");
            report?.push({route:"gemini",status:200});
            return {
              audioBase64,
              mimeType: "audio/wav", voiceId: "suku_penyu", voiceVariant: "leda",
            };
          }
          report?.push({route:"gemini",status:"no-audio"});
        } catch {
          report?.push({route:"gemini",status:"transport"});
          console.warn("[SukuPenyu] Prepared interactions failed", model);
        }
      }
    }
    if (report && (!key || !report.some(a=>a.route==="gemini"))) report.push({route:"gemini",status:key?429:"unavailable"});
    if (Date.now() >= gatewayQuotaUntil) {
      try { return await generateGatewayClip(text,gateway,false,report); }
      catch (error) {
        if (!report || Date.now()<gatewayQuotaUntil || report.some(a=>a.route==="base44"&&[401,403,"unavailable"].includes(a.status))) throw error;
        // The existing Ceria TTS model still uses Leda, never a different voice.
        return await generateGatewayClip(text,gateway,true,report);
      }
    }
    report?.push({route:"base44",status:429});
    throw new Error("Suara Suku Penyu tidak tersedia.");
  }

  if (review_number_ending !== undefined || review_number_narration !== undefined) {
    if (child_session_token || prepare_version_id !== undefined || clip !== undefined || (review_number_ending !== undefined && review_number_narration !== undefined)) {
      return Response.json({ error: "Permintaan audio semakan tidak sah." }, { status: 400 });
    }
    const auth = await requireRole(base44, ["admin"]);
    if (auth.errorResponse) return auth.errorResponse;
    const text = review_number_narration !== undefined ? narrationScript(review_number_narration) : reviewedNumberEnding(review_number_ending);
    if (!text) return Response.json({ error: "Skrip ini tiada dalam kelompok semakan." }, { status: 404 });
    const attempts: AudioAttempt[] = [];
    try {
      const audio = await generatePreparedLedaClip(text,attempts);
      if (audio.voiceVariant !== "leda" || !("audioBase64" in audio)) {
        return Response.json({ error: "Leda asal tidak tersedia." }, { status: 503 });
      }
      return Response.json({ ...audio, script:text, provider:attempts.findLast(a=>a.status===200)?.route || null });
    } catch {
      const line = attempts.filter((a,i,arr)=>arr.findIndex(v=>v.route===a.route&&v.status===a.status)===i).map(a=>(a.route==="gemini"?"Gemini":"Base44")+" "+a.status).join(", ");
      return Response.json({ error: "Klip Leda tidak dapat dijana. "+(line?"Status: "+line+". ":"")+"Klip yang disimpan kekal.", attempts }, { status: 503 });
    }
  }

  if (prepare_version_id !== undefined) {
    const auth = await requireRole(base44, ["admin"]);
    if (auth.errorResponse) return auth.errorResponse;
    if (typeof prepare_version_id !== "string" || !/^[a-z0-9_-]{1,80}$/.test(prepare_version_id)) {
      return Response.json({ error: "Versi draf tidak sah." }, { status: 400 });
    }
    const allowedLessonIds = new Set([ZERO_AUDIO_LESSON_ID, "6b151e9049bd8e176fb53bb2"]);
    const version = await db.LessonVersion.get(prepare_version_id).catch(() => null);
    if (!version || !allowedLessonIds.has(version.lesson_id) || !["draft", "under_review"].includes(version.status)) {
      return Response.json({ error: "Draf Kenali Sifar tidak ditemui." }, { status: 404 });
    }
    const blocks = await db.LessonBlock.filter({ lesson_version_id: prepare_version_id });
    const plan = await zeroAudioPlan(blocks);
    if (!plan) return Response.json({ error: "Skrip draf belum lengkap atau terlalu panjang." }, { status: 422 });
    if (clip === undefined) {
      const lesson = await db.Lesson.get(version.lesson_id).catch(() => null);
      const published = lesson?.published_version_id;
      const previousBlocks = published ? await db.LessonBlock.filter({ lesson_version_id: published }).catch(() => []) : [];
      return Response.json({ plan, previous: readZeroAudioManifest(previousBlocks) });
    }
    if (typeof clip !== "string" || !Object.hasOwn(plan, clip)) {
      return Response.json({ error: "Klip draf tidak sah." }, { status: 400 });
    }
    const text = zeroVersionScripts(blocks)?.[clip] || (Object.hasOwn(scripts, clip) ? scripts[clip] : "");
    if (!text) return Response.json({ error: "Skrip klip tidak sah." }, { status: 422 });
    const accessReview = audioBlockPayload(blocks.find((b: any) => b.block_type === "STORY_HOOK")).zero_access_revision === ZERO_ACCESS_REVIEW;
    const useCeriaGateway = (accessReview && /^(?:quiz-[0-9](?:-hint|-feedback)?|concept-3)$/.test(clip)) || clip === ZERO_PENCIL_COMPLETE_CLIP || clip === ZERO_BASKET_REVEAL_CLIP || clip === ZERO_CORE_INTRO_CLIP || clip === ZERO_WELCOME_CLIP;
    const keyForCache = (useCeriaGateway ? "leda-ceria|" : "leda-only|") + text;
    const task = cache.get(keyForCache) ?? (useCeriaGateway ? generateGatewayClip(text, gateway, true) : generatePreparedLedaClip(text));
    cache.set(keyForCache, task);
    if (cache.size > MAX_CACHE_CLIPS) {
      const oldest = cache.keys().next().value;
      if (oldest !== undefined) cache.delete(oldest);
    }
    try {
      return Response.json({ ...await task, hash: plan[clip] });
    } catch {
      if (cache.get(keyForCache) === task) cache.delete(keyForCache);
      return Response.json({ error: "Janaan Leda tergendala. Klip yang sudah disimpan tidak perlu dijana semula." }, { status: 503 });
    }
  }
  if (!user?.id || child_session_token) {
    if ((Deno.env.get("CHILD_SESSION_SECRET")?.trim().length ?? 0) < 32) {
      return Response.json({ error: "Suara murid PIN belum tersedia." }, { status: 503 });
    }
    const pupil = typeof child_session_token === "string" && child_session_token.length <= 1024
      ? await verifyChildSessionToken(child_session_token) : null;
    if (!pupil?.sub || pupil.role !== "student") return Response.json({ error: "Sila log masuk semula." }, { status: 401 });
    const row = await db.User.get(pupil.sub).catch(() => null);
    if (!row || row.app_role !== "student" || row.is_child_account !== true ||
        !/^(?:tahun\s*)?1$/i.test(String(row.school_year || row.year_level || "").trim()) ||
        row.account_locked || ["inactive","suspended","disabled"].includes(String(row.status || "").toLowerCase())) {
      return Response.json({ error: "Akses suara tidak tersedia." }, { status: 403 });
    }
  }
  if (child_session_token || String(user?.app_role || user?.role || "").toLowerCase() === "student") {
    return Response.json({ error: "Murid memainkan audio yang telah disediakan oleh guru." }, { status: 410 });
  }
  if (typeof clip !== "string" || clip.length > 130) return Response.json({ error: "Klip tidak dikenali." }, { status: 400 });
  let narration = Object.hasOwn(scripts,clip) ? scripts[clip] : Object.hasOwn(fixedQuiz, clip) ? fixedQuiz[clip] : "";
  const match = /^published-([a-z0-9_-]{1,80})-(?:concept-([0-3])|(recap)|quiz-([0-9]))$/i.exec(clip);
  if (match) {
    const [,vid,concept,recap,quiz] = match;
    const version = await db.LessonVersion.get(vid).catch(() => null);
    const lesson = version?.status === "published" ? await db.Lesson.get(version.lesson_id).catch(() => null) : null;
    if (!lesson || lesson.content_status !== "published" || lesson.published_version_id !== vid ||
        !/^(?:tahun\s*)?1$/i.test(String(version.year_level || "").trim()) || String(version.sp_code || "").trim() !== "1.2.1" ||
        String(lesson.subject_name || "").trim().toLowerCase() !== "matematik" ||
        !/^(?:nombor hingga 100\s*[\u2013\u2014-]\s*)?kenali sifar$/i.test(String(lesson.topic_name || "").trim())) {
      return Response.json({ error: "Versi audio terbitan tidak dijumpai." }, { status: 404 });
    }
    if (!narration) {
      const index=Number(concept);
      const type=quiz !== undefined ? "KNOWLEDGE_CHECK" : recap ? "KEY_TAKEAWAY" : index===3 ? "WORKED_EXAMPLE" : "CONCEPT_CPA";
      const rows=await db.LessonBlock.filter({lesson_version_id:vid,block_type:type,status:"published"}).catch(()=>[]);
      if (rows.length===1) {
        const stored = rows[0].payload ?? rows[0].content;
        let c = stored;
        if (typeof stored === "string") {
          try { c = JSON.parse(stored); } catch { c = null; }
        }
        let raw;
        if (quiz !== undefined) {
          const row = Array.isArray(c?.questions) && c.questions.length === 10 ? c.questions[Number(quiz)] : null;
          const stem = typeof (row?.stem || row?.question) === "string" ? (row.stem || row.question).trim() : "";
          const prompt = vid === "6b0f58757ce65866b848cf77" && quiz === "8" ? "Jika tiada buah di dalam bakul, adakah bilangan buah lebih daripada sifar?" :
            vid === "6b0f58757ce65866b848cf77" && quiz === "9" ? "Dua bekas tidak berisi guli. Berapakah bilangan guli di dalam kedua-dua bekas itu?" : stem;
          const options = row?.options;
          if (prompt && Array.isArray(options) && options.length >= 2 && options.length <= 5 &&
            options.every(value => typeof value === "string" && value.trim())) {
            const spokenStem = /(?:menyebut|sebutan|disebut)/i.test(prompt) && /\b(?:angka|nombor)\s+0\b/i.test(prompt)
              ? "Lihat angka dalam soalan. Bagaimanakah kita menyebut nombor ini?" : prompt;
            raw = (spokenStem + (/[.!?]$/.test(spokenStem) ? " " : ". ") + "Pilihan jawapan. " +
              options.map(value => value.trim().replace(/[.!?]$/, "")).join(". ") + ".").replace(/\b0\b/g,"sifar");
          }
        } else {
          raw=recap?(Array.isArray(c?.summary_points)?c.summary_points.join(" "):""):
            index===3?c?.problem_statement:c?.[["concrete","pictorial","abstract"][index]]?.explanation;
        }
        narration=typeof raw==="string"?raw.replace(/\{student_name\}/gi,"adik").trim():"";
      }
    }
  }
  if (!narration || narration.length > 700) return Response.json({ error: "Klip tidak dikenali." }, { status: 400 });

  async function generateWithFallback(text: string): Promise<Clip> {
    try {
      return await generateCharacter(text);
    } catch {
      console.warn("[SukuPenyu] Leda unavailable; trying optional practice fallback");
    }
    const core = service.integrations.Core as typeof service.integrations.Core & {
      GenerateSpeech: (input: { text: string; voice: string; language_code: string }) => Promise<{ url?: string }>;
    };
    const result = await core.GenerateSpeech({
      text: (Object.hasOwn(yearOneFallback, clip) ? yearOneFallback[clip] : text).replace(/\b0\b/g, "sifar"),
      voice: "sunny",
      language_code: "ms",
    });
    const audioUrl = result?.url;
    if (typeof audioUrl !== "string" || !audioUrl.startsWith("https://")) {
      throw new Error("Suara sandaran tidak tersedia.");
    }
    return { voiceId: "suku_penyu", voiceVariant: "sunny", audioUrl, mimeType: "audio/mpeg" };
  }

  const text = narration;
  // The worked instructions must match the Leda clips in the rest of the adventure.
  const strictCharacter = /^(?:worked-(?:guli|pencil)-[1-3]|quiz-(?:fixed-[a-z-]+|feedback-(?:correct|retry))|published-[a-z0-9_-]+-quiz-[0-9])$/.test(clip);
  const cacheKey = (strictCharacter ? "leda-only|" : "year-one|" + clip + "|") + text;
  const task = cache.get(cacheKey) ?? (strictCharacter
    ? generateCharacter(text)
    : generateWithFallback(text));
  cache.set(cacheKey, task);
  if (cache.size > MAX_CACHE_CLIPS) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  try {
    return Response.json(await task);
  } catch {
    if (cache.get(cacheKey) === task) cache.delete(cacheKey);
    console.warn("[SukuPenyu] Character and fallback speech unavailable");
    return Response.json({ error: "Suara Suku Penyu tidak tersedia buat masa ini." }, { status: 503 });
  }
});
