// src/components/lesson/blocks/MissionCompleteBlock.jsx
// Blok 8: Tahniah & Ringkasan Ganjaran Pelajaran

import React, { useEffect, useRef } from "react";
import { Trophy, Star, Coins, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { personalize } from "@/lib/personalize";
import VisualDiagnosticsOverlay from "../VisualDiagnosticsOverlay";
import CustomBlockImageFrame from "../CustomBlockImageFrame";
import { extractMissionCompleteDiagnostics } from "@/utils/visualDiagnosticsExtractor";
import { useBlockVisualActions } from "../useBlockVisualActions";

export default function MissionCompleteBlock({
  content,
  studentName,
  onComplete,
  isCompleted,
  onUpdateContent,
  showVisualDiagnostics = false,
  lessonMeta = {}
}) {
  const { generatingKey, notices, regenerate, reset } = useBlockVisualActions({
    lessonMeta,
    onUpdateContent
  });

  const message = personalize(
    content.celebration_message || "Tahniah! Pelajaran hari ini berjaya diselesaikan.",
    studentName
  );
  const badge = content.badge_name || "Wira Pembelajaran KSSR";
  const totalXp = content.total_xp || 100;
  const totalCoins = content.total_coins || 25;
  const confettiFired = useRef(false);

  useEffect(() => {
    if (confettiFired.current) return;
    confettiFired.current = true;

    const fireConfetti = async () => {
      try {
        const confetti = (await import("canvas-confetti")).default;
        confetti({ particleCount: 70, spread: 65, origin: { y: 0.6 } });
      } catch {
        // Optional animation
      }
    };
    fireConfetti();
  }, []);

  const diagnostics = showVisualDiagnostics
    ? extractMissionCompleteDiagnostics(content, lessonMeta)
    : null;

  return (
    <div className="p-6 sm:p-8 bg-white border border-[#E2DED2] rounded-2xl text-center space-y-5">
      {content.custom_image_url ? (
        <CustomBlockImageFrame
          imageUrl={content.custom_image_url}
          visualStyleId={content.visual_style}
          alt={badge}
          className="max-w-md mx-auto text-left"
        />
      ) : (
        <div className="w-16 h-16 rounded-2xl bg-[#EEF5F0] border border-[#CCE2D3] mx-auto flex items-center justify-center">
          <Trophy className="w-8 h-8 text-[#0F5132]" />
        </div>
      )}

      <div className="space-y-1.5">
        <p className="text-xs font-bold text-[#0F5132]">
          Tahniah, {studentName}
        </p>
        <h3 className="text-xl font-bold text-[#14261D]">
          Pelajaran Selesai!
        </h3>
        <p className="text-sm text-[#4B5F53] max-w-md mx-auto leading-relaxed">
          {message}
        </p>
      </div>

      <div className="bg-[#FAF8F2] p-4 rounded-xl border border-[#E6E1D3] space-y-3 max-w-md mx-auto">
        <div className="flex justify-center gap-8 text-sm font-bold tabular-nums">
          <span className="text-[#9A5518] flex items-center gap-1.5">
            <Star className="w-4 h-4 fill-[#C26A2D] text-[#C26A2D]" /> +{totalXp} XP
          </span>
          <span className="text-[#0F5132] flex items-center gap-1.5">
            <Coins className="w-4 h-4 text-[#0F5132]" /> +{totalCoins} Syiling
          </span>
        </div>

        <div className="pt-2 border-t border-[#E6E1D3] flex items-center justify-center gap-2 text-xs font-semibold text-[#14261D]">
          <Award className="w-4 h-4 text-[#0F5132]" />
          <span>Lencana Diperolehi: {badge}</span>
        </div>
      </div>

      {showVisualDiagnostics && (
        <VisualDiagnosticsOverlay
          variant="card"
          className="max-w-md mx-auto"
          diagnostics={diagnostics}
          lessonMeta={lessonMeta}
          isGenerating={generatingKey === "mission_complete"}
          generationNotice={notices.mission_complete}
          onRegenerateImage={({ visualStyleId, customInstruction, prompt }) =>
            regenerate({
              targetKey: "mission_complete",
              cardType: "MISSION_COMPLETE",
              cardLabel: diagnostics?.cardLabel,
              diagnostics,
              sourceText: `${content.celebration_message || ""} ${badge}`,
              visualStyleId,
              customInstruction,
              prompt,
              applyPatch: (prev, res) => ({
                ...prev,
                custom_image_url: res.url,
                visual_style: res.visualStyleId,
                custom_style_note: customInstruction,
                image_prompt_enriched: res.prompt
              })
            })
          }
          onResetImage={() =>
            reset({
              targetKey: "mission_complete",
              clearPatch: (prev) => ({
                ...prev,
                custom_image_url: "",
                visual_style: "watercolor_storybook",
                custom_style_note: "",
                image_prompt_enriched: ""
              })
            })
          }
        />
      )}

      <Button
        type="button"
        onClick={onComplete}
        className="w-full max-w-md mx-auto h-12 bg-[#0F5132] hover:bg-[#0B3F27] text-white font-semibold text-sm rounded-xl transition-colors"
      >
        {isCompleted ? "Selesai" : "Tamat & Kembali ke Senarai Topik"}
      </Button>
    </div>
  );
}
