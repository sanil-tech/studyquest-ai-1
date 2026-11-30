// src/components/lesson/TeacherVoiceButton.jsx
// Pemain audio suara guru semula jadi dengan kawalan penuh: Main (Play), Jeda (Pause) & Ulang (Replay)

import React from "react";
import { Volume2, Loader2, Play, Pause, RotateCcw } from "lucide-react";
import { useTeacherVoice } from "@/lib/teacherVoice";

export default function TeacherVoiceButton({
  clipId,
  text,
  studentName = "Adik",
  ageTierId = "early_primary",
  mode = "note",
  label = "Dengar Nota Ini",
  variant = "soft", // "soft" | "overlay" | "compact"
  className = "",
}) {
  const { status, activeId, speak, pause, resume, replay } = useTeacherVoice();

  const isThisClip = activeId === clipId;
  const isLoading = isThisClip && status === "loading";
  const isPlaying = isThisClip && status === "playing";
  const isPaused = isThisClip && status === "paused";
  const isActive = isPlaying || isPaused;

  const clipParams = {
    id: clipId,
    text,
    studentName,
    ageTierId,
    mode,
  };

  const handlePrimaryClick = () => {
    if (isPlaying) {
      pause();
    } else if (isPaused) {
      resume();
    } else {
      speak(clipParams);
    }
  };

  const handleReplayClick = (e) => {
    e.stopPropagation();
    replay(clipParams);
  };

  const sizeClass =
    variant === "compact"
      ? "px-2.5 py-1 rounded-lg text-[11px]"
      : variant === "overlay"
      ? "px-3.5 py-2 rounded-xl text-xs shadow-sm"
      : "px-3 py-1.5 rounded-xl text-xs";

  const primaryToneClass = isActive
    ? "bg-[#0F5132] border border-[#0F5132] text-white hover:bg-[#0B3F27]"
    : variant === "overlay"
    ? "bg-white/95 hover:bg-white border border-white/80 text-[#14261D]"
    : variant === "compact"
    ? "bg-white hover:bg-[#EEF5F0] border border-[#DCE5DF] text-[#0F5132]"
    : "bg-[#EEF5F0] hover:bg-[#DFECE3] border border-[#C6DFCE] text-[#0F5132]";

  const replayToneClass =
    variant === "overlay"
      ? "bg-white/95 hover:bg-white border border-white/80 text-[#0F5132] shadow-sm"
      : "bg-white hover:bg-[#EEF5F0] border border-[#C6DFCE] text-[#0F5132]";

  return (
    <div className={`inline-flex items-center gap-1.5 shrink-0 ${className}`}>
      <button
        type="button"
        onClick={handlePrimaryClick}
        aria-busy={isLoading}
        className={`inline-flex items-center gap-1.5 font-bold transition-colors whitespace-nowrap ${sizeClass} ${primaryToneClass}`}
      >
        {isLoading ? (
          <>
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Menyediakan suara...</span>
          </>
        ) : isPlaying ? (
          <>
            <Pause className="w-3.5 h-3.5 fill-current" />
            <span>Jeda</span>
          </>
        ) : isPaused ? (
          <>
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Main</span>
          </>
        ) : (
          <>
            <Volume2 className="w-3.5 h-3.5" />
            <span>{label}</span>
          </>
        )}
      </button>

      {isActive && (
        <button
          type="button"
          onClick={handleReplayClick}
          title="Ulang bacaan dari awal"
          aria-label="Ulang bacaan dari awal"
          className={`inline-flex items-center gap-1 font-bold transition-colors whitespace-nowrap ${sizeClass} ${replayToneClass}`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Ulang</span>
        </button>
      )}
    </div>
  );
}
