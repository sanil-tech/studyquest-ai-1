// base44/functions/generateTeacherVoice/entry.ts
// Fungsi Pelayan Base44 untuk menjana suara guru Bahasa Melayu (Cikgu Aisyah / Cikgu Hakim)
// apabila aplikasi dihoskan secara statik di platform Base44 (di mana /api/tts tidak tersedia).

import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";

const MAX_TEXT_LENGTH = 1200;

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

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));

    const rawText = typeof body?.text === "string" ? body.text : "";
    const cleanedText = sanitizeForMalayTeacherSpeech(rawText);

    if (!cleanedText) {
      return Response.json(
        { success: false, error: "Teks bacaan tidak boleh kosong." },
        { status: 400 }
      );
    }

    const voiceId = body?.voiceId === "cikgu_hakim" ? "cikgu_hakim" : "cikgu_aisyah";
    const ageTierId =
      body?.ageTierId === "upper_primary" || body?.ageTierId === "secondary"
        ? body.ageTierId
        : "early_primary";
    const mode =
      body?.mode === "story" || body?.mode === "quiz" || body?.mode === "summary"
        ? body.mode
        : "note";

    // 1. Keutamaan Pertama: Jika GEMINI_API_KEY ditetapkan di Base44 Secrets, jana suara Gemini TTS terus
    const geminiApiKey =
      typeof Deno !== "undefined" ? Deno.env.get("GEMINI_API_KEY") : undefined;

    if (geminiApiKey && geminiApiKey.trim()) {
      const isFemale = voiceId !== "cikgu_hakim";
      const voiceName = isFemale ? "Aoede" : "Charon";
      const teacherRole = isFemale
        ? "Bertindak sebagai seorang guru wanita sekolah rendah di Malaysia yang sangat penyayang, ceria, dan sabar."
        : "Bertindak sebagai seorang guru lelaki sekolah rendah di Malaysia yang sangat penyayang, ceria, tenang, dan sabar.";
      const ageGuidance =
        ageTierId === "early_primary"
          ? "Baca teks ini dalam Bahasa Melayu dengan intonasi semula jadi rakyat Malaysia, tempo sederhana-perlahan untuk murid berumur 7 tahun."
          : "Baca teks ini dalam Bahasa Melayu dengan intonasi semula jadi rakyat Malaysia yang jelas.";
      const modeNuance =
        mode === "story"
          ? "Gunakan nada bercerita yang mesra dan hidup."
          : mode === "quiz"
          ? "Baca soalan dan pilihan jawapan dengan jelas."
          : "Baca dengan nada membimbing yang mesra.";

      for (const ttsModel of ["gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts"]) {
        try {
          const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${ttsModel}:generateContent?key=${encodeURIComponent(
            geminiApiKey.trim()
          )}`;
          const geminiRes = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  role: "user",
                  parts: [
                    {
                      text: cleanedText,
                      speechMetadata: {
                        style: `${teacherRole} ${ageGuidance} ${modeNuance}`,
                      },
                    },
                  ],
                },
              ],
              generationConfig: {
                responseModalities: ["AUDIO"],
                speechConfig: {
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName },
                  },
                },
              },
            }),
          });

          if (geminiRes.ok) {
            const payload = await geminiRes.json();
            const part = payload?.candidates?.[0]?.content?.parts?.[0];
            const audioBase64 = part?.inlineData?.data;
            const mimeType = part?.inlineData?.mimeType || "audio/wav";
            if (audioBase64) {
              return Response.json({
                success: true,
                audioBase64,
                mimeType,
                voiceId,
                provider: `base44-${ttsModel}`,
              });
            }
          }
        } catch (geminiErr) {
          console.warn(`[generateTeacherVoice] ${ttsModel} error:`, geminiErr);
        }
      }
    }

    // 2. Keutamaan Kedua: Gunakan Base44 Core.GenerateSpeech terbina dalam
    const speechClient = base44?.asServiceRole?.integrations?.Core || base44?.integrations?.Core;
    if (speechClient?.GenerateSpeech) {
      const ttsResult = await speechClient.GenerateSpeech({
        text: cleanedText,
        voice: voiceId === "cikgu_hakim" ? "onyx" : "honey",
        language_code: "ms",
      });

      const audioUrl = ttsResult?.url || ttsResult?.audio_url;
      if (audioUrl) {
        return Response.json({
          success: true,
          audioUrl,
          voiceId,
          provider: "base44-core-speech",
        });
      }
    }

    return Response.json(
      {
        success: false,
        error: "Perkhidmatan suara pelayan tidak tersedia buat masa ini.",
      },
      { status: 503 }
    );
  } catch (error: any) {
    console.error("[generateTeacherVoice] Error:", error);
    return Response.json(
      {
        success: false,
        error: error?.message || "Gagal menjana audio suara guru.",
      },
      { status: 500 }
    );
  }
}
