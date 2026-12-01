// src/components/lesson/blocks/InteractivePracticeBlock.jsx
// Blok 5: Latihan Interaktif Berpandu (mesra kanak-kanak + bantuan suara guru)

import React from "react";
import { Gamepad2 } from "lucide-react";
import { getWidgetComponent } from "@/lib/widgetRegistry";
import { personalize } from "@/lib/personalize";
import TeacherVoiceButton from "../TeacherVoiceButton";
import VisualDiagnosticsOverlay from "../VisualDiagnosticsOverlay";
import CustomBlockImageFrame from "../CustomBlockImageFrame";
import { extractInteractivePracticeDiagnostics } from "@/utils/visualDiagnosticsExtractor";
import { useBlockVisualActions } from "../useBlockVisualActions";

export default function InteractivePracticeBlock({
  content,
  studentName,
  ageTier,
  onComplete,
  isCompleted,
  onMistake,
  onUpdateContent,
  showVisualDiagnostics = false,
  lessonMeta = {}
}) {
  const { generatingKey, notices, regenerate, reset } = useBlockVisualActions({
    lessonMeta,
    onUpdateContent
  });

  const widgetType = content.widget_type || "drag_and_drop";
  const instruction = personalize(
    content.instruction || "Selesaikan aktiviti interaktif di bawah.",
    studentName
  );
  const seedData = content.seed_data || {};
  const bodyTextClass = ageTier?.bodyTextClass || "text-base leading-relaxed";
  const ageTierId = ageTier?.id || "early_primary";

  const WidgetComponent = getWidgetComponent(widgetType);
  const diagnostics = showVisualDiagnostics
    ? extractInteractivePracticeDiagnostics(content, lessonMeta)
    : null;

  return (
    <div className="p-5 sm:p-6 bg-white border border-[#E2DED2] rounded-2xl space-y-4 text-left">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE2] pb-3">
        <span className="text-xs font-bold text-[#0F5132] flex items-center gap-1.5">
          <Gamepad2 className="w-4 h-4" /> Latihan Interaktif
        </span>
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-[#5C6F64] tabular-nums">
            +25 XP · +10 Syiling
          </span>
          <TeacherVoiceButton
            clipId={`practice-instr-${widgetType}`}
            text={`Latihan interaktif. ${instruction}`}
            studentName={studentName}
            ageTierId={ageTierId}
            mode="note"
            label="Dengar Arahan"
          />
        </div>
      </div>

      {content.custom_image_url && (
        <CustomBlockImageFrame
          imageUrl={content.custom_image_url}
          visualStyleId={content.visual_style}
          alt={instruction || "Ilustrasi latihan interaktif"}
          compact
        />
      )}

      <div className="p-4 bg-[#F4F8F5] border border-[#D4E6DA] rounded-xl">
        <p className={`${bodyTextClass} font-semibold text-[#173B28]`}>
          {instruction}
        </p>
      </div>

      <div className="min-h-[220px] relative space-y-2">
        <WidgetComponent
          payload={seedData}
          instruction={instruction}
          studentName={studentName}
          ageTier={ageTier}
          onComplete={onComplete}
          isCompleted={isCompleted}
          onMistake={onMistake || (() => {})}
          targetNumber={seedData.target_number}
          targetSentence={seedData.target_sentence}
          targetFraction={seedData.target_fraction}
          shapeType={seedData.shape_type}
          leftVal={seedData.left_val}
          rightVal={seedData.right_val}
          correctRelation={seedData.correct_relation}
          wordBank={seedData.word_bank}
        />
        {showVisualDiagnostics && (
          <VisualDiagnosticsOverlay
            variant="diagram"
            diagnostics={diagnostics}
            lessonMeta={lessonMeta}
            isGenerating={generatingKey === "interactive_practice"}
            generationNotice={notices.interactive_practice}
            onRegenerateImage={({ visualStyleId, customInstruction, prompt }) =>
              regenerate({
                targetKey: "interactive_practice",
                cardType: "INTERACTIVE_PRACTICE",
                cardLabel: diagnostics?.cardLabel,
                diagnostics,
                sourceText: content.instruction || "",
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
                targetKey: "interactive_practice",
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
      </div>

      {!isCompleted && (
        <div className="pt-1 text-center">
          <button
            type="button"
            onClick={onComplete}
            className="text-xs font-semibold text-[#6B7E73] hover:text-[#0F5132] transition-colors"
          >
            Langkau ke tahap seterusnya
          </button>
        </div>
      )}
    </div>
  );
}
