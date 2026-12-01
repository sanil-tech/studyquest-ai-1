// src/components/lesson/blocks/WorkedExampleBlock.jsx
// Blok 4: Contoh Penyelesaian Terbimbing Langkah demi Langkah + Gambarajah Visual & Suara Guru

import React, { useState } from "react";
import { PenTool, AlertTriangle, CheckCircle2, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { personalize } from "@/lib/personalize";
import MathVisualDiagram from "../MathVisualDiagram";
import TeacherVoiceButton from "../TeacherVoiceButton";
import VisualDiagnosticsOverlay from "../VisualDiagnosticsOverlay";
import CustomBlockImageFrame from "../CustomBlockImageFrame";
import { extractWorkedExampleDiagnostics } from "@/utils/visualDiagnosticsExtractor";
import { useBlockVisualActions } from "../useBlockVisualActions";

export default function WorkedExampleBlock({
  content,
  studentName,
  ageTier,
  onComplete,
  isCompleted,
  onUpdateContent,
  showVisualDiagnostics = false,
  lessonMeta = {}
}) {
  const [revealedSteps, setRevealedSteps] = useState(1);
  const [showMistake, setShowMistake] = useState(false);
  const { generatingKey, notices, regenerate, reset } = useBlockVisualActions({
    lessonMeta,
    onUpdateContent
  });

  const problem = personalize(content.problem_statement || "", studentName);
  const steps = content.solution_steps || [];
  const mistake = personalize(content.common_mistake || "", studentName);
  const reasoning = personalize(content.correct_reasoning || "", studentName);
  const allRevealed = steps.length === 0 || revealedSteps >= steps.length;

  const bodyTextClass = ageTier?.bodyTextClass || "text-base leading-relaxed";
  const showAudio = ageTier?.showAudioOnEveryBlock !== false;

  const revealNext = () => {
    if (revealedSteps < steps.length) {
      setRevealedSteps((prev) => prev + 1);
    }
  };

  const allStepsText = steps
    .map((s, idx) => `Langkah ${idx + 1}. ${personalize(s, studentName)}`)
    .join(". ");
  const exampleNarration = `Soalan contoh. ${problem}. ${allStepsText}`;

  const diagnostics = showVisualDiagnostics
    ? extractWorkedExampleDiagnostics(content, lessonMeta)
    : null;

  const renderDiagnosticsOverlay = (variant) => (
    <VisualDiagnosticsOverlay
      variant={variant}
      diagnostics={diagnostics}
      lessonMeta={lessonMeta}
      isGenerating={generatingKey === "worked_example"}
      generationNotice={notices.worked_example}
      onRegenerateImage={({ visualStyleId, customInstruction, prompt }) =>
        regenerate({
          targetKey: "worked_example",
          cardType: "WORKED_EXAMPLE",
          cardLabel: diagnostics?.cardLabel,
          diagnostics,
          sourceText: `${content.problem_statement || ""} ${(content.solution_steps || []).join(" ")}`,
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
          targetKey: "worked_example",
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
  );

  return (
    <div className="p-5 sm:p-6 bg-white border border-[#E2DED2] rounded-2xl space-y-4 text-left">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE2] pb-3">
        <span className="text-xs font-bold text-[#0F5132] flex items-center gap-1.5">
          <PenTool className="w-4 h-4" /> Contoh Terbimbing
        </span>
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-medium text-[#5C6F64] tabular-nums">
            Langkah {Math.min(revealedSteps, steps.length)} / {steps.length}
          </span>
          {showAudio && (
            <TeacherVoiceButton
              clipId="worked-example-full"
              text={exampleNarration}
              studentName={studentName}
              ageTierId={ageTier?.id || "early_primary"}
              mode="note"
              label="Dengar Contoh"
            />
          )}
        </div>
      </div>

      {/* Soalan contoh */}
      <div className="p-4 bg-[#FAF8F2] border border-[#E6E1D3] rounded-xl space-y-1.5">
        <span className="text-xs font-bold text-[#9A5518] block">Soalan Contoh</span>
        <p className={`${bodyTextClass} font-bold text-[#14261D]`}>{problem}</p>
      </div>

      {/* Gambarajah visual sokongan contoh atau ilustrasi AI tersuai */}
      {(content.custom_image_url || content.visual) && (
        <div className="relative">
          {content.custom_image_url ? (
            <CustomBlockImageFrame
              imageUrl={content.custom_image_url}
              visualStyleId={content.visual_style}
              alt={problem || "Ilustrasi contoh terbimbing"}
            />
          ) : (
            <MathVisualDiagram visual={content.visual} contextText={problem} />
          )}
          {showVisualDiagnostics && renderDiagnosticsOverlay("diagram")}
        </div>
      )}

      {showVisualDiagnostics && !content.custom_image_url && !content.visual && renderDiagnosticsOverlay("card")}

      {/* Langkah penyelesaian bertahap */}
      <div className="space-y-2.5">
        <span className="text-xs font-semibold text-[#4B5F53] block">
          Penyelesaian Langkah demi Langkah
        </span>

        {steps.map((step, idx) => {
          const isRevealed = idx < revealedSteps;
          return (
            <div
              key={idx}
              className={`p-3.5 sm:p-4 rounded-xl border transition-all ${
                isRevealed
                  ? "bg-white border-[#D9D4C7] text-[#1E3128]"
                  : "bg-[#F7F5EE] border-[#ECE8DD] text-[#9AA89F]"
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 tabular-nums ${
                    isRevealed
                      ? "bg-[#0F5132] text-white"
                      : "bg-[#E6E1D3] text-[#7D8C83]"
                  }`}
                >
                  {idx + 1}
                </span>
                <span
                  className={
                    isRevealed
                      ? `${bodyTextClass} font-medium`
                      : "text-sm blur-[3px] select-none"
                  }
                >
                  {personalize(step, studentName)}
                </span>
              </div>
            </div>
          );
        })}

        {!allRevealed && (
          <Button
            type="button"
            onClick={revealNext}
            className="w-full h-12 bg-[#1D3B2E] hover:bg-[#142B21] text-white font-semibold text-sm rounded-xl flex items-center justify-center gap-1.5"
          >
            <ChevronDown className="w-4 h-4" /> Buka Langkah {revealedSteps + 1}
          </Button>
        )}
      </div>

      {allRevealed && (
        <div className="space-y-2.5 pt-1">
          {mistake && (
            <div className="rounded-xl border border-[#F0D1CE] bg-[#FDF6F5] overflow-hidden">
              <button
                type="button"
                onClick={() => setShowMistake(!showMistake)}
                className="w-full px-4 py-3 text-left text-xs font-bold text-[#9C302C] flex items-center justify-between hover:bg-[#FAECEB] transition-colors"
              >
                <span className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  Elakkan Kesilapan Lazim Murid
                </span>
                <span>{showMistake ? "Tutup" : "Lihat"}</span>
              </button>
              {showMistake && (
                <div className={`px-4 pb-3.5 ${bodyTextClass} text-[#6B2724]`}>
                  {mistake}
                </div>
              )}
            </div>
          )}

          {reasoning && (
            <div className="p-4 bg-[#EEF5F0] border border-[#CCE2D3] rounded-xl text-[#173B28] flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#0F5132] shrink-0 mt-1" />
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-[#0F5132] block">Cara Semakan Betul</span>
                <p className={bodyTextClass}>{reasoning}</p>
              </div>
            </div>
          )}
        </div>
      )}

      <Button
        type="button"
        onClick={onComplete}
        disabled={!allRevealed}
        className="w-full h-12 bg-[#0F5132] hover:bg-[#0B3F27] disabled:opacity-40 text-white font-semibold text-sm sm:text-base rounded-xl transition-colors"
      >
        {isCompleted
          ? "Contoh Selesai Dipelajari"
          : allRevealed
          ? "Teruskan ke Latihan Interaktif"
          : "Buka semua langkah dahulu"}
      </Button>
    </div>
  );
}
