// src/components/lesson/blocks/InteractivePracticeBlock.jsx
// Blok 5: Latihan Interaktif Berpandu (memadankan widgetRegistry)

import React from "react";
import { Gamepad2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getWidgetComponent } from "@/lib/widgetRegistry";
import { personalize } from "@/lib/personalize";

export default function InteractivePracticeBlock({ content, studentName, onComplete, isCompleted, onMistake }) {
  const widgetType = content.widget_type || "drag_and_drop";
  const instruction = personalize(content.instruction || "Selesaikan aktiviti interaktif di bawah.", studentName);
  const seedData = content.seed_data || {};

  const WidgetComponent = getWidgetComponent(widgetType);

  return (
    <div className="p-5 sm:p-6 bg-white border border-[#E2DED2] rounded-2xl space-y-4 text-left">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE2] pb-3">
        <span className="text-xs font-bold text-[#0F5132] flex items-center gap-1.5">
          <Gamepad2 className="w-4 h-4" /> Latihan Interaktif
        </span>
        <span className="text-xs font-medium text-[#5C6F64] tabular-nums">
          +25 XP · +10 Syiling
        </span>
      </div>

      <div className="p-3.5 bg-[#FAF8F2] border border-[#E6E1D3] rounded-xl">
        <p className="text-sm font-semibold text-[#1E3128] leading-relaxed">
          {instruction}
        </p>
      </div>

      <div className="min-h-[200px]">
        <WidgetComponent
          payload={seedData}
          instruction={instruction}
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
        <Button
          type="button"
          onClick={onComplete}
          variant="outline"
          className="w-full h-10 bg-white border-[#DDD8CB] text-[#5C6F64] font-semibold text-xs rounded-xl hover:bg-[#F3F0E6]"
        >
          Teruskan ke Tahap Seterusnya
        </Button>
      )}
    </div>
  );
}
