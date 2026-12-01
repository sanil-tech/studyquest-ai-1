// src/components/lesson/VisualDiagnosticsOverlay.jsx
// Lapisan Tindanan Diagnostik Visual (Visual Diagnostics Overlay) untuk Pratonton Pelajaran
// Memaparkan kata kunci tepat, entiti diekstrak, rasional pilihan visual AI, serta kawalan
// pemilihan Gaya Visual dan penjanaan semula gambar khusus bagi setiap blok/kad.

import React, { useState, useEffect, useMemo } from "react";
import {
  ScanSearch,
  ChevronDown,
  ChevronUp,
  Sparkles,
  RefreshCw,
  RotateCcw,
  Loader2,
  Palette
} from "lucide-react";
import {
  VISUAL_STYLE_PRESETS,
  getVisualStylePreset,
  buildStyledBlockImagePrompt
} from "@/utils/generateDynamicImagePrompt";

export default function VisualDiagnosticsOverlay({
  diagnostics,
  variant = "card",
  className = "",
  lessonMeta = {},
  storyHook = null,
  onRegenerateImage = null,
  onResetImage = null,
  isGenerating = false,
  generationNotice = null
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);

  const initialStyleId = diagnostics?.visualStyleId || "watercolor_storybook";
  const initialCustomNote = diagnostics?.customStyleNote || "";

  const [selectedStyleId, setSelectedStyleId] = useState(initialStyleId);
  const [customInstruction, setCustomInstruction] = useState(initialCustomNote);

  useEffect(() => {
    setSelectedStyleId(diagnostics?.visualStyleId || "watercolor_storybook");
  }, [diagnostics?.visualStyleId, diagnostics?.cardType, diagnostics?.cardLabel]);

  useEffect(() => {
    setCustomInstruction(diagnostics?.customStyleNote || "");
  }, [diagnostics?.customStyleNote, diagnostics?.cardType, diagnostics?.cardLabel]);

  const compiledStyledPrompt = useMemo(() => {
    if (!diagnostics) return "";
    return buildStyledBlockImagePrompt({
      cardType: diagnostics.cardType,
      cardLabel: diagnostics.cardLabel,
      diagnostics,
      sourceText: diagnostics.sourceText || "",
      visualStyleId: selectedStyleId,
      customInstruction,
      storyHook,
      metadata: lessonMeta
    });
  }, [diagnostics, selectedStyleId, customInstruction, storyHook, lessonMeta]);

  if (!diagnostics) return null;

  const keywords = Array.isArray(diagnostics.keywords) ? diagnostics.keywords : [];
  const entities = Array.isArray(diagnostics.entities) ? diagnostics.entities : [];
  const visualElements = Array.isArray(diagnostics.visualElements)
    ? diagnostics.visualElements
    : [];

  const activeStylePreset = getVisualStylePreset(selectedStyleId);
  const hasCustomImage = Boolean(diagnostics.hasCustomImage);

  const stopProp = (e) => {
    e.stopPropagation();
  };

  // Gaya tindanan mengikut jenis kad (gambar sepanduk, rajah SVG, atau kad teks/interaktif)
  const containerPlacement =
    variant === "banner"
      ? "relative z-20 -mt-5 mx-3 mb-2 shadow-xl"
      : variant === "diagram"
      ? "relative z-10 mt-2 shadow-lg"
      : "relative z-10 shadow-sm";

  const handleRegenerateClick = (e) => {
    e.stopPropagation();
    if (!onRegenerateImage || isGenerating) return;
    onRegenerateImage({
      visualStyleId: selectedStyleId,
      customInstruction: customInstruction.trim(),
      prompt: compiledStyledPrompt,
      diagnostics
    });
  };

  const handleResetClick = (e) => {
    e.stopPropagation();
    if (!onResetImage || isGenerating) return;
    onResetImage();
  };

  return (
    <aside
      onClick={stopProp}
      onKeyDown={stopProp}
      aria-label={`Visual Diagnostics: ${diagnostics.cardLabel || diagnostics.cardType}`}
      className={`${containerPlacement} rounded-xl border border-[#D4E2DA] bg-[#F7F8F4] text-[#10261F] text-left overflow-hidden ${className}`}
    >
      {/* Bar Kepala Tindanan Diagnostik */}
      <div className="px-3.5 py-2.5 bg-[#EDF4F0] border-b border-[#D4E2DA] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <ScanSearch className="w-3.5 h-3.5 text-[#133E30] shrink-0" />
          <span className="text-xs font-bold text-[#133E30] whitespace-nowrap shrink-0">
            Visual Diagnostics
          </span>
          {diagnostics.cardLabel && (
            <>
              <span className="text-[#586D65]" aria-hidden="true">
                ·
              </span>
              <span className="text-xs font-medium text-[#3C544B] truncate">
                {diagnostics.cardLabel}
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {diagnostics.visualStatus && (
            <span className="text-[11px] font-mono text-[#133E30] hidden sm:inline">
              {diagnostics.visualStatus}
            </span>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            className="px-2.5 py-1 rounded-lg border border-[#DEE3D8] bg-white hover:bg-[#EFF4F0] text-[11px] font-semibold text-[#133E30] inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
            aria-expanded={!collapsed}
          >
            {collapsed ? (
              <>
                <ChevronDown className="w-3 h-3" /> Papar
              </>
            ) : (
              <>
                <ChevronUp className="w-3 h-3" /> Ringkas
              </>
            )}
          </button>
        </div>
      </div>

      {/* Ringkasan Satu Baris apabila diringkaskan */}
      {collapsed ? (
        <div className="px-3.5 py-2 bg-[#F7F8F4] text-[11px] text-[#3C544B] font-mono truncate">
          Kata Kunci: {keywords.length > 0 ? keywords.slice(0, 6).join(" · ") : "Tiada"}
        </div>
      ) : (
        <div className="p-3.5 bg-white space-y-3 text-xs">
          {/* 1. Kata Kunci Tepat Diekstrak */}
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-[#133E30] block">
              Kata Kunci Diekstrak ({keywords.length})
            </span>
            <p className="font-mono text-[11px] leading-relaxed text-[#10261F] tabular-nums">
              {keywords.length > 0
                ? keywords.join(" · ")
                : "Tiada kata kunci khusus dikesan daripada teks kad ini."}
            </p>
          </div>

          {/* 2. Entiti & Parameter Visual Dikesan */}
          {(entities.length > 0 || visualElements.length > 0) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 pt-2.5 border-t border-[#DEE3D8]">
              {entities.map((ent, idx) => (
                <div key={`ent-${idx}`} className="flex items-baseline gap-1.5 min-w-0">
                  <span className="text-[11px] font-semibold text-[#586D65] shrink-0">
                    {ent.label}:
                  </span>
                  <span className="text-[11px] font-medium text-[#10261F] tabular-nums break-words">
                    {ent.value}
                  </span>
                </div>
              ))}
              {visualElements.map((ve, idx) => (
                <div key={`vis-${idx}`} className="flex items-baseline gap-1.5 min-w-0">
                  <span className="text-[11px] font-semibold text-[#B45309] shrink-0">
                    {ve.label}:
                  </span>
                  <span className="text-[11px] font-medium text-[#10261F] tabular-nums break-words">
                    {ve.value}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* 3. Rasional Pilihan Elemen Visual AI */}
          {diagnostics.rationale && (
            <div className="pt-2.5 border-t border-[#DEE3D8] space-y-1">
              <span className="text-[11px] font-bold text-[#133E30] flex items-center gap-1">
                <Sparkles className="w-3 h-3 shrink-0 text-[#D97706]" /> Sebab Pilihan Elemen Visual AI
              </span>
              <p className="text-[11px] leading-relaxed text-[#3C544B]">
                {diagnostics.rationale}
              </p>
            </div>
          )}

          {/* 4. Kawalan Gaya Visual & Penjanaan Semula Gambar Khusus Blok */}
          {onRegenerateImage && (
            <div className="pt-2.5 border-t border-[#DEE3D8] space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-[#133E30] flex items-center gap-1.5">
                  <Palette className="w-3 h-3 shrink-0" /> Penyesuaian Gaya &amp; Jana Semula Gambar Blok
                </span>
                <span className="text-[11px] text-[#586D65]">
                  {activeStylePreset.description}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <div className="sm:col-span-5">
                  <label className="sr-only" htmlFor={`style-select-${diagnostics.cardType}`}>
                    Pilih Gaya Visual
                  </label>
                  <select
                    id={`style-select-${diagnostics.cardType}`}
                    value={selectedStyleId}
                    onChange={(e) => setSelectedStyleId(e.target.value)}
                    disabled={isGenerating}
                    className="w-full h-9 px-2.5 rounded-lg bg-[#F7F8F4] border border-[#DEE3D8] text-[11px] font-medium text-[#10261F] focus:border-[#133E30] outline-none disabled:opacity-50"
                  >
                    {VISUAL_STYLE_PRESETS.map((preset) => (
                      <option key={preset.id} value={preset.id}>
                        {preset.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-7">
                  <label className="sr-only" htmlFor={`style-note-${diagnostics.cardType}`}>
                    Arahan Gaya Tambahan
                  </label>
                  <input
                    id={`style-note-${diagnostics.cardType}`}
                    type="text"
                    value={customInstruction}
                    onChange={(e) => setCustomInstruction(e.target.value)}
                    disabled={isGenerating}
                    placeholder="Arahan gaya tambahan (cth: latar bilik darjah cerah)..."
                    className="w-full h-9 px-2.5 rounded-lg bg-[#F7F8F4] border border-[#DEE3D8] text-[11px] text-[#10261F] placeholder:text-[#637870] focus:border-[#133E30] outline-none disabled:opacity-50"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleRegenerateClick}
                  disabled={isGenerating}
                  className="h-9 px-3.5 rounded-lg bg-[#133E30] hover:bg-[#1A5240] disabled:opacity-50 text-white text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                >
                  {isGenerating ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {isGenerating ? "Menjana Gambar Blok..." : "Jana Semula Gambar Blok"}
                  </span>
                </button>

                {hasCustomImage && onResetImage && (
                  <button
                    type="button"
                    onClick={handleResetClick}
                    disabled={isGenerating}
                    className="h-9 px-3 rounded-lg bg-white hover:bg-[#EFF4F0] border border-[#DEE3D8] disabled:opacity-50 text-[#133E30] text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Guna Rajah Asal</span>
                  </button>
                )}
              </div>

              {generationNotice && (
                <p
                  className={`text-[11px] leading-snug ${
                    generationNotice.type === "fallback"
                      ? "text-[#B45309]"
                      : generationNotice.type === "error"
                      ? "text-rose-700"
                      : "text-[#133E30]"
                  }`}
                >
                  {generationNotice.message}
                </p>
              )}
            </div>
          )}

          {/* 5. Pratonton Prompt Pra-Jana Imej (Sentiasa Diselaras Dengan Gaya Pilihan) */}
          {(compiledStyledPrompt || diagnostics.promptPreview) && (
            <div className="pt-2 border-t border-[#DEE3D8] space-y-1.5">
              <button
                type="button"
                onClick={() => setShowPrompt((prev) => !prev)}
                className="text-[11px] font-semibold text-[#133E30] hover:underline inline-flex items-center gap-1 transition-colors"
              >
                {showPrompt ? (
                  <>
                    <ChevronUp className="w-3 h-3" /> Sembunyikan Prompt Pra-Jana Imej
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3 h-3" /> Semak Prompt Pra-Jana Imej (Mengikut Gaya: {activeStylePreset.label})
                  </>
                )}
              </button>
              {showPrompt && (
                <pre className="p-2.5 rounded-lg bg-[#F7F8F4] border border-[#DEE3D8] text-[10px] leading-relaxed text-[#3C544B] font-mono whitespace-pre-wrap break-words max-h-40 overflow-y-auto">
                  {compiledStyledPrompt || diagnostics.promptPreview}
                </pre>
              )}
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
