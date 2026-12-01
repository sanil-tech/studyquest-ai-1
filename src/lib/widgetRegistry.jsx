import React from "react";
import BaseTenBlocksWidget from "@/components/widgets/BaseTenBlocksWidget";
import SentenceBuilderWidget from "@/components/widgets/SentenceBuilderWidget";
import FractionSlicerWidget from "@/components/widgets/FractionSlicerWidget";
import NumberScaleWidget from "@/components/widgets/NumberScaleWidget";
import DragAndDropWidget from "@/components/widgets/DragAndDropWidget";
import MatchingCardsWidget from "@/components/widgets/MatchingCardsWidget";
import QuizWheelWidget from "@/components/widgets/QuizWheelWidget";
import InteractiveActivity from "@/components/lesson/InteractiveActivity";

/**
 * Generic Fallback Component for unknown / upcoming widgets
 */
export function GenericWidgetFallback({ widgetType = "unknown", data = {} }) {
  console.warn(`[WidgetRegistry] Unknown content renderer / widget: [${widgetType}]`);

  return (
    <div className="p-5 bg-white border border-[#DEE3D8] rounded-2xl text-left space-y-3 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <div className="flex flex-wrap items-center gap-2 text-xs text-[#586D65]">
        <span className="font-semibold text-[#133E30]">Aktiviti Pembelajaran Baharu</span>
        <span aria-hidden="true">·</span>
        <span className="font-mono text-[#586D65]">Jenis: {widgetType}</span>
      </div>
      <h4 className="font-heading text-sm font-bold text-[#10261F]">
        Aktiviti Interaktif ({widgetType.replace(/_/g, " ")})
      </h4>
      <p className="text-xs text-[#3C544B]">
        Aktiviti ini sedang berjalan menggunakan mod pemaparan generik StudyQuest.
      </p>
      {data && Object.keys(data).length > 0 && (
        <div className="p-3 bg-[#F7F8F4] rounded-xl border border-[#DEE3D8] text-[11px] font-mono text-[#3C544B] space-y-1">
          <span className="font-semibold text-[#133E30] block">Konfigurasi Data Aktiviti</span>
          <pre className="overflow-x-auto text-[10px] text-[#586D65]">{JSON.stringify(data, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}

/**
 * Central Widget Registry
 * Maps widget type strings to actual React components.
 */
export const widgetRegistry = {
  base_ten_blocks: BaseTenBlocksWidget,
  sentence_builder: SentenceBuilderWidget,
  fraction_slicer: FractionSlicerWidget,
  number_scale: NumberScaleWidget,
  drag_and_drop: DragAndDropWidget,
  matching_cards: MatchingCardsWidget,
  quiz_wheel: QuizWheelWidget,
  money_counter: InteractiveActivity,
  clock_face: InteractiveActivity,
  shape_sorter: InteractiveActivity,
  piktograf_chart: InteractiveActivity,
  word_matching: SentenceBuilderWidget,
  phonics_sound_board: SentenceBuilderWidget,
  science_lab_simulator: InteractiveActivity,
  organ_system_explorer: InteractiveActivity,
  lifecycle_sequencer: InteractiveActivity
};

/**
 * Resolves a React Component for a given widget_type string
 * @param {string} widgetType 
 * @returns {React.Component}
 */
export function getWidgetComponent(widgetType) {
  if (!widgetType) return GenericWidgetFallback;
  return widgetRegistry[widgetType] || GenericWidgetFallback;
}
