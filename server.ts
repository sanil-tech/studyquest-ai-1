// server.ts
// Pelayan Full-Stack StudyQuest (Express + Vite Middleware + Gemini TTS Suara Guru)

import express from "express";
import type { Request, Response } from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === "production";

const TTS_MODEL = "gemini-3.8-flash-tts";
const TTS_FALLBACK_MODEL = "gemini-3.8-flash-lite-tts";
const DRAFT_MODEL = "gemini-4-hydrogen";
const MODEL_QUEUE = ["gemini-4-hydrogen", "gemini-3.1-flash-lite", "gemini-3.8-flash"];
const TTS_CACHE_VERSION = "my-v3";
const MAX_TEXT_LENGTH = 1200;
const MAX_CACHE_ENTRIES = 80;

type VoiceId = "cikgu_aisyah" | "cikgu_hakim";
type AgeTierId = "early_primary" | "upper_primary" | "secondary";
type SpeechMode = "story" | "note" | "quiz" | "summary";

interface CachedAudio {
  audioBase64: string;
  mimeType: string;
  voiceUsed: string;
}

const ttsCache = new Map<string, CachedAudio>();

function setCacheEntry(key: string, value: CachedAudio) {
  if (ttsCache.has(key)) {
    ttsCache.delete(key);
  } else if (ttsCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey) ttsCache.delete(oldestKey);
  }
  ttsCache.set(key, value);
}

function getGenAIClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) return null;
  return new GoogleGenAI({
    apiKey: apiKey.trim(),
    apiVersion: "v1beta",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function sanitizeForMalayTeacherSpeech(raw: string): string {
  return String(raw || "")
    .replace(/\bRM\s*(\d+(?:\.\d{1,2})?)/gi, "$1 ringgit")
    .replace(/\b(\d+)\s*sen\b/gi, "$1 sen")
    .replace(/\b(\d+)\s*cm\b/gi, "$1 sentimeter")
    .replace(/\b(\d+)\s*kg\b/gi, "$1 kilogram")
    .replace(/\b(\d+)\s*ml\b/gi, "$1 mililiter")
    .replace(/\bSP\s*(\d+)\.(\d+)\.(\d+)\b/gi, "Standard Pembelajaran $1 titik $2 titik $3")
    .replace(/\bTP([1-6])\b/gi, "Tahap Penguasaan $1")
    .replace(/\b1\/2\b/g, "satu per dua")
    .replace(/\b1\/4\b/g, "satu per empat")
    .replace(/\b2\/4\b/g, "dua per empat")
    .replace(/\b3\/4\b/g, "tiga per empat")
    .replace(/\b1\/3\b/g, "satu per tiga")
    .replace(/\b2\/3\b/g, "dua per tiga")
    .replace(/[−–—]/g, " tolak ")
    .replace(/\s-\s/g, " tolak ")
    .replace(/\+/g, " tambah ")
    .replace(/×/g, " darab ")
    .replace(/÷/g, " bahagi ")
    .replace(/=/g, " sama dengan ")
    .replace(/[^\p{L}\p{N}\s.,?!:;'"()-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_TEXT_LENGTH);
}

function buildTeacherStylePrompt(
  voiceId: VoiceId,
  ageTierId: AgeTierId,
  mode: SpeechMode
): { voiceName: string; fallbackVoiceName: string; style: string } {
  const isFemale = voiceId !== "cikgu_hakim";
  const voiceName = isFemale ? "Aoede" : "Charon";
  const fallbackVoiceName = isFemale ? "Kore" : "Charon";

  const teacherRole = isFemale
    ? "Bertindak sebagai seorang guru wanita sekolah rendah di Malaysia yang sangat penyayang, ceria, dan sabar."
    : "Bertindak sebagai seorang guru lelaki sekolah rendah di Malaysia yang sangat penyayang, ceria, tenang, dan sabar.";

  let ageGuidance =
    "Baca teks ini dalam Bahasa Melayu dengan intonasi semula jadi rakyat Malaysia, tempo sederhana-perlahan, dan tekankan kata kunci penting seperti PULUH dan SA untuk murid berumur 7 tahun.";
  if (ageTierId === "upper_primary") {
    ageGuidance =
      "Baca teks ini dalam Bahasa Melayu dengan intonasi semula jadi rakyat Malaysia, tempo sederhana dan jelas, serta tekankan kata kunci penting untuk murid sekolah rendah.";
  } else if (ageTierId === "secondary") {
    ageGuidance =
      "Baca teks ini dalam Bahasa Melayu dengan intonasi semula jadi rakyat Malaysia yang tenang, jelas, dan mudah difahami untuk pelajar sekolah menengah.";
  }

  let modeNuance = "";
  if (mode === "story") {
    modeNuance = "Gunakan nada bercerita yang mesra dan hidup supaya kanak-kanak seronok mendengar.";
  } else if (mode === "quiz") {
    modeNuance = "Baca soalan dan setiap pilihan jawapan dengan jelas berserta jeda ringkas antara pilihan.";
  } else if (mode === "summary") {
    modeNuance = "Baca isi rumusan dan petua dengan nada memberi semangat supaya murid mudah mengingatinya.";
  }

  return {
    voiceName,
    fallbackVoiceName,
    style: [teacherRole, ageGuidance, modeNuance].filter(Boolean).join(" "),
  };
}

async function generateTeacherAudioWithRetry(
  ai: GoogleGenAI,
  text: string,
  voiceName: string,
  fallbackVoiceName: string,
  style: string
): Promise<CachedAudio> {
  let lastError: unknown;
  let activeVoice = voiceName;

  for (let attempt = 0; attempt < 2; attempt++) {
    const activeTtsModel = attempt === 0 ? TTS_MODEL : TTS_FALLBACK_MODEL;
    try {
      const response = await ai.models.generateContent({
        model: activeTtsModel,
        contents: [
          {
            role: "user",
            parts: [
              {
                text,
                speechMetadata: {
                  style,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: activeVoice },
            },
          },
        },
      });

      const part = response.candidates?.[0]?.content?.parts?.[0];
      const base64Audio = part?.inlineData?.data;
      const mimeType = part?.inlineData?.mimeType || "audio/wav";

      if (!base64Audio) {
        throw new Error("Tiada data audio dipulangkan oleh model suara.");
      }

      return { audioBase64: base64Audio, mimeType, voiceUsed: activeVoice };
    } catch (err: unknown) {
      lastError = err;
      const status =
        typeof err === "object" && err !== null && "status" in err
          ? Number((err as { status?: number }).status)
          : 0;

      // Jika nama suara Aoede ditolak (400), cuba semula serta-merta dengan Kore
      if (attempt === 0 && status === 400 && activeVoice !== fallbackVoiceName) {
        activeVoice = fallbackVoiceName;
        continue;
      }

      const retryable = status === 429 || status === 500 || status === 503 || status === 0;
      if (attempt === 0 && retryable) {
        await new Promise((resolve) => setTimeout(resolve, 650));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "256kb" }));

  // Health check
  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ ok: true, ttsModel: TTS_MODEL, draftModel: DRAFT_MODEL });
  });

  // Natural Malaysian Teacher Voice TTS Endpoint (Server-side Gemini Audio Generation)
  const handleTtsRequest = async (req: Request, res: Response) => {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
    try {
      const body = req.body as {
        text?: unknown;
        voiceId?: unknown;
        ageTierId?: unknown;
        mode?: unknown;
      };

      if (typeof body?.text !== "string" || !body.text.trim()) {
        res.status(400).json({ error: "Teks bacaan tidak boleh kosong." });
        return;
      }

      const cleanedText = sanitizeForMalayTeacherSpeech(body.text);
      if (!cleanedText) {
        res.status(400).json({ error: "Teks bacaan tidak sah." });
        return;
      }

      const voiceId: VoiceId =
        body.voiceId === "cikgu_hakim" ? "cikgu_hakim" : "cikgu_aisyah";
      const ageTierId: AgeTierId =
        body.ageTierId === "upper_primary" || body.ageTierId === "secondary"
          ? body.ageTierId
          : "early_primary";
      const mode: SpeechMode =
        body.mode === "story" ||
        body.mode === "quiz" ||
        body.mode === "summary"
          ? body.mode
          : "note";

      const wantsBinary = String(req.headers.accept || "").includes("audio/wav");

      const sendAudioPayload = (audio: CachedAudio, cached: boolean) => {
        res.setHeader("X-TTS-Model", TTS_MODEL);
        res.setHeader("X-TTS-Voice", audio.voiceUsed || voiceId);
        res.setHeader("X-TTS-Cache", cached ? "HIT" : "MISS");

        if (wantsBinary) {
          const wavBuffer = Buffer.from(audio.audioBase64, "base64");
          res.setHeader("Content-Type", audio.mimeType || "audio/wav");
          res.setHeader("Content-Length", String(wavBuffer.length));
          res.status(200).send(wavBuffer);
          return;
        }

        res.json({
          audioBase64: audio.audioBase64,
          mimeType: audio.mimeType,
          voiceId,
          voiceUsed: audio.voiceUsed,
          model: TTS_MODEL,
          cached,
        });
      };

      const cacheKey = `${TTS_CACHE_VERSION}|${voiceId}|${ageTierId}|${mode}|${cleanedText}`;
      const cached = ttsCache.get(cacheKey);
      if (cached) {
        sendAudioPayload(cached, true);
        return;
      }

      const ai = getGenAIClient();
      if (!ai) {
        res.status(503).json({
          code: "MISSING_API_KEY",
          error:
            "Kunci Gemini API belum ditetapkan di pelayan. Sila semak panel Settings > Secrets.",
        });
        return;
      }

      const { voiceName, fallbackVoiceName, style } = buildTeacherStylePrompt(
        voiceId,
        ageTierId,
        mode
      );
      const audio = await generateTeacherAudioWithRetry(
        ai,
        cleanedText,
        voiceName,
        fallbackVoiceName,
        style
      );
      setCacheEntry(cacheKey, audio);
      sendAudioPayload(audio, false);
    } catch (err: unknown) {
      const status =
        typeof err === "object" && err !== null && "status" in err
          ? Number((err as { status?: number }).status)
          : 500;
      const message =
        err instanceof Error ? err.message : "Gagal menjana suara guru buat masa ini.";

      console.error("[/api/tts] Error:", message);

      if (
        status === 403 ||
        /API_KEY|API key|PERMISSION_DENIED|UNAUTHENTICATED/i.test(message)
      ) {
        res.status(status === 403 ? 403 : 400).json({
          code: "API_KEY_ERROR",
          error:
            "Akses suara guru ditolak. Sila semak kunci API di panel Settings > Secrets.",
        });
        return;
      }
      if (status === 400) {
        res.status(400).json({
          code: "TTS_BAD_REQUEST",
          error: "Permintaan suara guru tidak dapat diproses. Sila cuba lagi.",
        });
        return;
      }
      if (status === 429) {
        res.status(429).json({
          code: "RATE_LIMITED",
          error: "Had panggilan suara dicapai seketika. Sila cuba lagi sebentar.",
        });
        return;
      }

      res.status(500).json({
        code: "TTS_FAILED",
        error: "Maaf, suara guru tidak dapat dijana buat masa ini. Sila cuba lagi.",
      });
    }
  };

  app.post("/api/tts", handleTtsRequest);
  app.post("/api/teacher-voice", handleTtsRequest);

  // Penjana Draf Pelajaran KSSR/KSSM Bersepadu (Server-side Gemini 4 Hydrogen)
  app.post("/api/generate-lesson-draft", async (req: Request, res: Response) => {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
    try {
      const body = req.body as {
        prompt?: unknown;
        systemInstruction?: unknown;
      };

      if (typeof body?.prompt !== "string" || !body.prompt.trim()) {
        res.status(400).json({ success: false, error: "Prompt penjanaan draf tidak boleh kosong." });
        return;
      }

      const ai = getGenAIClient();
      if (!ai) {
        res.status(503).json({
          success: false,
          code: "MISSING_API_KEY",
          error: "Kunci Gemini API belum ditetapkan di pelayan. Sila semak panel Settings > Secrets.",
        });
        return;
      }

      const systemInstruction =
        typeof body.systemInstruction === "string" && body.systemInstruction.trim()
          ? body.systemInstruction.trim()
          : "Anda ialah Pakar Kurikulum KPM (KSSR Semakan & KSSM Malaysia) dan Pereka Instruksional StudyQuest AI. Sentiasa pulangkan objek JSON yang sah sahaja dalam Bahasa Melayu Malaysia yang tepat, mesra murid, visual-first, dan selaras 100% dengan DSKP rasmi.";

      const modelQueue = MODEL_QUEUE;
      let lastErr: unknown;

      for (let i = 0; i < modelQueue.length; i++) {
        const activeModel = modelQueue[i];
        try {
          const response = await ai.models.generateContent({
            model: activeModel,
            contents: body.prompt,
            config: {
              systemInstruction,
              responseMimeType: "application/json",
            },
          });

          const rawText = (response.text ?? "").trim();
          if (!rawText) {
            throw new Error("Model tidak memulangkan kandungan draf.");
          }

          let cleaned = rawText;
          if (cleaned.startsWith("```")) {
            cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
          }

          let parsed: unknown;
          try {
            parsed = JSON.parse(cleaned);
          } catch {
            const firstBrace = cleaned.indexOf("{");
            const lastBrace = cleaned.lastIndexOf("}");
            if (firstBrace !== -1 && lastBrace > firstBrace) {
              parsed = JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
            } else {
              throw new Error("Format JSON draf tidak sah.");
            }
          }

          res.json({
            success: true,
            content: parsed,
            model: activeModel,
          });
          return;
        } catch (err: unknown) {
          lastErr = err;
          const status =
            typeof err === "object" && err !== null && "status" in err
              ? Number((err as { status?: number }).status)
              : 0;
          const msg = err instanceof Error ? err.message : String(err);
          const retryable =
            status === 404 ||
            status === 429 ||
            status === 500 ||
            status === 503 ||
            status === 0 ||
            /404|429|503|UNAVAILABLE|NOT_FOUND|RESOURCE_EXHAUSTED|quota|limit/i.test(msg);
          if (i < modelQueue.length - 1 && retryable) {
            console.warn(
              `[/api/generate-lesson-draft] ${activeModel} gagal/sibuk (${status || msg}), beralih ke model seterusnya ${modelQueue[i + 1]}...`
            );
            await new Promise((resolve) => setTimeout(resolve, 300));
            continue;
          }
          throw err;
        }
      }
      throw lastErr;
    } catch (err: unknown) {
      const status =
        typeof err === "object" && err !== null && "status" in err
          ? Number((err as { status?: number }).status)
          : 500;
      const message =
        err instanceof Error ? err.message : "Gagal menjana draf pelajaran KSSR.";
      console.error("[/api/generate-lesson-draft] Error:", message);

      if (
        status === 403 ||
        /API_KEY|API key|PERMISSION_DENIED|UNAUTHENTICATED/i.test(message)
      ) {
        res.status(status === 403 ? 403 : 400).json({
          success: false,
          code: "API_KEY_ERROR",
          error: "Akses Gemini API ditolak. Sila semak kunci API di panel Settings > Secrets.",
        });
        return;
      }

      if (status === 429) {
        res.status(429).json({
          success: false,
          code: "RATE_LIMITED",
          error: "Had permintaan penjanaan AI dicapai seketika. Sila cuba lagi sebentar.",
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: message,
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`StudyQuest server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
