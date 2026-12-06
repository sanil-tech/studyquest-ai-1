import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";

// Skrip ujian tetap: tiada nama murid atau teks bebas dihantar kepada penjana.
const scripts: Readonly<Record<string, string>> = Object.freeze({
  mission: "Hai, adik! Hari ini kita belajar cara menyebut bilangan apabila tiada apa-apa di dalam bekas. Di beranda rumah, Aina dan Adam meletakkan bakul masing-masing di atas meja. Adam menjenguk ke dalam bakulnya. Berapakah bilangan epal di dalam bakul Adam?",
  "mission-result": "Bakul Adam masih ada, tetapi tiada epal di dalamnya. Kita tulis angka sifar.",
  "concept-0": "Aina dan Adam masing-masing ada satu bakul. Jika ada bekas di rumah, lihat satu bekas berisi dan satu lagi tanpa isi.",
  "concept-1": "Ini rajah bakul yang sama: lima epal untuk Aina dan tiada epal untuk Adam. Bakul Adam masih ada.",
  "concept-2": "Apabila tiada epal di dalam bakul, bilangan epal ialah sifar. Kita sebut sifar.",
  "concept-3": "Lihat dua kotak ini. Kotak manakah yang tidak berisi pensel?",
  practice: "Lihat bekas dalam kad. Ketik Ada isi atau Tiada isi.",
  recap: "Bakul Adam masih ada, tetapi tiada epal di dalamnya. Kita tulis angka sifar.",
  "quiz-guide-core": "Jawab tiga soalan, satu demi satu. Semak pilihan kamu, kemudian hantar jawapan.",
  "quiz-guide-practice": "Mari cuba dengan bekas dan objek lain. Latihan ini tidak mengubah keputusan kuiz tadi.",
});

const style = "Bahasa Melayu Malaysia semula jadi. Suku Penyu ialah watak kartun rekaan dengan suara bernada muda, ceria dan lembut, seperti rakan yang mengajak murid meneroka. Baca pada tempo sederhana, dengan sebutan yang jelas untuk murid Tahun Satu. Berhenti sekejap antara ayat. Sebut 'sifar' dengan jelas. Tanpa muzik atau kesan bunyi.";

type Clip = { voiceId: "suku_penyu" } & (
  { audioBase64: string; mimeType: "audio/wav" } | { audioUrl: string; mimeType: "audio/mpeg" }
);
type OutputPart = { type?: string; data?: string; mime_type?: string; mimeType?: string };
type OutputStep = { type?: string; content?: OutputPart[] };
const cache = new Map<string, Promise<Clip>>();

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
          mimeType: "audio/wav", voiceId: "suku_penyu",
        };
      }
      console.warn("[SukuPenyu] Gemini returned no audio", model);
    } catch {
      console.warn("[SukuPenyu] Gemini audio request or decoding failed", model);
    }
  }
  throw new Error("Suara watak tidak tersedia.");
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return Response.json({ error: "Kaedah tidak disokong." }, { status: 405 });
  const base44 = createClientFromRequest(req);
  const user = await base44.auth.me().catch(() => null);
  if (!user?.id) return Response.json({ error: "Sila log masuk." }, { status: 401 });
  const { clip } = (await req.json().catch(() => null)) ?? {};
  if (typeof clip !== "string" || !Object.hasOwn(scripts, clip)) {
    return Response.json({ error: "Klip tidak dikenali." }, { status: 400 });
  }
  const key = Deno.env.get("GEMINI_APP_KEY")?.trim() || Deno.env.get("GEMINI_API_KEY")?.trim();

  async function generateWithFallback(text: string): Promise<Clip> {
    if (key) {
      try {
        return await generateClip(text, key);
      } catch {
        console.warn("[SukuPenyu] Trying Base44 Core speech fallback");
      }
    } else {
      console.warn("[SukuPenyu] Gemini secret unavailable; using Base44 Core speech");
    }
    const result = await base44.asServiceRole.integrations.Core.GenerateSpeech({
      text,
      voice: "sunny",
      language_code: "ms",
    });
    const audioUrl = result?.url;
    if (typeof audioUrl !== "string" || !audioUrl.startsWith("https://")) {
      throw new Error("Suara sandaran tidak tersedia.");
    }
    return { voiceId: "suku_penyu", audioUrl, mimeType: "audio/mpeg" };
  }

  const text = scripts[clip];
  const task = cache.get(text) ?? generateWithFallback(text);
  cache.set(text, task);
  try {
    return Response.json(await task);
  } catch {
    if (cache.get(text) === task) cache.delete(text);
    console.warn("[SukuPenyu] Character and fallback speech unavailable");
    return Response.json({ error: "Suara Suku Penyu tidak tersedia buat masa ini." }, { status: 503 });
  }
});
