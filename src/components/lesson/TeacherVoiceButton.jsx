// src/components/lesson/TeacherVoiceButton.jsx
// Butang audio suara guru semula jadi dengan status sedia / memuatkan / sedang membaca

import React from "react";
import { Volume2, Loader2, Square } from "lucide-react";
import { useTeacherVoice } from "@/lib/teacherVoice";

export default function TeacherVoiceButton({
  clipId,
  text,
  studentName = "Adik",
  ageTierId = "early_primary",
  mode = "note",
  label = "Dengar",
  variant = "soft", // "soft" | "overlay" | "compact"
  className = "",
}) {
  const { status, activeId, speak } = useTeacherVoice();

  const isThisClip = activeId === clipId;
  const isLoading = isThisClip && status === "loading";
  const isPlaying = isThisClip && status === "playing";

  const handleClick = () => {
    speak({
      id: clipId,
      text,
      studentName,
      ageTierId,
      mode,
    });
  };

  let styleClass =
    "px-3 py-1.5 rounded-xl bg-[#EEF5F0] hover:bg-[#DFECE3] border border-[#C6DFCE] text-[#0F5132] text-xs font-bold";

  if (variant === "overlay") {
    styleClass = isPlaying
      ? "px-3.5 py-2 rounded-xl bg-[#0F5132] text-white text-xs font-bold shadow-sm"
      : "px-3.5 py-2 rounded-xl bg-white/95 hover:bg-white text-[#14261D] text-xs font-bold shadow-sm";
  } else if (variant === "compact") {
    styleClass = isPlaying
      ? "px-2.5 py-1 rounded-lg bg-[#0F5132] border border-[#0F5132] text-white text-[11px] font-bold"
      : "px-2.5 py-1 rounded-lg bg-white hover:bg-[#EEF5F0] border border-[#DCE5DF] text-[#0F5132] text-[11px] font-bold";
  } else if (isPlaying) {
    styleClass =
      "px-3 py-1.5 rounded-xl bg-[#0F5132] border border-[#0F5132] text-white text-xs font-bold";
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-busy={isLoading}
      className={`inline-flex items-center gap-1.5 transition-colors shrink-0 ${styleClass} ${className}`}
    >
      {isLoading ? (
        <>
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          <span>Menyediakan suara...</span>
        </>
      ) : isPlaying ? (
        <>
          <Square className="w-3 h-3 fill-current" />
          <span>Berhenti</span>
        </>
      ) : (
        <>
          <Volume2 className="w-3.5 h-3.5" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
