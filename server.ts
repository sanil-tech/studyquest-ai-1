// server.ts
// Pelayan Full-Stack StudyQuest (Express + Vite Middleware + Gemini TTS Suara Guru)

import express from "express";
import type { Request, Response } from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI, Type } from "@google/genai";
import {
  formatMalaySpeechText,
  MALAY_TEACHER_PRONUNCIATION_RULE,
} from "./src/lib/malaySpeechFormatter.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function isValidHttpUrl(val: string | undefined): val is string {
  return typeof val === "string" && /^https?:\/\/[^/\s]+/i.test(val.trim());
}

function loadLocalEnvFiles() {
  for (const filename of [".env", ".env.local"]) {
    const filePath = path.resolve(__dirname, filename);
    if (!fs.existsSync(filePath)) continue;
    try {
      const raw = fs.readFileSync(filePath, "utf8");
      for (const line of raw.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) continue;
        const eqIdx = trimmed.indexOf("=");
        if (eqIdx <= 0) continue;
        const key = trimmed.slice(0, eqIdx).trim();
        let val = trimmed.slice(eqIdx + 1).trim();
        if (
          (val.startsWith('"') && val.endsWith('"')) ||
          (val.startsWith("'") && val.endsWith("'"))
        ) {
          val = val.slice(1, -1);
        }
        if (!key) continue;
        const isUrlKey =
          key === "BASE44_APP_BASE_URL" || key === "VITE_BASE44_APP_BASE_URL";
        if (!(key in process.env) || (isUrlKey && isValidHttpUrl(val) && !isValidHttpUrl(process.env[key]))) {
          process.env[key] = val;
        }
      }
    } catch {
      // Ignore unreadable local env files
    }
  }
}

loadLocalEnvFiles();

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === "production";

const TTS_MODEL = "gemini-3.8-flash-tts";
const TTS_FALLBACK_MODEL = "gemini-3.8-flash-lite-tts";
const DRAFT_MODEL = "gemini-4-hydrogen";
const MODEL_RETRY_ATTEMPTS = [
  { model: "gemini-4-hydrogen", delayMs: 0 },
  { model: "gemini-3.1-flash-lite", delayMs: 500 },
  { model: "gemini-4-hydrogen", delayMs: 1400 },
  { model: "gemini-3.1-flash-lite", delayMs: 2200 },
];
const TTS_CACHE_VERSION = "my-v4";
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
  return formatMalaySpeechText(raw, { maxLength: MAX_TEXT_LENGTH });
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
    style: [teacherRole, ageGuidance, MALAY_TEACHER_PRONUNCIATION_RULE, modeNuance]
      .filter(Boolean)
      .join(" "),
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
  const rawTargets = [
    process.env.BASE44_APP_BASE_URL,
    process.env.VITE_BASE44_APP_BASE_URL,
  ];
  const validTarget = rawTargets.find((candidate) => isValidHttpUrl(candidate));
  const base44Target = validTarget ? validTarget.trim().replace(/\/+$/, "") : "";
  const base44AppId = (
    process.env.BASE44_APP_ID ||
    process.env.VITE_BASE44_APP_ID ||
    ""
  ).trim();

  if (base44Target) {
    process.env.BASE44_APP_BASE_URL = base44Target;
    process.env.VITE_BASE44_APP_BASE_URL = base44Target;
  }

  // Reverse proxy /api/apps/* and /api/app-logs/* to the configured Base44 backend before express.json()
  // so JSON, auth cookies/tokens, and multipart file uploads pass through intact in both dev and prod.
  if (base44Target) {
    const hopByHopResponseHeaders = new Set([
      "connection",
      "keep-alive",
      "proxy-authenticate",
      "proxy-authorization",
      "te",
      "trailers",
      "transfer-encoding",
      "upgrade",
      "content-encoding",
      "content-length",
    ]);

    app.use(["/api/apps", "/api/app-logs"], async (req: Request, res: Response) => {
      try {
        const targetUrl = `${base44Target}${req.originalUrl}`;
        const forwardHeaders: Record<string, string> = {};
        for (const [k, v] of Object.entries(req.headers)) {
          const lower = k.toLowerCase();
          if (
            lower === "host" ||
            lower === "connection" ||
            lower === "content-length" ||
            lower === "accept-encoding"
          ) {
            continue;
          }
          if (typeof v === "string") {
            forwardHeaders[k] = v;
          } else if (Array.isArray(v)) {
            forwardHeaders[k] = v.join(", ");
          }
        }
        if (base44AppId && !forwardHeaders["x-app-id"] && !forwardHeaders["X-App-Id"]) {
          forwardHeaders["X-App-Id"] = base44AppId;
        }

        const hasBody = !["GET", "HEAD"].includes(req.method.toUpperCase());
        let bodyBuffer: Buffer | undefined;
        if (hasBody) {
          const chunks: Buffer[] = [];
          for await (const chunk of req) {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
          }
          bodyBuffer = Buffer.concat(chunks);
        }

        const upstream = await fetch(targetUrl, {
          method: req.method,
          headers: forwardHeaders,
          body: hasBody && bodyBuffer ? new Uint8Array(bodyBuffer) : undefined,
          redirect: "manual",
        });

        res.status(upstream.status);
        const setCookies =
          typeof (upstream.headers as unknown as { getSetCookie?: () => string[] }).getSetCookie ===
          "function"
            ? (upstream.headers as unknown as { getSetCookie: () => string[] }).getSetCookie()
            : [];
        if (setCookies.length > 0) {
          res.setHeader("set-cookie", setCookies);
        }

        upstream.headers.forEach((value, key) => {
          const lower = key.toLowerCase();
          if (hopByHopResponseHeaders.has(lower) || lower === "set-cookie") {
            return;
          }
          res.setHeader(key, value);
        });

        const arrayBuf = await upstream.arrayBuffer();
        res.send(Buffer.from(arrayBuf));
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Base44 proxy error";
        console.error("[Base44 Proxy] Error:", msg);
        if (!res.headersSent) {
          res.status(502).json({
            success: false,
            error: "Gagal menyambung ke pelayan Base44.",
          });
        } else {
          res.end();
        }
      }
    });
  }

  app.use(express.json({ limit: "256kb" }));

  // Health check
  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({
      ok: true,
      ttsModel: TTS_MODEL,
      draftModel: DRAFT_MODEL,
      base44Configured: Boolean(base44Target && base44AppId),
    });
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

      let lastErr: unknown;

      for (let i = 0; i < MODEL_RETRY_ATTEMPTS.length; i++) {
        const { model: activeModel, delayMs } = MODEL_RETRY_ATTEMPTS[i];
        if (delayMs > 0) {
          await new Promise((resolve) => setTimeout(resolve, delayMs));
        }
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
            /404|429|503|UNAVAILABLE|NOT_FOUND|RESOURCE_EXHAUSTED|high demand|quota|limit/i.test(msg);
          if (i < MODEL_RETRY_ATTEMPTS.length - 1 && retryable) {
            console.warn(
              `[/api/generate-lesson-draft] ${activeModel} gagal/sibuk (${status || msg}), cuba semula (${i + 2}/${MODEL_RETRY_ATTEMPTS.length})...`
            );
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

      if (status === 429 || /429|RESOURCE_EXHAUSTED|quota/i.test(message)) {
        res.status(429).json({
          success: false,
          code: "RATE_LIMITED",
          error: "Had kuota atau kadar permintaan Gemini dicapai seketika (429). Sila tunggu sebentar dan cuba lagi.",
        });
        return;
      }

      if (status === 503 || /503|UNAVAILABLE|high demand/i.test(message)) {
        res.status(503).json({
          success: false,
          code: "MODEL_OVERLOADED",
          error: "Pelayan model Gemini sedang sibuk sementara akibat trafik tinggi (503, bukan isu habis token). Sila cuba jana semula sebentar lagi.",
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: message,
      });
    }
  });

  // Penjana Ilustrasi SVG Tersuai Mengikut Gaya Visual & Konsep Blok (Server-side Gemini 4 Hydrogen)
  const STYLE_SVG_DIRECTIVES: Record<string, string> = {
    "3d_clay_pixar":
      "Gaya 3D Animasi / Clay: gunakan <radialGradient> berbilang hentian, kilauan cahaya lembut (specular highlight ellipse putih separa lutsinar), sudut sangat bulat, dan bayang lembut <filter id='clayShadow'><feDropShadow dx='0' dy='6' stdDeviation='5' flood-opacity='0.18'/></filter> supaya setiap objek, guli, buah, dan lencana nombor kelihatan timbul seperti tanah liat 3D mesra kanak-kanak.",
    watercolor_storybook:
      "Gaya Cat Air Buku Cerita: latar krim hangat (#FFFDF7), sapuan warna organik lembut (opacity 0.25-0.45), garisan luar dakwat lembut (#2D4036 stroke-width='2.2' stroke-linecap='round'), dan suasana buku cerita sekolah rendah Malaysia yang mesra.",
    flat_vector_textbook:
      "Gaya Vektor Buku Teks KSSR: reka bentuk vektor rata moden yang kemas, susunan grid simetri yang jelas, warna ceria berbeza kontras tinggi, dan label nombor/simbol yang sangat tajam untuk buku teks Matematik sekolah rendah.",
    crayon_pastel:
      "Gaya Krayon & Pensel Warna: latar kertas bertekstur hangat (#FFFBF2), warna pastel ceria dengan garisan lakaran tangan yang mesra (stroke-linecap='round', aksen coretan krayon lembut), dan ilustrasi comel mesra murid Tahun 1.",
    papercraft_collage:
      "Gaya Kraf Kertas Berlapis: bentuk potongan kertas berlapis dengan kesan kedalaman bayang kertas (<feDropShadow dx='2' dy='4' stdDeviation='3' flood-opacity='0.2'/>), tepi potongan bersih, dan susunan kolaj diorama bilik darjah yang berwarna-warni."
  };

  function sanitizeGeneratedSvg(rawSvg: string, width: number, height: number): string | null {
    if (!rawSvg || typeof rawSvg !== "string") return null;
    const match = rawSvg.match(/<svg[\s\S]*<\/svg>/i);
    if (!match) return null;

    let svg = match[0]
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, "")
      .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
      .replace(/(?:xlink:)?href\s*=\s*(?:"\s*(?:javascript:|https?:|\/\/)[^"]*"|'\s*(?:javascript:|https?:|\/\/)[^']*')/gi, "");

    if (!/xmlns\s*=/i.test(svg)) {
      svg = svg.replace(/<svg\b/i, '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    if (!/viewBox\s*=/i.test(svg)) {
      svg = svg.replace(/<svg\b/i, `<svg viewBox="0 0 ${width} ${height}"`);
    }
    return svg.trim();
  }

  app.post("/api/generate-block-image", async (req: Request, res: Response) => {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
    try {
      const body = req.body as {
        prompt?: unknown;
        subject?: unknown;
        topic?: unknown;
        visualStyleId?: unknown;
        blockType?: unknown;
        aspectRatio?: unknown;
        sourceText?: unknown;
        cardLabel?: unknown;
        customInstruction?: unknown;
      };

      const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
      const sourceText = typeof body?.sourceText === "string" ? body.sourceText.trim() : "";
      if (!prompt && !sourceText) {
        res.status(400).json({ success: false, error: "Prompt atau teks kad tidak boleh kosong." });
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

      const styleId = typeof body?.visualStyleId === "string" ? body.visualStyleId : "watercolor_storybook";
      const styleDirective = STYLE_SVG_DIRECTIVES[styleId] || STYLE_SVG_DIRECTIVES.watercolor_storybook;
      const aspectRatio = body?.aspectRatio === "4:3" ? "4:3" : "16:9";
      const width = aspectRatio === "4:3" ? 480 : 640;
      const height = 360;

      const svgSystemInstruction =
        "Anda ialah Ilustrator Pendidikan KSSR Malaysia & Pereka Grafik SVG Pakar. Hasilkan satu ilustrasi SVG yang kaya, cantik, berwarna-warni, tepat secara matematik/kurikulum, dan sangat mesra kanak-kanak. Pulangkan JSON sah sahaja mengikut skema.";

      const userPrompt = [
        `Hasilkan ilustrasi SVG untuk kad pembelajaran '${typeof body?.cardLabel === "string" && body.cardLabel ? body.cardLabel : typeof body?.blockType === "string" ? body.blockType : "Blok Pelajaran"}'.`,
        `Subjek: ${typeof body?.subject === "string" ? body.subject : "Matematik"}. Topik: ${typeof body?.topic === "string" ? body.topic : "Konsep KSSR"}.`,
        sourceText ? `TEKS/NOTA SEBENAR KAD YANG MESTI DIGAMBARKAN: "${sourceText}"` : "",
        typeof body?.customInstruction === "string" && body.customInstruction.trim()
          ? `ARAHAN KHUSUS PENGGUNA: "${body.customInstruction.trim()}"`
          : "",
        prompt ? `Konteks & Elemen Visual: ${prompt}` : "",
        `GAYA VISUAL PILIHAN: ${styleDirective}`,
        `SPESIFIKASI TEKNIKAL SVG WAJIB:`,
        `- Gunakan viewBox="0 0 ${width} ${height}" dan width="100%" height="100%".`,
        `- Semua elemen mestilah berada kemas dalam kawasan selamat x: 24..${width - 24}, y: 24..${height - 24} supaya tiada apa-apa terpotong.`,
        `- Jangan guna <script>, <foreignObject>, atau pautan imej luar.`,
        `- Gambarkan kuantiti, objek (cth: guli berkilat, epal, blok, bakul), nombor, dan simbol perbandingan (<, >, =) yang TEPAT dengan teks nota sebenar kad — JANGAN lukis benda yang menyimpang daripada maksud teks!`,
        `- Gunakan font sans-serif yang besar dan mudah dibaca untuk nombor/simbol/label ringkas Bahasa Melayu jika relevan.`
      ]
        .filter(Boolean)
        .join("\n");

      let lastErr: unknown;
      for (let i = 0; i < MODEL_RETRY_ATTEMPTS.length; i++) {
        const { model: activeModel, delayMs } = MODEL_RETRY_ATTEMPTS[i];
        if (delayMs > 0) {
          await new Promise((resolve) => setTimeout(resolve, delayMs));
        }
        try {
          const response = await ai.models.generateContent({
            model: activeModel,
            contents: userPrompt,
            config: {
              systemInstruction: svgSystemInstruction,
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  svg: {
                    type: Type.STRING,
                    description: "Kod SVG lengkap bermula dengan <svg dan berakhir dengan </svg>."
                  },
                  summary: {
                    type: Type.STRING,
                    description: "Ringkasan ringkas elemen yang dilukis dalam Bahasa Melayu."
                  }
                },
                required: ["svg"]
              }
            }
          });

          const rawText = (response.text ?? "").trim();
          const parsed = JSON.parse(rawText) as { svg?: string; summary?: string };
          const cleanSvg = sanitizeGeneratedSvg(parsed?.svg || "", width, height);
          if (!cleanSvg) {
            throw new Error("Ilustrasi SVG yang dijana tidak lengkap.");
          }

          const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(cleanSvg)}`;
          res.json({
            success: true,
            url: dataUrl,
            model: activeModel,
            format: "svg",
            summary: parsed?.summary || ""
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
            /404|429|503|UNAVAILABLE|NOT_FOUND|RESOURCE_EXHAUSTED|high demand|quota|limit/i.test(msg);
          if (i < MODEL_RETRY_ATTEMPTS.length - 1 && retryable) {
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
        err instanceof Error ? err.message : "Gagal menjana ilustrasi blok.";
      console.error("[/api/generate-block-image] Error:", message);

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

      if (status === 429 || /429|RESOURCE_EXHAUSTED|quota/i.test(message)) {
        res.status(429).json({
          success: false,
          code: "RATE_LIMITED",
          error: "Had kuota atau kadar permintaan Gemini dicapai seketika (429). Sila tunggu sebentar dan cuba lagi.",
        });
        return;
      }

      if (status === 503 || /503|UNAVAILABLE|high demand/i.test(message)) {
        res.status(503).json({
          success: false,
          code: "MODEL_OVERLOADED",
          error: "Pelayan model Gemini sedang sibuk sementara akibat trafik tinggi (503, bukan isu habis token). Sila cuba jana semula sebentar lagi.",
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
      server: {
        middlewareMode: true,
        hmr: false,
      },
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
