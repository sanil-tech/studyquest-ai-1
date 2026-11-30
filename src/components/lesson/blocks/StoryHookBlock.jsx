// src/components/lesson/blocks/StoryHookBlock.jsx
// Blok 1: Kisah Permulaan & Konteks Harian (tanpa URL luaran tidak sah)

import React from "react";
import { Volume2, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { personalize } from "@/lib/personalize";
import mathArtImg from "@/assets/images/subject_matematik_art_1796042293773.jpg";
import bahasaArtImg from "@/assets/images/subject_bahasa_art_1796042295022.jpg";
import sainsArtImg from "@/assets/images/subject_sains_art_1796042294003.jpg";
import sukuPenyuMascotImg from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";

function resolveLocalBanner(content) {
  const candidate = content?.image_url || content?.visual_url || "";
  if (candidate && !candidate.includes("pollinations.ai") && !candidate.startsWith("http")) {
    return candidate;
  }
  const subj = String(content?.subject || "").toLowerCase();
  if (subj.includes("sains")) return sainsArtImg;
  if (subj.includes("bahasa") || subj.includes("english")) return bahasaArtImg;
  return mathArtImg;
}

export default function StoryHookBlock({ content, mascot, studentName, onComplete, isCompleted }) {
  const storyText = personalize(content.story_text || "", studentName);
  const dialogue = personalize(content.mascot_dialogue || "", studentName);
  const ttsScript = content.tts_script || dialogue;
  const mascotName = mascot?.includes("Ejen") ? "Ejen Suku" : "Suku Penyu";
  const bannerImg = resolveLocalBanner(content);

  const handleSpeak = () => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const cleanText = (ttsScript || dialogue)
      .replace(/\{student_name\}/g, studentName)
      .replace(/[^\p{L}\p{N}\s.,?!-]/gu, "");
    const utt = new SpeechSynthesisUtterance(cleanText);
    utt.lang = "ms-MY";
    utt.rate = 0.92;
    window.speechSynthesis.speak(utt);
  };

  return (
    <div className="bg-white border border-[#E2DED2] rounded-2xl overflow-hidden text-left">
      {/* Ilustrasi editorial tempatan */}
      <div className="relative h-44 sm:h-52 bg-[#EEF3EE] overflow-hidden">
        <img
          src={bannerImg}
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
            className="px-3 py-1.5 rounded-lg bg-white/95 hover:bg-white text-[#14261D] text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <Volume2 className="w-3.5 h-3.5 text-[#0F5132]" /> Dengar Suara
          </button>
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-4">
        {storyText && (
          <p className="text-sm sm:text-base text-[#1E3128] leading-relaxed font-medium">
            {storyText}
          </p>
        )}

        {content.help_continuation && (
          <div className="p-4 bg-[#F7F5EE] border border-[#E6E1D3] rounded-xl space-y-1">
            <span className="text-xs font-semibold text-[#9A5518] block">
              Cabaran Hari Ini
            </span>
            <p className="text-sm text-[#2D4036] leading-relaxed">
              {personalize(content.help_continuation, studentName)}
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
              <p className="text-sm text-[#2D4036] italic leading-relaxed">
                "{dialogue}"
              </p>
            </div>
          </div>
        )}

        <Button
          type="button"
          onClick={onComplete}
          className="w-full h-11 bg-[#0F5132] hover:bg-[#0B3F27] text-white font-semibold text-sm rounded-xl transition-colors"
        >
          {isCompleted ? "Kisah Selesai Dibaca" : "Mula Belajar"}
        </Button>
      </div>
    </div>
  );
}
