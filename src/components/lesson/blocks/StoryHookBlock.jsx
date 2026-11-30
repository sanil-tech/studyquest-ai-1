// src/components/lesson/blocks/StoryHookBlock.jsx
// Blok 1: Kisah Permulaan & Konteks Harian
// Memaparkan ilustrasi tepat situasi cerita ATAU gambarajah visual cerita + bantuan suara Bahasa Melayu

import React from "react";
import { Volume2, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { personalize } from "@/lib/personalize";
import { speakMalay } from "@/lib/ageTierConfig";
import MathVisualDiagram from "../MathVisualDiagram";
import mathArtImg from "@/assets/images/subject_matematik_art_1796042293773.jpg";
import bahasaArtImg from "@/assets/images/subject_bahasa_art_1796042295022.jpg";
import sainsArtImg from "@/assets/images/subject_sains_art_1796042294003.jpg";
import sukuPenyuMascotImg from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";

function resolveFallbackBanner(content) {
  const subj = String(content?.subject || "").toLowerCase();
  if (subj.includes("sains")) return sainsArtImg;
  if (subj.includes("bahasa") || subj.includes("english")) return bahasaArtImg;
  return mathArtImg;
}

export default function StoryHookBlock({
  content,
  mascot,
  studentName,
  ageTier,
  onComplete,
  isCompleted
}) {
  const storyText = personalize(content.story_text || "", studentName);
  const challengeText = personalize(content.help_continuation || "", studentName);
  const dialogue = personalize(content.mascot_dialogue || "", studentName);
  const mascotName = mascot?.includes("Ejen") ? "Ejen Suku" : "Suku Penyu";

  const candidateImg = content?.image_url || content?.visual_url || "";
  const hasCustomStoryImage = Boolean(
    candidateImg &&
      !candidateImg.includes("pollinations.ai") &&
      !candidateImg.startsWith("http")
  );
  const storyVisual = content?.story_visual || null;
  const fallbackImg = resolveFallbackBanner(content);

  const bodyTextClass = ageTier?.bodyTextClass || "text-base leading-relaxed";
  const speechRate = ageTier?.speechRate || 0.85;

  const handleSpeak = () => {
    const fullNarration = [
      storyText,
      challengeText ? `Cabaran hari ini: ${challengeText}` : "",
      content.tts_script || dialogue
    ]
      .filter(Boolean)
      .join(". ");

    speakMalay(fullNarration, { studentName, rate: speechRate });
  };

  return (
    <div className="bg-white border border-[#E2DED2] rounded-2xl overflow-hidden text-left">
      {/* Visual Pembuka Cerita: Gambar ilustrasi tepat situasi ATAU gambarajah visual cerita */}
      {hasCustomStoryImage ? (
        <div className="relative h-56 sm:h-64 bg-[#EEF3EE] overflow-hidden">
          <img
            src={candidateImg}
            alt={content.topic || "Ilustrasi situasi cerita"}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#10241A]/75 via-[#10241A]/15 to-transparent" />
          <div className="absolute bottom-3.5 left-5 right-5 flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-[#EAF4EE] flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" /> Kisah Permulaan
            </span>
            <button
              type="button"
              onClick={handleSpeak}
              className="px-3.5 py-2 rounded-xl bg-white/95 hover:bg-white text-[#14261D] text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Volume2 className="w-4 h-4 text-[#0F5132]" /> Dengar Cerita
            </button>
          </div>
        </div>
      ) : storyVisual ? (
        <div className="bg-[#EEF5F0] border-b border-[#DCE9E0] p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-bold text-[#0F5132] flex items-center gap-1.5">
              <BookOpen className="w-4 h-4" /> Kisah Permulaan
            </span>
            <button
              type="button"
              onClick={handleSpeak}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#FAF8F2] border border-[#C6DFCE] text-[#14261D] text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Volume2 className="w-4 h-4 text-[#0F5132]" /> Dengar Cerita
            </button>
          </div>
          <MathVisualDiagram visual={storyVisual} />
        </div>
      ) : (
        <div className="relative h-48 sm:h-56 bg-[#EEF3EE] overflow-hidden">
          <img
            src={fallbackImg}
            alt={content.topic || "Ilustrasi pelajaran"}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#10241A]/75 via-[#10241A]/20 to-transparent" />
          <div className="absolute bottom-3 left-5 right-5 flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-[#EAF4EE] flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" /> Kisah Permulaan
            </span>
            <button
              type="button"
              onClick={handleSpeak}
              className="px-3.5 py-2 rounded-xl bg-white/95 hover:bg-white text-[#14261D] text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Volume2 className="w-4 h-4 text-[#0F5132]" /> Dengar Cerita
            </button>
          </div>
        </div>
      )}

      <div className="p-5 sm:p-6 space-y-4">
        {storyText && (
          <p className={`${bodyTextClass} text-[#1E3128] font-medium`}>
            {storyText}
          </p>
        )}

        {challengeText && (
          <div className="p-4 bg-[#F7F5EE] border border-[#E6E1D3] rounded-xl space-y-1">
            <span className="text-xs font-bold text-[#9A5518] block">
              Cabaran Hari Ini
            </span>
            <p className={`${bodyTextClass} text-[#2D4036]`}>
              {challengeText}
            </p>
          </div>
        )}

        {dialogue && (
          <div className="flex items-start gap-3.5 pt-1">
            <img
              src={sukuPenyuMascotImg}
              alt={mascotName}
              className="w-11 h-11 rounded-xl object-cover border border-[#E2DED2] shrink-0"
            />
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-[#0F5132] block">{mascotName}</span>
              <p className={`${bodyTextClass} text-[#2D4036] italic`}>
                "{dialogue}"
              </p>
            </div>
          </div>
        )}

        <Button
          type="button"
          onClick={onComplete}
          className="w-full h-12 bg-[#0F5132] hover:bg-[#0B3F27] text-white font-semibold text-sm sm:text-base rounded-xl transition-colors"
        >
          {isCompleted ? "Kisah Selesai Dibaca" : "Mula Belajar"}
        </Button>
      </div>
    </div>
  );
}
