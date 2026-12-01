// src/components/lesson/SummaryPosterCard.jsx
// Poster Rumusan Bergambar gaya Poster Dinding Bilik Darjah KSSR
// Menggabungkan tipografi poster besar, rajah visual SVG berwarna, 3 kad petua ringkas & Petua Emas Cikgu

import React from "react";
import { Sparkles, Bookmark } from "lucide-react";
import MathVisualDiagram from "./MathVisualDiagram";
import TeacherVoiceButton from "./TeacherVoiceButton";
import VisualDiagnosticsOverlay from "./VisualDiagnosticsOverlay";
import CustomBlockImageFrame from "./CustomBlockImageFrame";
import { extractKeyTakeawayPosterDiagnostics } from "@/utils/visualDiagnosticsExtractor";

const POSTER_THEMES = {
  emerald: {
    outerBg: "bg-[#EDF6F0]",
    outerBorder: "border-[#B8DAC4]",
    headerBg: "bg-[#0F5132]",
    headerSub: "text-[#C9EBD5]",
    pinColor: "bg-[#E5A235]",
    tileBg: "bg-white border-[#CBE3D4]",
    tileBadge: "bg-[#E6F4EC] text-[#0F5132]",
    tipBg: "bg-[#FEF6E4] border-[#E8CA89]",
    tipTitle: "text-[#8A4E0B]",
    tipText: "text-[#4D2C07]"
  },
  sky: {
    outerBg: "bg-[#EEF6FC]",
    outerBorder: "border-[#B5D7EE]",
    headerBg: "bg-[#195682]",
    headerSub: "text-[#CAE5F8]",
    pinColor: "bg-[#E5A235]",
    tileBg: "bg-white border-[#C5DFF2]",
    tileBadge: "bg-[#E6F3FC] text-[#195682]",
    tipBg: "bg-[#FEF6E4] border-[#E8CA89]",
    tipTitle: "text-[#8A4E0B]",
    tipText: "text-[#4D2C07]"
  },
  amber: {
    outerBg: "bg-[#FDF7E8]",
    outerBorder: "border-[#E9CFA0]",
    headerBg: "bg-[#9A5518]",
    headerSub: "text-[#FBE6C2]",
    pinColor: "bg-[#0F5132]",
    tileBg: "bg-white border-[#EED9B3]",
    tileBadge: "bg-[#FEF3DB] text-[#8E4C10]",
    tipBg: "bg-[#EEF6F0] border-[#BBD9C6]",
    tipTitle: "text-[#0F5132]",
    tipText: "text-[#173B28]"
  },
  coral: {
    outerBg: "bg-[#FDF2EF]",
    outerBorder: "border-[#EFC3B8]",
    headerBg: "bg-[#A8382B]",
    headerSub: "text-[#FAD9D4]",
    pinColor: "bg-[#E5A235]",
    tileBg: "bg-white border-[#F1CEC6]",
    tileBadge: "bg-[#FDEAE6] text-[#9E2F23]",
    tipBg: "bg-[#FEF6E4] border-[#E8CA89]",
    tipTitle: "text-[#8A4E0B]",
    tipText: "text-[#4D2C07]"
  },
  teal: {
    outerBg: "bg-[#ECF6F5]",
    outerBorder: "border-[#B2DAD6]",
    headerBg: "bg-[#145C58]",
    headerSub: "text-[#C6ECE9]",
    pinColor: "bg-[#E5A235]",
    tileBg: "bg-white border-[#C3E2DF]",
    tileBadge: "bg-[#E4F4F2] text-[#145C58]",
    tipBg: "bg-[#FEF6E4] border-[#E8CA89]",
    tipTitle: "text-[#8A4E0B]",
    tipText: "text-[#4D2C07]"
  },
  plum: {
    outerBg: "bg-[#F5F1FA]",
    outerBorder: "border-[#D3C3E8]",
    headerBg: "bg-[#553882]",
    headerSub: "text-[#E1D4F5]",
    pinColor: "bg-[#E5A235]",
    tileBg: "bg-white border-[#DDD0EE]",
    tileBadge: "bg-[#EFE8F9] text-[#553882]",
    tipBg: "bg-[#FEF6E4] border-[#E8CA89]",
    tipTitle: "text-[#8A4E0B]",
    tipText: "text-[#4D2C07]"
  }
};

export default function SummaryPosterCard({
  poster,
  points = [],
  memoryTip = "",
  topicTitle = "",
  spCode = "",
  studentName = "Adik",
  ageTier,
  narration = "",
  showVisualDiagnostics = false,
  lessonMeta = {},
  onRegeneratePosterImage = null,
  onResetPosterImage = null,
  isGeneratingPoster = false,
  posterNotice = null
}) {
  const theme = POSTER_THEMES[poster?.theme] || POSTER_THEMES.emerald;
  const posterTitle = poster?.posterTitle || topicTitle || "POSTER RUMUSAN KSSR";
  const tagline =
    poster?.tagline || "Lihat gambarajah dan ingat 3 perkara penting di bawah!";
  const heroVisual = poster?.heroVisual || null;
  const posterCards =
    poster?.posterCards && poster.posterCards.length > 0
      ? poster.posterCards
      : points.map((pt, i) => ({
          badge: `ISI ${i + 1}`,
          label: `Perkara ${i + 1}`,
          note: pt
        }));

  const bodyTextClass = ageTier?.bodyTextClass || "text-sm sm:text-base leading-relaxed";
  const posterDiagnostics = showVisualDiagnostics
    ? extractKeyTakeawayPosterDiagnostics(poster, points, memoryTip, topicTitle, spCode)
    : null;

  const renderPosterOverlay = (variant) => (
    <VisualDiagnosticsOverlay
      variant={variant}
      diagnostics={posterDiagnostics}
      lessonMeta={lessonMeta}
      isGenerating={isGeneratingPoster}
      generationNotice={posterNotice}
      onRegenerateImage={
        onRegeneratePosterImage
          ? (payload) => onRegeneratePosterImage({ ...payload, diagnostics: posterDiagnostics })
          : null
      }
      onResetImage={onResetPosterImage}
    />
  );

  return (
    <div
      className={`relative rounded-3xl border-2 p-2.5 sm:p-3.5 shadow-sm ${theme.outerBg} ${theme.outerBorder}`}
    >
      {/* Pin sudut dekoratif ala poster bilik darjah */}
      <span
        aria-hidden="true"
        className={`absolute top-2.5 left-2.5 w-3 h-3 rounded-full border-2 border-white shadow-xs ${theme.pinColor}`}
      />
      <span
        aria-hidden="true"
        className={`absolute top-2.5 right-2.5 w-3 h-3 rounded-full border-2 border-white shadow-xs ${theme.pinColor}`}
      />

      {/* Bingkai Dalaman Poster */}
      <div className="rounded-2xl overflow-hidden border border-white/80 bg-white/75 backdrop-blur-[1px]">
        {/* Kepala Poster (Masthead) */}
        <div className={`px-5 py-4 sm:px-6 sm:py-5 text-white ${theme.headerBg}`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div
                className={`text-[11px] font-bold tracking-[0.14em] uppercase flex items-center gap-1.5 ${theme.headerSub}`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>
                  Poster Rumusan KSSR{spCode ? ` · SP ${spCode}` : ""}
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight leading-tight text-white">
                {posterTitle}
              </h3>
              <p className={`text-xs sm:text-sm font-medium ${theme.headerSub}`}>
                {tagline}
              </p>
            </div>

            <TeacherVoiceButton
              clipId="key-takeaway-poster"
              text={narration}
              studentName={studentName}
              ageTierId={ageTier?.id || "early_primary"}
              mode="summary"
              label="Dengar Poster"
              variant="overlay"
            />
          </div>
        </div>

        {/* Badan Poster: Visual Utama + 3 Kad Konsep + Petua Emas */}
        <div className="p-4 sm:p-5 space-y-4">
          {/* Visualisasi Utama Poster atau Ilustrasi AI Tersuai */}
          {(poster?.custom_image_url || heroVisual) && (
            <div className="bg-white rounded-2xl border border-[#E6E1D3] p-2.5 sm:p-3 shadow-xs relative">
              {poster?.custom_image_url ? (
                <CustomBlockImageFrame
                  imageUrl={poster.custom_image_url}
                  visualStyleId={poster.visual_style}
                  alt={posterTitle}
                />
              ) : (
                <MathVisualDiagram visual={heroVisual} contextText={`${posterTitle} ${tagline}`} />
              )}
              {showVisualDiagnostics && renderPosterOverlay("diagram")}
            </div>
          )}

          {/* 3 Petak Visual Konsep Utama */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {posterCards.map((card, idx) => (
              <div
                key={idx}
                className={`p-3.5 rounded-2xl border flex flex-col justify-between gap-2 ${theme.tileBg}`}
              >
                <div className="space-y-1.5">
                  <span
                    className={`inline-block px-2.5 py-1 rounded-lg text-xs font-extrabold tracking-wide tabular-nums ${theme.tileBadge}`}
                  >
                    {card.badge}
                  </span>
                  <h4 className="text-sm sm:text-[15px] font-extrabold text-[#14261D] leading-snug">
                    {card.label}
                  </h4>
                </div>
                <p className="text-xs sm:text-[13px] font-medium text-[#3A4D43] leading-relaxed">
                  {card.note}
                </p>
              </div>
            ))}
          </div>

          {/* Ringkasan 3 Ayat Penuh (untuk bacaan lengkap & rujukan ibu bapa) */}
          {points.length > 0 && poster?.posterCards && (
            <div className="bg-white/90 border border-[#EAE5D8] rounded-2xl p-3.5 sm:p-4 space-y-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#5C6F64] block">
                Nota Ringkas Untuk Diingat
              </span>
              <ol className="space-y-1.5">
                {points.map((pt, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-md bg-[#0F5132] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {idx + 1}
                    </span>
                    <span className={`${bodyTextClass} text-[#1E3128] font-medium`}>
                      {pt}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Sepanduk Petua Emas Cikgu */}
          {memoryTip && (
            <div
              className={`p-4 rounded-2xl border-2 flex items-start gap-3 ${theme.tipBg}`}
            >
              <div className="w-9 h-9 rounded-xl bg-white/90 border border-[#E5C98B] flex items-center justify-center shrink-0">
                <Sparkles className={`w-5 h-5 ${theme.tipTitle}`} />
              </div>
              <div className="space-y-0.5">
                <span
                  className={`text-xs font-extrabold uppercase tracking-wider block ${theme.tipTitle}`}
                >
                  Petua Emas Cikgu
                </span>
                <p className={`text-sm sm:text-base font-extrabold leading-snug ${theme.tipText}`}>
                  &ldquo;{memoryTip}&rdquo;
                </p>
              </div>
            </div>
          )}
          {showVisualDiagnostics && !poster?.custom_image_url && !heroVisual && renderPosterOverlay("card")}
        </div>
      </div>
    </div>
  );
}
