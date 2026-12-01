// base44/functions/generateTeacherVoice/entry.ts
// Fungsi Pelayan Base44 untuk menjana suara guru Bahasa Melayu (Cikgu Aisyah / Cikgu Hakim)
// apabila aplikasi dihoskan secara statik di platform Base44 (di mana /api/tts tidak tersedia).

import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";

const MAX_TEXT_LENGTH = 1200;

const MALAY_PRONUNCIATION_RULE =
  "Sebut semua nombor, pecahan, unit dan simbol dalam Bahasa Melayu sepenuhnya (sebagai contoh angka 0 wajib disebut sebagai 'sifar' atau 'kosong' mengikut konteks, BUKAN 'zero' atau 'oh').";

function sanitizeForMalayTeacherSpeech(raw: string): string {
  let text = String(raw || "");
  if (!text.trim()) return "";

  text = text.replace(/\[IMAGE:[^\]]*\]/gi, " ");
  text = text.replace(/_{2,}/g, " tempat kosong ");
  text = text
    .replace(/\b(sifar|kosong|tiada)\s*\(\s*0\s*\)/gi, "$1")
    .replace(/(?<!\d)0\s*\(\s*(sifar|kosong)\s*\)/gi, "$1");

  text = text
    .replace(/\bRM\s*0\.00\b/gi, "sifar ringgit")
    .replace(/\bRM\s*0\.(\d{2})\b/gi, (_, sen) => {
      const senNum = parseInt(sen, 10);
      return `${senNum === 0 ? "sifar" : senNum} sen`;
    })
    .replace(/\bRM\s*(\d+)\.00\b/gi, "$1 ringgit")
    .replace(/\bRM\s*(\d+)\.(\d{2})\b/gi, (_, rm, sen) => {
      const rmText = rm === "0" ? "sifar" : rm;
      const senNum = parseInt(sen, 10);
      return senNum === 0 ? `${rmText} ringgit` : `${rmText} ringgit ${senNum} sen`;
    })
    .replace(/\bRM\s*0\b/gi, "sifar ringgit")
    .replace(/\bRM\s*(\d+)\b/gi, "$1 ringgit")
    .replace(/\b0\s*sen\b/gi, "sifar sen")
    .replace(/\b(\d+)\s*sen\b/gi, "$1 sen");

  text = text.replace(/\b(\d{1,2}):00\b/g, "$1");

  text = text
    .replace(/\bSP\s*(\d+)\.(\d+)\.(\d+)\b/gi, "Standard Pembelajaran $1 titik $2 titik $3")
    .replace(/\bTP([1-6])\b/gi, "Tahap Penguasaan $1");

  text = text
    .replace(/\b0\s*cm\b/gi, "sifar sentimeter")
    .replace(/\b(\d+(?:\.\d+)?)\s*cm\b/gi, "$1 sentimeter")
    .replace(/\b0\s*kg\b/gi, "sifar kilogram")
    .replace(/\b(\d+(?:\.\d+)?)\s*kg\b/gi, "$1 kilogram")
    .replace(/\b0\s*ml\b/gi, "sifar mililiter")
    .replace(/\b(\d+(?:\.\d+)?)\s*ml\b/gi, "$1 mililiter")
    .replace(/(?<!\d)0\s*%/g, "sifar peratus")
    .replace(/(\d+(?:\.\d+)?)\s*%/g, "$1 peratus");

  text = text
    .replace(/\b1\/2\b/g, "satu per dua")
    .replace(/\b1\/4\b/g, "satu per empat")
    .replace(/\b2\/4\b/g, "dua per empat")
    .replace(/\b3\/4\b/g, "tiga per empat")
    .replace(/\b1\/3\b/g, "satu per tiga")
    .replace(/\b2\/3\b/g, "dua per tiga")
    .replace(/(?<!\d)0\/(\d+)\b/g, "sifar per $1");

  text = text.replace(/(?<!\d)(?<!\d\.)0\.(\d+)/g, (_, frac) => {
    const digits = frac
      .split("")
      .map((d) => (d === "0" ? "sifar" : d))
      .join(" ");
    return `sifar perpuluhan ${digits}`;
  });

  text = text
    .replace(/[−–—]/g, " tolak ")
    .replace(/(\d|\))\s*-\s*(\d|\()/g, "$1 tolak $2")
    .replace(/\s-\s/g, " tolak ")
    .replace(/\+/g, " tambah ")
    .replace(/×/g, " darab ")
    .replace(/÷/g, " bahagi ")
    .replace(/=/g, " sama dengan ")
    .replace(/(\d)\s*≥\s*(\d)/g, "$1 lebih besar atau sama dengan $2")
    .replace(/(\d)\s*≤\s*(\d)/g, "$1 lebih kecil atau sama dengan $2")
    .replace(/(\d)\s*>\s*(\d)/g, "$1 lebih besar daripada $2")
    .replace(/(\d)\s*<\s*(\d)/g, "$1 lebih kecil daripada $2");

  text = text
    .replace(/(?<!\d)(?<!\d\.)(?<!\d,)(?<!:)(?<!\/)0(?=[A-Za-z])/g, "sifar ")
    .replace(/(?<!\d)(?<!\d\.)(?<!\d,)(?<!:)(?<!\/)0(?!\d)(?!\.\d)(?!,\d)(?!\/\d)/g, "sifar");

  return text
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
                        style: `${teacherRole} ${ageGuidance} ${MALAY_PRONUNCIATION_RULE} ${modeNuance}`,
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
