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

const TTS_MODEL = "gemini-3.8-flash-lite-tts";
const TTS_CACHE_VERSION = "my-v2";
const MAX_TEXT_LENGTH = 1200;
const MAX_CACHE_ENTRIES = 80;

type VoiceId = "cikgu_aisyah" | "cikgu_hakim";
type AgeTierId = "early_primary" | "upper_primary" | "secondary";
type SpeechMode = "story" | "note" | "quiz" | "summary";

interface CachedAudio {
  audioBase64: string;
  mimeType: string;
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
): { voiceName: string; style: string } {
  const isFemale = voiceId !== "cikgu_hakim";
  const voiceName = isFemale ? "Kore" : "Charon";
  const persona = isFemale
    ? "Native Malaysian Malay female primary school teacher from Kuala Lumpur, Malaysia (warm DidikTV Malaysia cikgu voice)"
    : "Native Malaysian Malay male primary school teacher from Kuala Lumpur, Malaysia (calm DidikTV Malaysia cikgu voice)";

  const malaysianAccentAnchor =
    "Speak strictly in authentic Peninsular Malaysian Bahasa Melayu (Kuala Lumpur / Selangor / Johor-Riau Malaysian accent — NEVER Indonesian or Jakarta accent). " +
    "Use natural Malaysian Malay pronunciation: soften word-final open 'a' to a gentle Malaysian schwa 'e' sound (as in Malaysian speech for 'kita', 'ada', 'dua', 'tiga', 'lima', 'sama', 'cuba', 'siapa', 'semua', 'berapa'), " +
    "use a soft, unrolled Malaysian 'r' (softening syllable-final 'r' in words like 'besar', 'nombor', 'gambar', 'belajar', 'dengar'), " +
    "and maintain gentle, melodic Malaysian classroom cadence and warm intonation rather than crisp Indonesian rhythm.";

  let ageTone =
    "Speak clearly at a calm, unhurried, friendly pace suitable for 7-year-old Malaysian Year 1 pupils, with natural breathing and encouraging warmth.";
  if (ageTierId === "upper_primary") {
    ageTone =
      "Speak warmly, clearly, and engagingly at a comfortable classroom pace for Malaysian primary school students.";
  } else if (ageTierId === "secondary") {
    ageTone =
      "Speak calmly, clearly, and articulately at a steady conversational pace suitable for Malaysian secondary school students.";
  }

  let modeNuance = "";
  if (mode === "story") {
    modeNuance =
      "Use lively yet gentle Malaysian storytelling expression, pausing naturally at commas and full stops so children enjoy listening.";
  } else if (mode === "quiz") {
    modeNuance =
      "Read the question clearly with natural Malaysian questioning inflection and pause briefly between the question and each answer choice.";
  } else if (mode === "summary") {
    modeNuance =
      "Speak reassuringly and clearly, emphasizing key takeaway points so pupils remember them easily.";
  } else {
    modeNuance =
      "Explain the lesson concept step by step as if guiding a Malaysian pupil warmly beside their desk.";
  }

  return {
    voiceName,
    style: `${persona}. ${malaysianAccentAnchor} ${ageTone} ${modeNuance} Sound completely human, natural, and genuinely Malaysian.`,
  };
}

async function generateTeacherAudioWithRetry(
  ai: GoogleGenAI,
  text: string,
  voiceName: string,
  style: string
): Promise<CachedAudio> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: TTS_MODEL,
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
            languageCode: "ms-MY",
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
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

      return { audioBase64: base64Audio, mimeType };
    } catch (err: unknown) {
      lastError = err;
      const status =
        typeof err === "object" && err !== null && "status" in err
          ? Number((err as { status?: number }).status)
          : 0;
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
  app.use(express.json({ limit: "64kb" }));

  // Health check
  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ ok: true, ttsModel: TTS_MODEL });
  });

  // Natural Malaysian Teacher Voice TTS Endpoint (Server-side Gemini TTS)
  app.post("/api/tts", async (req: Request, res: Response) => {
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

      const cacheKey = `${TTS_CACHE_VERSION}|${voiceId}|${ageTierId}|${mode}|${cleanedText}`;
      const cached = ttsCache.get(cacheKey);
      if (cached) {
        res.json({
          audioBase64: cached.audioBase64,
          mimeType: cached.mimeType,
          voiceId,
          cached: true,
        });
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

      const { voiceName, style } = buildTeacherStylePrompt(voiceId, ageTierId, mode);
      const audio = await generateTeacherAudioWithRetry(ai, cleanedText, voiceName, style);
      setCacheEntry(cacheKey, audio);

      res.json({
        audioBase64: audio.audioBase64,
        mimeType: audio.mimeType,
        voiceId,
        cached: false,
      });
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
