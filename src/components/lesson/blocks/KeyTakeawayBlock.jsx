// src/components/lesson/blocks/KeyTakeawayBlock.jsx
// Blok 7: Poster Rumusan Bergambar & Dek Kad Imbas Interaktif (Mesra Kanak-kanak Tahun 1)

import React, { useState } from "react";
import {
  Sparkles,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Layers
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { personalize } from "@/lib/personalize";
import SummaryPosterCard from "../SummaryPosterCard";
import TeacherVoiceButton from "../TeacherVoiceButton";
import VisualDiagnosticsOverlay from "../VisualDiagnosticsOverlay";
import FlashcardVisual from "../FlashcardVisual";
import CustomBlockImageFrame from "../CustomBlockImageFrame";
import { extractFlashcardDiagnostics } from "@/utils/visualDiagnosticsExtractor";
import { useBlockVisualActions } from "../useBlockVisualActions";

const CARD_ACCENTS = {
  emerald: {
    frontBg: "bg-[#EDF7F0]",
    frontBorder: "border-[#B5DAC3]",
    badgeBg: "bg-[#0F5132] text-white",
    termText: "text-[#0F5132]"
  },
  sky: {
    frontBg: "bg-[#EEF7FD]",
    frontBorder: "border-[#B2D7EF]",
    badgeBg: "bg-[#195682] text-white",
    termText: "text-[#14466B]"
  },
  amber: {
    frontBg: "bg-[#FEF8E8]",
    frontBorder: "border-[#ECCE8A]",
    badgeBg: "bg-[#B56514] text-white",
    termText: "text-[#8A4A0B]"
  },
  coral: {
    frontBg: "bg-[#FDF1EE]",
    frontBorder: "border-[#EFC1B5]",
    badgeBg: "bg-[#B23B2D] text-white",
    termText: "text-[#8E2A1E]"
  },
  teal: {
    frontBg: "bg-[#ECF7F6]",
    frontBorder: "border-[#B0DBD7]",
    badgeBg: "bg-[#145C58] text-white",
    termText: "text-[#0F4A47]"
  },
  plum: {
    frontBg: "bg-[#F4EFFB]",
    frontBorder: "border-[#D2C1EA]",
    badgeBg: "bg-[#553882] text-white",
    termText: "text-[#442A6B]"
  }
};

const DEFAULT_ACCENT_ORDER = ["emerald", "amber", "sky", "coral"];

export default function KeyTakeawayBlock({
  content,
  studentName,
  ageTier,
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

  const points = (content.summary_points || []).map((p) => personalize(p, studentName));
  const tip = personalize(content.memory_tip || "", studentName);
  const poster = content.poster || null;
  const flashcardVisuals = poster?.flashcardVisuals || [];

  const flashcards = (content.flashcards || []).map((fc, idx) => ({
    term: personalize(fc.term || "", studentName),
    definition: personalize(fc.definition || "", studentName),
    symbol: flashcardVisuals[idx]?.symbol || `#${idx + 1}`,
    accent:
      flashcardVisuals[idx]?.accent ||
      DEFAULT_ACCENT_ORDER[idx % DEFAULT_ACCENT_ORDER.length],
    custom_image_url: fc.custom_image_url || "",
    visual_style: fc.visual_style || "watercolor_storybook",
    custom_style_note: fc.custom_style_note || "",
    image_prompt_enriched: fc.image_prompt_enriched || ""
  }));

  const [flippedCards, setFlippedCards] = useState(new Set());
  const [masteredCards, setMasteredCards] = useState(new Set());
  const [deckMode, setDeckMode] = useState(ageTier?.id === "early_primary");
  const [activeCardIdx, setActiveCardIdx] = useState(0);

  const ageTierId = ageTier?.id || "early_primary";

  const toggleCard = (idx) => {
    setFlippedCards((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const toggleMastered = (e, idx) => {
    e.stopPropagation();
    setMasteredCards((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const summaryNarration = [
    poster?.posterTitle ? `Poster rumusan: ${poster.posterTitle}.` : "Rumusan pelajaran hari ini.",
    poster?.tagline || "",
    ...points.map((pt, i) => `Isi penting ${i + 1}. ${pt}`),
    tip ? `Petua emas cikgu: ${tip}` : ""
  ]
    .filter(Boolean)
    .join(". ");

  const renderFlashcard = (fc, idx, large = false) => {
    const isFlipped = flippedCards.has(idx);
    const isMastered = masteredCards.has(idx);
    const accent = CARD_ACCENTS[fc.accent] || CARD_ACCENTS.emerald;

    return (
      <div
        key={idx}
        role="button"
        tabIndex={0}
        onClick={() => toggleCard(idx)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            toggleCard(idx);
          }
        }}
        className={`relative rounded-2xl border-2 text-left transition-all cursor-pointer select-none flex flex-col justify-between ${
          large ? "p-6 min-h-[210px]" : "p-4 min-h-[156px]"
        } ${
          isFlipped
            ? "bg-white border-[#0F5132] shadow-md"
            : `${accent.frontBg} ${accent.frontBorder} hover:shadow-md hover:-translate-y-0.5`
        }`}
      >
        {/* Bar atas kad */}
        <div className="flex items-center justify-between gap-2">
          <span
            className={`px-2.5 py-1 rounded-lg text-xs font-extrabold tracking-wide tabular-nums ${
              isFlipped ? "bg-[#EBF4EE] text-[#0F5132]" : accent.badgeBg
            }`}
          >
            {isFlipped ? `Maksud · Kad ${idx + 1}` : fc.symbol}
          </span>

          <div
            className="flex items-center gap-1.5"
            onClick={(e) => e.stopPropagation()}
          >
            <TeacherVoiceButton
              clipId={`flashcard-${idx}-${isFlipped ? "back" : "front"}`}
              text={isFlipped ? `${fc.term}. Maksudnya: ${fc.definition}` : fc.term}
              studentName={studentName}
              ageTierId={ageTierId}
              mode="note"
              label="Dengar"
              variant="compact"
            />
          </div>
        </div>

        {/* Ilustrasi Visual Mesra Kanak-kanak + Isi Utama Kad */}
        <div className="my-3 space-y-2.5">
          {fc.custom_image_url ? (
            <CustomBlockImageFrame
              imageUrl={fc.custom_image_url}
              visualStyleId={fc.visual_style}
              alt={fc.term || `Kad Imbas ${idx + 1}`}
              compact={!large}
            />
          ) : (
            <div className="rounded-xl overflow-hidden">
              <FlashcardVisual
                symbol={fc.symbol}
                term={fc.term}
                definition={fc.definition}
                accent={fc.accent}
                compact={isFlipped && !large}
              />
            </div>
          )}

          {isFlipped ? (
            <>
              <p className="text-xs font-bold text-[#5C6F64]">{fc.term}</p>
              <p
                className={`${
                  large ? "text-base sm:text-lg" : "text-sm sm:text-[15px]"
                } font-bold text-[#14261D] leading-relaxed`}
              >
                {fc.definition}
              </p>
            </>
          ) : (
            <p
              className={`${
                large ? "text-xl sm:text-2xl" : "text-base sm:text-lg"
              } font-extrabold leading-snug ${accent.termText}`}
            >
              {fc.term}
            </p>
          )}
        </div>

        {/* Bar bawah kad */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-black/5">
          <span className="text-[11px] font-semibold text-[#5C6F64] flex items-center gap-1">
            <RotateCcw className="w-3 h-3" />
            {isFlipped ? "Ketik untuk lihat istilah" : "Ketik kad untuk buka maksud"}
          </span>

          {isFlipped && (
            <button
              type="button"
              onClick={(e) => toggleMastered(e, idx)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 transition-colors ${
                isMastered
                  ? "bg-[#0F5132] text-white"
                  : "bg-[#EEF5F0] text-[#0F5132] hover:bg-[#DCECE1]"
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {isMastered ? "Sudah Ingat" : "Tanda Ingat"}
            </button>
          )}
        </div>

        {showVisualDiagnostics && (() => {
          const fcDiagnostics = extractFlashcardDiagnostics(fc, idx);
          const fcTargetKey = `flashcard_${idx}`;
          return (
            <VisualDiagnosticsOverlay
              variant="card"
              className="mt-3"
              diagnostics={fcDiagnostics}
              lessonMeta={lessonMeta}
              isGenerating={generatingKey === fcTargetKey}
              generationNotice={notices[fcTargetKey]}
              onRegenerateImage={({ visualStyleId, customInstruction, prompt }) =>
                regenerate({
                  targetKey: fcTargetKey,
                  cardType: "KEY_TAKEAWAY_FLASHCARD",
                  cardLabel: fcDiagnostics?.cardLabel,
                  diagnostics: fcDiagnostics,
                  sourceText: `${fc.term || ""} ${fc.definition || ""}`,
                  visualStyleId,
                  customInstruction,
                  prompt,
                  applyPatch: (prev, res) => {
                    const nextCards = [...(prev.flashcards || [])];
                    if (nextCards[idx]) {
                      nextCards[idx] = {
                        ...nextCards[idx],
                        custom_image_url: res.url,
                        visual_style: res.visualStyleId,
                        custom_style_note: customInstruction,
                        image_prompt_enriched: res.prompt
                      };
                    }
                    return { ...prev, flashcards: nextCards };
                  }
                })
              }
              onResetImage={() =>
                reset({
                  targetKey: fcTargetKey,
                  clearPatch: (prev) => {
                    const nextCards = [...(prev.flashcards || [])];
                    if (nextCards[idx]) {
                      nextCards[idx] = {
                        ...nextCards[idx],
                        custom_image_url: "",
                        visual_style: "watercolor_storybook",
                        custom_style_note: "",
                        image_prompt_enriched: ""
                      };
                    }
                    return { ...prev, flashcards: nextCards };
                  }
                })
              }
            />
          );
        })()}
      </div>
    );
  };

  return (
    <div className="space-y-5 text-left">
      {/* 1. Poster Rumusan Bergambar */}
      <SummaryPosterCard
        poster={poster}
        points={points}
        memoryTip={tip}
        topicTitle={content.topic_title || ""}
        spCode={content.sp_code || ""}
        studentName={studentName}
        ageTier={ageTier}
        narration={summaryNarration}
        showVisualDiagnostics={showVisualDiagnostics}
        lessonMeta={lessonMeta}
        isGeneratingPoster={generatingKey === "poster"}
        posterNotice={notices.poster}
        onRegeneratePosterImage={({ visualStyleId, customInstruction, prompt, diagnostics }) =>
          regenerate({
            targetKey: "poster",
            cardType: "KEY_TAKEAWAY_POSTER",
            cardLabel: diagnostics?.cardLabel,
            diagnostics,
            sourceText: `${poster?.posterTitle || content.topic_title || ""} ${points.join(" ")} ${tip}`,
            visualStyleId,
            customInstruction,
            prompt,
            applyPatch: (prev, res) => ({
              ...prev,
              poster: {
                ...(prev.poster || {}),
                custom_image_url: res.url,
                visual_style: res.visualStyleId,
                custom_style_note: customInstruction,
                image_prompt_enriched: res.prompt
              }
            })
          })
        }
        onResetPosterImage={() =>
          reset({
            targetKey: "poster",
            clearPatch: (prev) => ({
              ...prev,
              poster: {
                ...(prev.poster || {}),
                custom_image_url: "",
                visual_style: "watercolor_storybook",
                custom_style_note: "",
                image_prompt_enriched: ""
              }
            })
          })
        }
      />

      {/* 2. Dek Kad Imbas Interaktif */}
      {flashcards.length > 0 && (
        <div className="p-5 sm:p-6 bg-white border border-[#E2DED2] rounded-2xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE2] pb-3">
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-[#0F5132] flex items-center gap-1.5">
                <Layers className="w-4 h-4" /> Kad Imbas Interaktif
              </span>
              <p className="text-xs text-[#5C6F64]">
                Ketik setiap kad untuk uji ingatan kamu sebelum masuk ke Kuiz PBD.
              </p>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <span className="font-bold text-[#0F5132] tabular-nums">
                {masteredCards.size}/{flashcards.length} Diingat
              </span>
              <button
                type="button"
                onClick={() => setDeckMode((prev) => !prev)}
                className="font-semibold text-[#0F5132] hover:underline"
              >
                {deckMode ? "Lihat Semua Kad" : "Mod 1 Kad Besar"}
              </button>
            </div>
          </div>

          {deckMode ? (
            <div className="space-y-3.5">
              {/* Penunjuk kad */}
              <div className="flex items-center justify-center gap-2">
                {flashcards.map((_, idx) => {
                  const isActive = idx === activeCardIdx;
                  const isDone = masteredCards.has(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveCardIdx(idx)}
                      className={`h-2.5 rounded-full transition-all ${
                        isActive
                          ? "w-8 bg-[#0F5132]"
                          : isDone
                          ? "w-2.5 bg-[#4EA674]"
                          : "w-2.5 bg-[#DDD7C8]"
                      }`}
                      aria-label={`Kad Imbas ${idx + 1}`}
                    />
                  );
                })}
              </div>

              {renderFlashcard(flashcards[activeCardIdx] || flashcards[0], activeCardIdx, true)}

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setActiveCardIdx((prev) => Math.max(0, prev - 1))}
                  disabled={activeCardIdx === 0}
                  className="px-4 py-2 rounded-xl bg-[#F7F5EE] border border-[#E2DED2] text-[#3A4D43] text-xs font-semibold flex items-center gap-1.5 hover:bg-[#EFECE2] disabled:opacity-40 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" /> Kad Sebelum
                </button>
                <span className="text-xs font-bold text-[#5C6F64] tabular-nums">
                  Kad {activeCardIdx + 1} / {flashcards.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setActiveCardIdx((prev) => Math.min(flashcards.length - 1, prev + 1))
                  }
                  disabled={activeCardIdx === flashcards.length - 1}
                  className="px-4 py-2 rounded-xl bg-[#1D3B2E] text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-[#142B21] disabled:opacity-40 transition-colors"
                >
                  Kad Seterusnya <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {flashcards.map((fc, idx) => renderFlashcard(fc, idx, false))}
            </div>
          )}
        </div>
      )}

      {/* Butang Seterusnya */}
      <Button
        type="button"
        onClick={onComplete}
        className="w-full h-12 bg-[#0F5132] hover:bg-[#0B3F27] text-white font-semibold text-sm sm:text-base rounded-xl transition-colors flex items-center justify-center gap-2"
      >
        <Sparkles className="w-4 h-4" />
        <span>
          {isCompleted ? "Rumusan Selesai" : "Saya Sudah Ingat — Sedia untuk Kuiz PBD"}
        </span>
      </Button>
    </div>
  );
}
