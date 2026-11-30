// src/components/lesson/blocks/InteractivePracticeBlock.jsx
// Blok 5: Latihan Interaktif Berpandu (mesra kanak-kanak + bantuan suara guru)

import React from "react";
import { Gamepad2 } from "lucide-react";
import { getWidgetComponent } from "@/lib/widgetRegistry";
import { personalize } from "@/lib/personalize";
import TeacherVoiceButton from "../TeacherVoiceButton";

export default function InteractivePracticeBlock({
  content,
  studentName,
  ageTier,
  onComplete,
  isCompleted,
  onMistake
}) {
  const widgetType = content.widget_type || "drag_and_drop";
  const instruction = personalize(
    content.instruction || "Selesaikan aktiviti interaktif di bawah.",
    studentName
  );
  const seedData = content.seed_data || {};
  const bodyTextClass = ageTier?.bodyTextClass || "text-base leading-relaxed";
  const ageTierId = ageTier?.id || "early_primary";

  const WidgetComponent = getWidgetComponent(widgetType);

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

      <div className="p-4 bg-[#F4F8F5] border border-[#D4E6DA] rounded-xl">
        <p className={`${bodyTextClass} font-semibold text-[#173B28]`}>
          {instruction}
        </p>
      </div>

      <div className="min-h-[220px]">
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
