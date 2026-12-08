// src/components/lesson/MathVisualDiagram.jsx
// Pustaka Gambarajah Visual Matematik KSSR Tahun 1 (SVG Berwarna Mesra Kanak-kanak)
// Digunakan dalam Nota CPA (Konkrit/Bergambar), Kisah Permulaan, dan Setiap Soalan Kuiz PBD
// supaya murid Tahun 1 (umur 7 tahun) mudah memahami konsep walaupun belum lancar membaca.

import React from "react";

// ============================================================================
// IKON OBJEK VECTOR MESRA KANAK-KANAK (Untuk kiraan, perbandingan & piktograf)
// ============================================================================
function MiniObjectIcon({ kind = "rambutan", size = 34 }) {
  switch (kind) {
    case "marble_red":
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r="15" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
          <circle cx="14" cy="14" r="5" fill="#FCA5A5" opacity="0.8" />
          <ellipse cx="23" cy="24" rx="3" ry="2" fill="#B91C1C" opacity="0.6" />
        </svg>
      );
    case "marble_yellow":
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r="15" fill="#FACC15" stroke="#A16207" strokeWidth="2" />
          <circle cx="14" cy="14" r="5" fill="#FEF08A" opacity="0.8" />
          <ellipse cx="23" cy="24" rx="3" ry="2" fill="#CA8A04" opacity="0.6" />
        </svg>
      );
    case "marble_blue":
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r="15" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="2" />
          <circle cx="14" cy="14" r="5" fill="#93C5FD" opacity="0.8" />
          <ellipse cx="23" cy="24" rx="3" ry="2" fill="#1E40AF" opacity="0.6" />
        </svg>
      );
    case "rambutan":
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
          {/* Spiky hairs */}
          <g stroke="#C83E2B" strokeWidth="2.2" strokeLinecap="round">
            <line x1="20" y1="4" x2="20" y2="9" />
            <line x1="20" y1="31" x2="20" y2="36" />
            <line x1="4" y1="20" x2="9" y2="20" />
            <line x1="31" y1="20" x2="36" y2="20" />
            <line x1="9" y1="9" x2="13" y2="13" />
            <line x1="27" y1="27" x2="31" y2="31" />
            <line x1="31" y1="9" x2="27" y2="13" />
            <line x1="13" y1="27" x2="9" y2="31" />
          </g>
          <circle cx="20" cy="20" r="11" fill="#E04332" stroke="#9E251A" strokeWidth="1.5" />
          <ellipse cx="16" cy="16" rx="3" ry="2" fill="#FF9285" opacity="0.7" />
          <path d="M22 9 C26 6, 30 7, 29 11 C27 12, 24 11, 22 9 Z" fill="#2E8B57" />
        </svg>
      );
    case "apple":
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
          <path d="M20 12 C13 10, 8 16, 10 25 C12 33, 17 35, 20 33 C23 35, 28 33, 30 25 C32 16, 27 10, 20 12 Z" fill="#E53E3E" stroke="#9B2C2C" strokeWidth="1.5" />
          <path d="M20 12 L20 6" stroke="#6B4226" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M21 8 C26 5, 30 8, 27 12 C24 12, 22 10, 21 8 Z" fill="#38A169" />
          <ellipse cx="15" cy="19" rx="2.5" ry="4" fill="#FEB2B2" opacity="0.55" />
        </svg>
      );
    case "ball_yellow":
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r="14" fill="#F6C945" stroke="#B7791F" strokeWidth="1.8" />
          <path d="M9 14 Q20 20 31 14" fill="none" stroke="#D69E2E" strokeWidth="1.6" />
          <circle cx="15" cy="14" r="3" fill="#FFFBEB" opacity="0.7" />
        </svg>
      );
    case "ball_green":
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r="14" fill="#2F9E66" stroke="#18603C" strokeWidth="1.8" />
          <path d="M9 26 Q20 20 31 26" fill="none" stroke="#1E7B4D" strokeWidth="1.6" />
          <circle cx="15" cy="14" r="3" fill="#D1FAE5" opacity="0.7" />
        </svg>
      );
    case "duck":
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
          <ellipse cx="21" cy="26" rx="11" ry="8" fill="#FBD34D" stroke="#B7791F" strokeWidth="1.5" />
          <circle cx="15" cy="15" r="7" fill="#FBD34D" stroke="#B7791F" strokeWidth="1.5" />
          <path d="M8 15 L3 17 L8 19 Z" fill="#EA580C" />
          <circle cx="13" cy="14" r="1.4" fill="#1F2937" />
          <path d="M18 25 Q23 23 27 26" fill="none" stroke="#D97706" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case "chicken":
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
          <ellipse cx="21" cy="26" rx="10" ry="8" fill="#FFF7ED" stroke="#9A3412" strokeWidth="1.5" />
          <circle cx="15" cy="16" r="6.5" fill="#FFF7ED" stroke="#9A3412" strokeWidth="1.5" />
          <path d="M12 10 Q15 6 18 10" fill="#DC2626" />
          <path d="M9 16 L4 18 L9 20 Z" fill="#F59E0B" />
          <circle cx="13.5" cy="15" r="1.4" fill="#1F2937" />
        </svg>
      );
    case "candy":
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
          <polygon points="4,14 12,20 4,26" fill="#F472B6" stroke="#9D174D" strokeWidth="1.4" />
          <polygon points="36,14 28,20 36,26" fill="#F472B6" stroke="#9D174D" strokeWidth="1.4" />
          <ellipse cx="20" cy="20" rx="9" ry="7" fill="#EC4899" stroke="#9D174D" strokeWidth="1.5" />
          <path d="M16 14 L24 26" stroke="#FBCFE8" strokeWidth="2.2" />
        </svg>
      );
    case "banana":
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
          <path d="M10 28 C16 32, 28 28, 31 12 C28 19, 20 24, 12 23 Z" fill="#FACC15" stroke="#A16207" strokeWidth="1.6" />
          <line x1="30" y1="11" x2="32" y2="8" stroke="#713F12" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case "watermelon":
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
          <path d="M6 25 A14 14 0 0 0 34 25 Z" fill="#16A34A" stroke="#14532D" strokeWidth="1.5" />
          <path d="M9 25 A11 11 0 0 0 31 25 Z" fill="#EF4444" />
          <circle cx="16" cy="29" r="1.3" fill="#1F2937" />
          <circle cx="20" cy="31" r="1.3" fill="#1F2937" />
          <circle cx="24" cy="29" r="1.3" fill="#1F2937" />
        </svg>
      );
    case "cat":
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
          <polygon points="10,16 12,7 18,13" fill="#F59E0B" stroke="#92400E" strokeWidth="1.4" />
          <polygon points="30,16 28,7 22,13" fill="#F59E0B" stroke="#92400E" strokeWidth="1.4" />
          <circle cx="20" cy="22" r="11" fill="#FBBF24" stroke="#92400E" strokeWidth="1.5" />
          <circle cx="16" cy="20" r="1.5" fill="#1F2937" />
          <circle cx="24" cy="20" r="1.5" fill="#1F2937" />
          <polygon points="18.5,23 21.5,23 20,25" fill="#EC4899" />
        </svg>
      );
    case "fish":
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
          <polygon points="30,20 37,13 37,27" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.5" />
          <ellipse cx="18" cy="20" rx="12" ry="8" fill="#0EA5E9" stroke="#0369A1" strokeWidth="1.5" />
          <circle cx="12" cy="18" r="1.7" fill="#FFFFFF" />
          <circle cx="11.5" cy="18" r="0.9" fill="#0F172A" />
        </svg>
      );
    case "rabbit":
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
          <ellipse cx="15" cy="11" rx="3" ry="7" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.4" />
          <ellipse cx="25" cy="11" rx="3" ry="7" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.4" />
          <circle cx="20" cy="24" r="10" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.5" />
          <circle cx="16.5" cy="22" r="1.4" fill="#1F2937" />
          <circle cx="23.5" cy="22" r="1.4" fill="#1F2937" />
          <circle cx="20" cy="25" r="1.5" fill="#F472B6" />
        </svg>
      );
    case "pencil_red":
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
          <rect x="16" y="10" width="8" height="22" rx="1.5" fill="#EF4444" stroke="#991B1B" strokeWidth="1.4" />
          <polygon points="16,10 24,10 20,3" fill="#FDE68A" stroke="#92400E" strokeWidth="1.2" />
          <polygon points="19,5 21,5 20,3" fill="#1F2937" />
          <rect x="16" y="31" width="8" height="4" rx="1" fill="#FDA4AF" />
        </svg>
      );
    case "pencil_blue":
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
          <rect x="16" y="10" width="8" height="22" rx="1.5" fill="#3B82F6" stroke="#1E40AF" strokeWidth="1.4" />
          <polygon points="16,10 24,10 20,3" fill="#FDE68A" stroke="#92400E" strokeWidth="1.2" />
          <polygon points="19,5 21,5 20,3" fill="#1F2937" />
          <rect x="16" y="31" width="8" height="4" rx="1" fill="#FDA4AF" />
        </svg>
      );
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r="12" fill="#0F5132" />
        </svg>
      );
  }
}

// ============================================================================
// 1. RAJAH PERBANDINGAN DUA KUMPULAN (Padanan Satu-dengan-Satu & Bekas Konteks)
// ============================================================================
function detectContainerKind(text = "") {
  const t = String(text || "").toLowerCase();
  if (/\bbakul\b/i.test(t)) return "bakul";
  if (/\b(bekas|balang)\b/i.test(t)) return "bekas";
  if (/\b(kotak|beg)\b/i.test(t)) return "kotak";
  if (/\b(pinggan|dulang)\b/i.test(t)) return "pinggan";
  return "default";
}

function MiniContainerBadgeSVG({ containerKind = "bakul", empty = false }) {
  if (containerKind === "bakul") {
    return (
      <svg width="34" height="26" viewBox="0 0 38 28" aria-hidden="true" className="shrink-0">
        <path d="M5 12 L33 12 L29 25 L9 25 Z" fill="#E8C284" stroke="#9A6324" strokeWidth="1.8" strokeLinejoin="round" />
        <ellipse cx="19" cy="12" rx="14" ry="3.8" fill={empty ? "#FFFDF7" : "#F3D9A4"} stroke="#9A6324" strokeWidth="1.6" strokeDasharray={empty ? "2.5 2" : undefined} />
        <path d="M10 12 Q19 2 28 12" fill="none" stroke="#9A6324" strokeWidth="1.8" />
        <line x1="14" y1="15" x2="15" y2="24" stroke="#B67C35" strokeWidth="1.2" />
        <line x1="19" y1="15" x2="19" y2="24" stroke="#B67C35" strokeWidth="1.2" />
        <line x1="24" y1="15" x2="23" y2="24" stroke="#B67C35" strokeWidth="1.2" />
      </svg>
    );
  }
  if (containerKind === "bekas") {
    return (
      <svg width="30" height="28" viewBox="0 0 32 30" aria-hidden="true" className="shrink-0">
        <rect x="6" y="7" width="20" height="20" rx="5" fill={empty ? "#F8FAFC" : "#E0F2FE"} stroke="#0369A1" strokeWidth="1.8" />
        <rect x="9" y="4" width="14" height="4" rx="1.5" fill="#7DD3FC" stroke="#0369A1" strokeWidth="1.4" />
        <line x1="10" y1="12" x2="10" y2="22" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (containerKind === "kotak") {
    return (
      <svg width="32" height="26" viewBox="0 0 34 28" aria-hidden="true" className="shrink-0">
        <rect x="4" y="9" width="26" height="16" rx="3" fill="#FDE68A" stroke="#B45309" strokeWidth="1.7" />
        <path d="M4 9 L10 4 L24 4 L30 9" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    );
  }
  if (containerKind === "pinggan") {
    return (
      <svg width="34" height="24" viewBox="0 0 38 24" aria-hidden="true" className="shrink-0">
        <ellipse cx="19" cy="14" rx="16" ry="7" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.7" />
        <ellipse cx="19" cy="14" rx="10" ry="4" fill="#E2E8F0" />
      </svg>
    );
  }
  return null;
}

function EmptyContainerIllustration({ containerKind = "default" }) {
  if (containerKind === "bakul") {
    return (
      <div className="py-2.5 px-3 rounded-xl border border-dashed border-[#D6B88D] bg-[#FFFBF2] flex items-center justify-center gap-3">
        <svg width="52" height="38" viewBox="0 0 56 40" aria-hidden="true" className="shrink-0">
          <path d="M8 16 L48 16 L42 36 L14 36 Z" fill="#E8C284" stroke="#9A6324" strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="28" cy="16" rx="20" ry="5" fill="#FFFDF7" stroke="#9A6324" strokeWidth="1.8" strokeDasharray="3 2" />
          <path d="M14 16 Q28 3 42 16" fill="none" stroke="#9A6324" strokeWidth="2.2" />
          <line x1="19" y1="20" x2="21" y2="34" stroke="#B67C35" strokeWidth="1.4" />
          <line x1="28" y1="20" x2="28" y2="35" stroke="#B67C35" strokeWidth="1.4" />
          <line x1="37" y1="20" x2="35" y2="34" stroke="#B67C35" strokeWidth="1.4" />
        </svg>
        <div className="text-left">
          <span className="text-xs font-extrabold text-[#7C4A15] block">Bakul Kosong (0)</span>
          <span className="text-[11px] font-medium text-[#8C6D46]">Tiada objek di dalam bakul ini</span>
        </div>
      </div>
    );
  }
  if (containerKind === "bekas") {
    return (
      <div className="py-2.5 px-3 rounded-xl border border-dashed border-[#93C5FD] bg-[#F4FAFD] flex items-center justify-center gap-3">
        <svg width="40" height="38" viewBox="0 0 42 40" aria-hidden="true" className="shrink-0">
          <rect x="7" y="9" width="28" height="27" rx="6" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2" strokeDasharray="3 2" />
          <rect x="11" y="4" width="20" height="5" rx="2" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.6" />
          <line x1="13" y1="15" x2="13" y2="30" stroke="#BAE6FD" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <div className="text-left">
          <span className="text-xs font-extrabold text-[#0369A1] block">Bekas Kosong (0)</span>
          <span className="text-[11px] font-medium text-[#476B80]">Tiada objek di dalam bekas ini</span>
        </div>
      </div>
    );
  }
  return (
    <div className="h-[52px] rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] flex items-center justify-center text-xs font-semibold text-[#64748B]">
      Kosong (0) — Tiada objek
    </div>
  );
}

function CompareGroupsDiagram({ visual, contextText = "" }) {
  const {
    topLabel = "Kumpulan A",
    topItem = "rambutan",
    bottomLabel = "Kumpulan B",
    bottomItem = "rambutan",
    showPairing = true,
    caption = ""
  } = visual;

  const topCount = Number.isFinite(Number(visual.topCount))
    ? Math.max(0, Math.min(10, Math.round(Number(visual.topCount))))
    : 0;
  const bottomCount = Number.isFinite(Number(visual.bottomCount))
    ? Math.max(0, Math.min(10, Math.round(Number(visual.bottomCount))))
    : 0;

  const maxCount = Math.max(topCount, bottomCount, 1);
  const pairCount = Math.min(topCount, bottomCount);

  const sharedContext = `${caption} ${contextText}`;
  const topContainer = detectContainerKind(`${topLabel} ${sharedContext}`);
  const bottomContainer = detectContainerKind(`${bottomLabel} ${sharedContext}`);

  const containerShellStyle = (kind) => {
    if (kind === "bakul") return "bg-[#FEF9EF] border-[#E7CFA2]";
    if (kind === "bekas") return "bg-[#F3FAFE] border-[#BDE0F4]";
    if (kind === "kotak") return "bg-[#FAF6F0] border-[#DECBB0]";
    if (kind === "pinggan") return "bg-[#F8FAFC] border-[#D8E1EB]";
    return "bg-[#F9FAF8] border-[#E3E9E4]";
  };

  const relationText =
    topCount > bottomCount
      ? bottomCount === 0
        ? `${topCount} > 0 · Penuh berbanding Kosong (Sifar)`
        : `${topCount} > ${bottomCount} · Lebih Banyak (Baki ${topCount - bottomCount})`
      : topCount < bottomCount
      ? topCount === 0
        ? `0 < ${bottomCount} · Kosong (Sifar) berbanding Penuh`
        : `${topCount} < ${bottomCount} · Lebih Sedikit (Kurang ${bottomCount - topCount})`
      : `${topCount} = ${bottomCount} · Sama Banyak`;

  return (
    <div className="bg-white border border-[#DCE5DF] rounded-2xl p-4 space-y-3 shadow-xs">
      {/* Baris Atas */}
      <div className={`p-3 rounded-xl border space-y-2 ${containerShellStyle(topContainer)}`}>
        <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#14261D]">
          <div className="flex items-center gap-2 min-w-0">
            <MiniContainerBadgeSVG containerKind={topContainer} empty={topCount === 0} />
            <span className="truncate">{topLabel}</span>
          </div>
          <span className="px-2.5 py-0.5 rounded-lg bg-[#E6F4EC] border border-[#BBD9C6] text-[#0F5132] tabular-nums shrink-0">
            {topCount}
          </span>
        </div>
        {topCount === 0 ? (
          <EmptyContainerIllustration containerKind={topContainer} />
        ) : (
          <div className="grid gap-1.5 items-center pt-0.5" style={{ gridTemplateColumns: `repeat(${maxCount}, minmax(0, 1fr))` }}>
            {Array.from({ length: maxCount }).map((_, idx) => (
              <div key={`t-${idx}`} className="flex flex-col items-center">
                {idx < topCount ? (
                  <div
                    className={`p-1 rounded-xl transition-transform ${
                      !visual.singleGroup && showPairing && idx >= pairCount
                        ? "bg-[#FEF3C7] ring-2 ring-[#F59E0B] shadow-xs"
                        : "bg-white/90 border border-black/5 shadow-2xs"
                    }`}
                  >
                    <MiniObjectIcon kind={topItem} size={32} />
                  </div>
                ) : (
                  <div className="w-[36px] h-[36px]" />
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Garisan Padanan 1-dengan-1 (hanya dipaparkan jika kedua-dua kumpulan mempunyai objek) */}
      {!visual.singleGroup && showPairing && pairCount > 0 && (
        <div className="grid gap-1.5 items-center px-3" style={{ gridTemplateColumns: `repeat(${maxCount}, minmax(0, 1fr))` }}>
          {Array.from({ length: maxCount }).map((_, idx) => (
            <div key={`p-${idx}`} className="flex justify-center">
              {idx < pairCount ? (
                <div className="h-5 border-l-2 border-dashed border-[#0F5132]/60" />
              ) : (
                <span className="text-[10px] font-extrabold text-[#B45309]">Baki</span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Baris Bawah */}
      {!visual.singleGroup && (
        <div className={`p-3 rounded-xl border space-y-2 ${containerShellStyle(bottomContainer)}`}>
          {bottomCount === 0 ? (
            <EmptyContainerIllustration containerKind={bottomContainer} />
          ) : (
            <div className="grid gap-1.5 items-center" style={{ gridTemplateColumns: `repeat(${maxCount}, minmax(0, 1fr))` }}>
              {Array.from({ length: maxCount }).map((_, idx) => (
                <div key={`b-${idx}`} className="flex flex-col items-center">
                  {idx < bottomCount ? (
                    <div
                      className={`p-1 rounded-xl transition-transform ${
                        showPairing && idx >= pairCount
                          ? "bg-[#FEF3C7] ring-2 ring-[#F59E0B] shadow-xs"
                          : "bg-white/90 border border-black/5 shadow-2xs"
                      }`}
                    >
                      <MiniObjectIcon kind={bottomItem} size={32} />
                    </div>
                  ) : (
                    <div className="w-[36px] h-[36px]" />
                  )}
                </div>
              ))}
            </div>
          )}
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#14261D]">
            <div className="flex items-center gap-2 min-w-0">
              <MiniContainerBadgeSVG containerKind={bottomContainer} empty={bottomCount === 0} />
              <span className="truncate">{bottomLabel}</span>
            </div>
            <span className="px-2.5 py-0.5 rounded-lg bg-[#FDF6EA] border border-[#ECCFA0] text-[#9A5518] tabular-nums shrink-0">
              {bottomCount}
            </span>
          </div>
        </div>
      )}

      {/* Ringkasan Perbandingan Visual + Kapsyen */}
      {!visual.singleGroup && showPairing && (
        <div className="flex items-center justify-center">
          <span className="text-[11px] font-bold text-[#0F5132] bg-[#F2F8F4] border border-[#D4E6DA] px-3 py-1 rounded-lg tabular-nums">
            {relationText}
          </span>
        </div>
      )}

      {caption && (
        <p className="text-xs font-semibold text-[#0F5132] bg-[#EEF5F0] px-3 py-2 rounded-xl text-center">
          {caption}
        </p>
      )}
    </div>
  );
}

// ============================================================================
// 2. RAJAH RUMAH PULUH & SA (BLOK ASAS 10)
// ============================================================================
function PlaceValueDiagram({ visual }) {
  const { tens = 3, ones = 4, highlight = "none", showTotal = true, caption = "" } = visual;
  const total = tens * 10 + ones;

  return (
    <div className="bg-white border border-[#DCE5DF] rounded-2xl p-4 space-y-3">
      <div className="grid grid-cols-2 gap-3">
        {/* Rumah Puluh */}
        <div
          className={`p-3 rounded-xl border text-center space-y-2 ${
            highlight === "tens"
              ? "bg-[#EBF5FF] border-[#3B82F6] ring-2 ring-[#93C5FD]"
              : "bg-[#F4F8FC] border-[#D3E3F5]"
          }`}
        >
          <div className="text-xs font-bold text-[#1D4ED8]">Rumah PULUH (10)</div>
          <div className="flex flex-wrap justify-center gap-2 min-h-[82px] items-end py-1">
            {tens === 0 ? (
              <span className="text-xs text-[#64748B] italic self-center">Tiada blok (0)</span>
            ) : (
              Array.from({ length: tens }).map((_, i) => (
                <div key={`rod-${i}`} className="flex flex-col gap-[2px]">
                  {Array.from({ length: 10 }).map((__, j) => (
                    <div
                      key={`c-${i}-${j}`}
                      className="w-3.5 h-2 rounded-[2px] bg-[#2563EB] border border-[#1E40AF]/40"
                    />
                  ))}
                </div>
              ))
            )}
          </div>
          <div className="text-sm font-bold text-[#1E3A8A] tabular-nums">
            {tens} Puluh {showTotal ? `= ${tens * 10}` : ""}
          </div>
        </div>

        {/* Rumah Sa */}
        <div
          className={`p-3 rounded-xl border text-center space-y-2 ${
            highlight === "ones"
              ? "bg-[#FEF3C7] border-[#D97706] ring-2 ring-[#FCD34D]"
              : "bg-[#FDF9F0] border-[#EFE0C4]"
          }`}
        >
          <div className="text-xs font-bold text-[#B45309]">Rumah SA (1)</div>
          <div className="flex flex-wrap justify-center gap-1.5 min-h-[82px] content-end py-1 max-w-[110px] mx-auto">
            {ones === 0 ? (
              <span className="text-xs text-[#9A7B4F] italic self-center">Tiada blok (0)</span>
            ) : (
              Array.from({ length: ones }).map((_, i) => (
                <div
                  key={`sa-${i}`}
                  className="w-5 h-5 rounded bg-[#F59E0B] border border-[#B45309]/50"
                />
              ))
            )}
          </div>
          <div className="text-sm font-bold text-[#92400E] tabular-nums">
            {ones} Sa {showTotal ? `= ${ones}` : ""}
          </div>
        </div>
      </div>

      {showTotal && (
        <div className="flex items-center justify-center gap-2 bg-[#EEF5F0] rounded-xl py-2 px-3 text-sm font-bold text-[#0F5132] tabular-nums">
          <span>{tens * 10}</span>
          <span>+</span>
          <span>{ones}</span>
          <span>=</span>
          <span className="text-lg text-[#14261D]">{total}</span>
        </div>
      )}

      {caption && <p className="text-xs font-semibold text-[#4B5F53] text-center">{caption}</p>}
    </div>
  );
}

// ============================================================================
// 3. RAJAH BUKIT NOMBOR (BUNDAR PULUH TERDEKAT)
// ============================================================================
function NumberLineHillDiagram({ visual }) {
  const { start = 20, target = 27, showArrow = true, caption = "" } = visual;
  const end = start + 10;
  const nums = Array.from({ length: 11 }, (_, i) => start + i);
  const targetOffset = Math.max(0, Math.min(10, target - start));
  const roundUp = targetOffset >= 5;

  // Map 0..10 to SVG x=30..370, hill y peaks at 5 (y=42) and sits at y=110 at 0 & 10
  const getPoint = (idx) => {
    const x = 30 + idx * 34;
    const norm = (idx - 5) / 5; // -1..1
    const y = 44 + norm * norm * 62;
    return { x, y };
  };
  const targetPt = getPoint(targetOffset);

  return (
    <div className="bg-white border border-[#DCE5DF] rounded-2xl p-4 space-y-2">
      <svg viewBox="0 0 400 148" className="w-full h-auto max-h-[180px]" role="img" aria-label={`Garis bukit nombor ${start} hingga ${end}`}>
        {/* Hill curve */}
        <path
          d="M 30 106 Q 200 -18 370 106"
          fill="#EEF5F0"
          stroke="#0F5132"
          strokeWidth="3"
        />
        {/* Base ground */}
        <line x1="20" y1="106" x2="380" y2="106" stroke="#CBD5E1" strokeWidth="2" />

        {/* Number nodes along hill */}
        {nums.map((n, idx) => {
          const { x, y } = getPoint(idx);
          const isTarget = n === target;
          const isEnd = idx === 0 || idx === 10;
          return (
            <g key={n}>
              <circle
                cx={x}
                cy={y}
                r={isTarget ? 11 : isEnd ? 9 : 5}
                fill={isTarget ? "#EA580C" : isEnd ? "#0F5132" : "#FFFFFF"}
                stroke={isTarget ? "#9A3412" : "#0F5132"}
                strokeWidth="2"
              />
              <text
                x={x}
                y={isEnd ? y + 25 : isTarget ? y - 16 : y + 19}
                textAnchor="middle"
                fontSize={isTarget || isEnd ? "13" : "10"}
                fontWeight="700"
                fill={isTarget ? "#C2410C" : isEnd ? "#0F5132" : "#475569"}
              >
                {n}
              </text>
            </g>
          );
        })}

        {/* Direction indicator arrow */}
        {showArrow && (
          <g>
            <text
              x={roundUp ? 295 : 105}
              y="26"
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill={roundUp ? "#0F5132" : "#1D4ED8"}
            >
              {roundUp ? `Lebih dekat ke ${end} →` : `← Lebih dekat ke ${start}`}
            </text>
          </g>
        )}

        {/* Small marker dot highlight */}
        <circle cx={targetPt.x} cy={targetPt.y} r="4" fill="#FFFFFF" />
      </svg>

      {caption && (
        <p className="text-xs font-semibold text-[#0F5132] bg-[#EEF5F0] px-3 py-2 rounded-xl text-center">
          {caption}
        </p>
      )}
    </div>
  );
}

// ============================================================================
// 4. RAJAH BINGKAI SEPULUH (TEN-FRAME TAMBAH)
// ============================================================================
function TenFrameAddDiagram({ visual }) {
  const { a = 7, b = 5, showAnswer = true, hideSecond = false, caption = "" } = visual;
  const total = a + b;
  const firstFrameSlots = Array.from({ length: 10 }, (_, idx) => {
    if (idx < a) return "a";
    if (!hideSecond && idx < total) return "b";
    return "empty";
  });
  const secondFrameSlots = Array.from({ length: 10 }, (_, idx) => {
    const pos = 10 + idx;
    if (!hideSecond && pos < total) return "b";
    return "empty";
  });

  const renderFrame = (slots, title) => (
    <div className="space-y-1">
      <div className="text-[11px] font-bold text-[#4B5F53] text-center">{title}</div>
      <div className="grid grid-cols-5 gap-1.5 p-2 bg-[#FAF8F2] border-2 border-[#C8C2B2] rounded-xl">
        {slots.map((kind, i) => (
          <div
            key={i}
            className="w-8 h-8 rounded-lg bg-white border border-[#DED8C8] flex items-center justify-center"
          >
            {kind === "a" && <div className="w-5 h-5 rounded-full bg-[#0F5132]" />}
            {kind === "b" && <div className="w-5 h-5 rounded-full bg-[#EA580C]" />}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="bg-white border border-[#DCE5DF] rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap justify-center gap-4">
        {renderFrame(firstFrameSlots, "Bingkai 10 Pertama")}
        {total > 10 && !hideSecond && renderFrame(secondFrameSlots, "Baki Selepas 10")}
      </div>

      <div className="flex items-center justify-center gap-2 text-sm font-bold tabular-nums">
        <span className="inline-flex items-center gap-1.5 text-[#0F5132]">
          <span className="w-3 h-3 rounded-full bg-[#0F5132]" /> {a}
        </span>
        <span className="text-[#4B5F53]">+</span>
        <span className="inline-flex items-center gap-1.5 text-[#C2410C]">
          <span className="w-3 h-3 rounded-full bg-[#EA580C]" /> {hideSecond ? "?" : b}
        </span>
        <span className="text-[#4B5F53]">=</span>
        <span className="text-base text-[#14261D]">{showAnswer ? total : "?"}</span>
      </div>

      {caption && <p className="text-xs font-semibold text-[#4B5F53] text-center">{caption}</p>}
    </div>
  );
}

// ============================================================================
// 5. RAJAH BENTUK LAZIM TOLAK (PULUH | SA)
// ============================================================================
function VerticalSubtractionDiagram({ visual }) {
  const { top = 48, bottom = 15, showAnswer = false, caption = "" } = visual;
  const topT = Math.floor(top / 10);
  const topO = top % 10;
  const botT = Math.floor(bottom / 10);
  const botO = bottom % 10;
  const diff = top - bottom;
  const diffT = Math.floor(diff / 10);
  const diffO = diff % 10;
  const needsRegroup = topO < botO;

  return (
    <div className="bg-white border border-[#DCE5DF] rounded-2xl p-4 flex flex-col items-center space-y-3">
      <div className="grid grid-cols-3 gap-2 text-center w-full max-w-[230px] tabular-nums">
        <div />
        <div className="text-[11px] font-bold text-[#1D4ED8] bg-[#EBF5FF] py-1 rounded-lg">Puluh</div>
        <div className="text-[11px] font-bold text-[#B45309] bg-[#FEF3C7] py-1 rounded-lg">Sa (Mula!)</div>

        {/* Top number */}
        <div />
        <div className="text-2xl font-bold text-[#14261D] py-1">{topT > 0 ? topT : ""}</div>
        <div className="text-2xl font-bold text-[#14261D] py-1">{topO}</div>

        {/* Minus row */}
        <div className="text-2xl font-bold text-[#DC2626] py-1">−</div>
        <div className="text-2xl font-bold text-[#14261D] py-1">{botT > 0 ? botT : ""}</div>
        <div className="text-2xl font-bold text-[#14261D] py-1">{botO}</div>

        {/* Divider */}
        <div className="col-span-3 border-t-2 border-[#14261D] my-0.5" />

        {/* Answer */}
        <div />
        <div className="text-2xl font-bold text-[#0F5132] bg-[#EEF5F0] rounded-lg py-1">
          {showAnswer ? (diffT > 0 ? diffT : "") : topT > 0 || botT > 0 ? "?" : ""}
        </div>
        <div className="text-2xl font-bold text-[#0F5132] bg-[#EEF5F0] rounded-lg py-1">
          {showAnswer ? diffO : "?"}
        </div>
      </div>

      {needsRegroup && (
        <span className="text-[11px] font-semibold text-[#9A5518] bg-[#FDF6EA] px-3 py-1 rounded-lg">
          Petua: {topO} kecil daripada {botO} — kumpul semula (pinjam 1 Puluh = 10 Sa)
        </span>
      )}
      {caption && <p className="text-xs font-semibold text-[#4B5F53] text-center">{caption}</p>}
    </div>
  );
}

// ============================================================================
// 6. RAJAH PECAHAN (PIZA / KEK / SAMA BESAR)
// ============================================================================
function FractionPieSVG({ numerator = 1, denominator = 2, unequal = false, size = 96, label = "" }) {
  const cx = 50;
  const cy = 50;
  const r = 42;

  const getSlice = (i, total) => {
    const a0 = (i / total) * 2 * Math.PI - Math.PI / 2;
    const a1 = ((i + 1) / total) * 2 * Math.PI - Math.PI / 2;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    return `M ${cx} ${cy} L ${x0} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y1} Z`;
  };

  return (
    <div className="flex flex-col items-center gap-1.5">
      <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
        {unequal ? (
          <>
            <circle cx="50" cy="50" r="42" fill="#FEF3C7" stroke="#92400E" strokeWidth="2.5" />
            {/* Clearly unequal cut */}
            <path d="M 28 14 L 28 86" stroke="#DC2626" strokeWidth="3" strokeDasharray="4 3" />
            <path d="M 28 14 A 42 42 0 0 0 28 86 Z" fill="#F87171" opacity="0.7" />
            <text x="62" y="54" textAnchor="middle" fontSize="11" fontWeight="700" fill="#991B1B">
              Tak sama!
            </text>
          </>
        ) : (
          Array.from({ length: denominator }).map((_, i) => (
            <path
              key={i}
              d={getSlice(i, denominator)}
              fill={i < numerator ? "#10B981" : "#FEF3C7"}
              stroke="#14532D"
              strokeWidth="2.2"
            />
          ))
        )}
      </svg>
      {label && <span className="text-xs font-bold text-[#14261D] text-center">{label}</span>}
    </div>
  );
}

function FractionVisualDiagram({ visual }) {
  const { items = [], caption = "" } = visual;
  return (
    <div className="bg-white border border-[#DCE5DF] rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-center gap-5">
        {items.map((it, idx) => (
          <FractionPieSVG
            key={idx}
            numerator={it.numerator}
            denominator={it.denominator}
            unequal={it.unequal}
            label={it.label}
            size={items.length === 1 ? 120 : 92}
          />
        ))}
      </div>
      {caption && (
        <p className="text-xs font-semibold text-[#0F5132] bg-[#EEF5F0] px-3 py-2 rounded-xl text-center">
          {caption}
        </p>
      )}
    </div>
  );
}

// ============================================================================
// 7. RAJAH WANG MALAYSIA (DUIT SYILING & WANG KERTAS HINGGA RM10)
// ============================================================================
function MoneyVisualDiagram({ visual }) {
  const { items = [], caption = "" } = visual;

  const renderMoneyItem = (code, idx) => {
    const coinMap = {
      "5sen": { label: "5 sen", bg: "#E2E8F0", border: "#64748B", text: "#1E293B", size: 46 },
      "10sen": { label: "10 sen", bg: "#CBD5E1", border: "#475569", text: "#0F172A", size: 52 },
      "20sen": { label: "20 sen", bg: "#FDE047", border: "#A16207", text: "#713F12", size: 56 },
      "50sen": { label: "50 sen", bg: "#FACC15", border: "#854D0E", text: "#713F12", size: 62 }
    };
    const noteMap = {
      RM1: { label: "RM1", sub: "Biru · Wau", bg: "#DBEAFE", border: "#2563EB", text: "#1E3A8A" },
      RM5: { label: "RM5", sub: "Hijau · Enggang", bg: "#DCFCE7", border: "#16A34A", text: "#14532D" },
      RM10: { label: "RM10", sub: "Merah · Rafflesia", bg: "#FEE2E2", border: "#DC2626", text: "#7F1D1D" }
    };

    if (coinMap[code]) {
      const c = coinMap[code];
      return (
        <div
          key={idx}
          style={{
            width: c.size,
            height: c.size,
            backgroundColor: c.bg,
            borderColor: c.border,
            color: c.text
          }}
          className="rounded-full border-2 flex items-center justify-center font-bold text-xs shadow-sm tabular-nums shrink-0"
        >
          {c.label}
        </div>
      );
    }

    if (noteMap[code]) {
      const n = noteMap[code];
      return (
        <div
          key={idx}
          style={{
            backgroundColor: n.bg,
            borderColor: n.border,
            color: n.text
          }}
          className="px-4 py-2.5 rounded-xl border-2 min-w-[104px] text-center shadow-sm"
        >
          <div className="text-base font-extrabold tabular-nums">{n.label}</div>
          <div className="text-[10px] font-semibold opacity-80">{n.sub}</div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white border border-[#DCE5DF] rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-center gap-3">
        {items.map((code, idx) => renderMoneyItem(code, idx))}
      </div>
      {caption && (
        <p className="text-xs font-semibold text-[#0F5132] bg-[#EEF5F0] px-3 py-2 rounded-xl text-center">
          {caption}
        </p>
      )}
    </div>
  );
}

// ============================================================================
// 8. RAJAH MUKA JAM ANALOG BESAR (TAHUN 1: TEPAT, SUKU, SETENGAH, TIGA SUKU)
// ============================================================================
function AnalogClockSVG({ hour = 3, minute = 0, label = "", size = 128 }) {
  const hourAngle = ((hour % 12) + minute / 60) * 30 - 90;
  const minAngle = minute * 6 - 90;
  const hx = 60 + 24 * Math.cos((hourAngle * Math.PI) / 180);
  const hy = 60 + 24 * Math.sin((hourAngle * Math.PI) / 180);
  const mx = 60 + 36 * Math.cos((minAngle * Math.PI) / 180);
  const my = 60 + 36 * Math.sin((minAngle * Math.PI) / 180);

  return (
    <div className="flex flex-col items-center gap-1.5">
      <svg width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r="54" fill="#FFFDF5" stroke="#0F5132" strokeWidth="4" />
        {/* Shaded sector for quarter / half / three-quarters */}
        {minute === 15 && <path d="M 60 60 L 60 12 A 48 48 0 0 1 108 60 Z" fill="#DCFCE7" />}
        {minute === 30 && <path d="M 60 60 L 60 12 A 48 48 0 0 1 60 108 Z" fill="#DCFCE7" />}
        {minute === 45 && <path d="M 60 60 L 60 12 A 48 48 0 1 1 12 60 Z" fill="#DCFCE7" />}

        {/* Clock numbers 1..12 */}
        {Array.from({ length: 12 }, (_, i) => {
          const n = i + 1;
          const ang = (n * 30 - 90) * (Math.PI / 180);
          const nx = 60 + 42 * Math.cos(ang);
          const ny = 60 + 42 * Math.sin(ang) + 4;
          return (
            <text
              key={n}
              x={nx}
              y={ny}
              textAnchor="middle"
              fontSize="11"
              fontWeight="700"
              fill={n % 3 === 0 ? "#0F5132" : "#475569"}
            >
              {n}
            </text>
          );
        })}

        {/* Minute hand (long, emerald) */}
        <line x1="60" y1="60" x2={mx} y2={my} stroke="#0F5132" strokeWidth="3.5" strokeLinecap="round" />
        {/* Hour hand (short, red/orange) */}
        <line x1="60" y1="60" x2={hx} y2={hy} stroke="#DC2626" strokeWidth="5" strokeLinecap="round" />
        <circle cx="60" cy="60" r="4" fill="#14261D" />
      </svg>
      {label && <span className="text-xs font-bold text-[#14261D]">{label}</span>}
    </div>
  );
}

function AnalogClockDiagram({ visual }) {
  const clocks = visual.clocks || [{ hour: visual.hour ?? 4, minute: visual.minute ?? 0, label: visual.label || "" }];
  return (
    <div className="bg-white border border-[#DCE5DF] rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-center gap-5">
        {clocks.map((c, idx) => (
          <AnalogClockSVG
            key={idx}
            hour={c.hour}
            minute={c.minute}
            label={c.label}
            size={clocks.length === 1 ? 140 : 108}
          />
        ))}
      </div>
      <div className="flex items-center justify-center gap-4 text-[11px] font-semibold">
        <span className="inline-flex items-center gap-1.5 text-[#DC2626]">
          <span className="w-3 h-1.5 rounded bg-[#DC2626]" /> Jarum Pendek = Jam
        </span>
        <span className="inline-flex items-center gap-1.5 text-[#0F5132]">
          <span className="w-4 h-1 rounded bg-[#0F5132]" /> Jarum Panjang = Minit
        </span>
      </div>
      {visual.caption && (
        <p className="text-xs font-semibold text-[#4B5F53] text-center">{visual.caption}</p>
      )}
    </div>
  );
}

// ============================================================================
// 9. RAJAH SUKATAN BUKAN PIAWAI (PANJANG, NERACA JISIM, CAWAN ISI PADU)
// ============================================================================
function MeasureVisualDiagram({ visual }) {
  const { mode = "length_clips", caption = "" } = visual;

  if (mode === "balance_scale") {
    const leftLabel = visual.leftLabel || "Tembikai";
    const rightLabel = visual.rightLabel || "Epal";
    return (
      <div className="bg-white border border-[#DCE5DF] rounded-2xl p-4 space-y-2">
        <svg viewBox="0 0 360 155" className="w-full h-auto max-h-[165px]" aria-hidden="true">
          {/* Stand */}
          <polygon points="155,142 205,142 186,70 174,70" fill="#64748B" />
          {/* Tilted beam (left lower = heavier) */}
          <g transform="rotate(-11 180 72)">
            <line x1="65" y1="72" x2="295" y2="72" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" />
            {/* Left pan */}
            <rect x="35" y="76" width="80" height="10" rx="5" fill="#0F5132" />
            <circle cx="75" cy="54" r="21" fill="#16A34A" stroke="#14532D" strokeWidth="2" />
            <text x="75" y="102" textAnchor="middle" fontSize="12" fontWeight="700" fill="#14261D">
              {leftLabel}
            </text>
            {/* Right pan */}
            <rect x="245" y="76" width="80" height="10" rx="5" fill="#D97706" />
            <circle cx="285" cy="63" r="12" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
            <text x="285" y="102" textAnchor="middle" fontSize="12" fontWeight="700" fill="#14261D">
              {rightLabel}
            </text>
          </g>
          <circle cx="180" cy="72" r="6" fill="#F59E0B" />
        </svg>
        {caption && <p className="text-xs font-semibold text-[#0F5132] text-center">{caption}</p>}
      </div>
    );
  }

  if (mode === "volume_cups") {
    const bottles = Number.isFinite(Number(visual.bottles)) ? Number(visual.bottles) : 1;
    const cups = Number.isFinite(Number(visual.cups)) ? Number(visual.cups) : 5;
    return (
      <div className="bg-white border border-[#DCE5DF] rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-center gap-4">
          <div className="flex items-center gap-2">
            {Array.from({ length: bottles }).map((_, i) => (
              <svg key={i} width="46" height="68" viewBox="0 0 46 68" aria-hidden="true">
                <rect x="16" y="4" width="14" height="10" rx="2" fill="#0284C7" />
                <rect x="8" y="14" width="30" height="48" rx="7" fill="#BAE6FD" stroke="#0369A1" strokeWidth="2.2" />
                <rect x="10" y="26" width="26" height="34" rx="4" fill="#38BDF8" />
              </svg>
            ))}
          </div>
          <span className="text-xl font-bold text-[#0F5132]">=</span>
          <div className="flex flex-wrap items-end gap-1.5 max-w-[240px]">
            {cups === 0 ? (
              <span className="text-xs font-semibold text-[#64748B] italic">0 cawan (Kosong)</span>
            ) : (
              Array.from({ length: cups }).map((_, i) => (
                <svg key={i} width="32" height="40" viewBox="0 0 32 40" aria-hidden="true">
                  <polygon points="4,8 28,8 24,36 8,36" fill="#E0F2FE" stroke="#0369A1" strokeWidth="2" />
                  <polygon points="6,16 26,16 24,35 8,35" fill="#38BDF8" />
                </svg>
              ))
            )}
          </div>
        </div>
        {caption && (
          <p className="text-xs font-semibold text-[#0F5132] bg-[#EEF5F0] px-3 py-2 rounded-xl text-center">
            {caption}
          </p>
        )}
      </div>
    );
  }

  // Default: length_clips
  const clipsTop = Number.isFinite(Number(visual.clipsTop)) ? Number(visual.clipsTop) : 5;
  const labelTop = visual.labelTop || "Pensel";
  const clipsBottom = Number.isFinite(Number(visual.clipsBottom)) ? Number(visual.clipsBottom) : 0;
  const labelBottom = visual.labelBottom || "Pemadam";

  return (
    <div className="bg-white border border-[#DCE5DF] rounded-2xl p-4 space-y-3">
      <div className="space-y-1.5">
        <div className="text-xs font-bold text-[#14261D]">
          {labelTop} ({clipsTop} klip kertas)
        </div>
        <div
          className="h-5 rounded-r-full bg-[#F59E0B] border border-[#B45309]"
          style={{ width: `${Math.min(100, clipsTop * 11)}%` }}
        />
        <div className="flex gap-1">
          {Array.from({ length: clipsTop }).map((_, i) => (
            <div
              key={i}
              className="h-4 flex-1 max-w-[38px] rounded-full border-2 border-[#64748B] bg-[#F1F5F9] text-[9px] font-bold text-[#334155] flex items-center justify-center"
            >
              {i + 1}
            </div>
          ))}
        </div>
      </div>

      {clipsBottom > 0 && (
        <div className="space-y-1.5 pt-2 border-t border-[#EFECE2]">
          <div className="text-xs font-bold text-[#14261D]">
            {labelBottom} ({clipsBottom} klip kertas)
          </div>
          <div
            className="h-5 rounded-md bg-[#EC4899] border border-[#9D174D]"
            style={{ width: `${Math.min(100, clipsBottom * 11)}%` }}
          />
          <div className="flex gap-1">
            {Array.from({ length: clipsBottom }).map((_, i) => (
              <div
                key={i}
                className="h-4 flex-1 max-w-[38px] rounded-full border-2 border-[#64748B] bg-[#F1F5F9] text-[9px] font-bold text-[#334155] flex items-center justify-center"
              >
                {i + 1}
              </div>
            ))}
          </div>
        </div>
      )}

      {caption && <p className="text-xs font-semibold text-[#0F5132] text-center">{caption}</p>}
    </div>
  );
}

// ============================================================================
// 10. RAJAH BENTUK 3D & 2D (TAHUN 1)
// ============================================================================
function ShapeTileSVG({ shape, label }) {
  const renderShape = () => {
    switch (shape) {
      case "kubus":
        return (
          <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
            <polygon points="14,22 32,12 50,22 32,32" fill="#86EFAC" stroke="#14532D" strokeWidth="2" />
            <polygon points="14,22 32,32 32,52 14,42" fill="#22C55E" stroke="#14532D" strokeWidth="2" />
            <polygon points="50,22 32,32 32,52 50,42" fill="#15803D" stroke="#14532D" strokeWidth="2" />
          </svg>
        );
      case "kuboid":
        return (
          <svg width="74" height="64" viewBox="0 0 74 64" aria-hidden="true">
            <polygon points="8,24 24,14 66,14 50,24" fill="#93C5FD" stroke="#1E3A8A" strokeWidth="2" />
            <polygon points="8,24 50,24 50,48 8,48" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="2" />
            <polygon points="50,24 66,14 66,38 50,48" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="2" />
          </svg>
        );
      case "silinder":
        return (
          <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
            <rect x="16" y="18" width="32" height="30" fill="#FBBF24" stroke="#92400E" strokeWidth="2" />
            <ellipse cx="32" cy="48" rx="16" ry="6" fill="#D97706" stroke="#92400E" strokeWidth="2" />
            <ellipse cx="32" cy="18" rx="16" ry="6" fill="#FDE68A" stroke="#92400E" strokeWidth="2" />
          </svg>
        );
      case "kon":
        return (
          <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
            <ellipse cx="32" cy="48" rx="18" ry="6" fill="#EA580C" stroke="#7C2D12" strokeWidth="2" />
            <polygon points="32,10 14,48 50,48" fill="#FB923C" stroke="#7C2D12" strokeWidth="2" />
          </svg>
        );
      case "piramid":
        return (
          <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
            <polygon points="32,10 12,44 36,52" fill="#60A5FA" stroke="#1E3A8A" strokeWidth="2" />
            <polygon points="32,10 36,52 54,42" fill="#2563EB" stroke="#1E3A8A" strokeWidth="2" />
          </svg>
        );
      case "sfera":
        return (
          <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
            <circle cx="32" cy="32" r="22" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
            <ellipse cx="24" cy="23" rx="6" ry="4" fill="#FCA5A5" opacity="0.7" />
          </svg>
        );
      case "segi_empat_sama":
        return (
          <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
            <rect x="14" y="14" width="36" height="36" fill="#34D399" stroke="#065F46" strokeWidth="2.5" />
          </svg>
        );
      case "segi_empat_tepat":
        return (
          <svg width="74" height="64" viewBox="0 0 74 64" aria-hidden="true">
            <rect x="8" y="18" width="58" height="28" fill="#60A5FA" stroke="#1E40AF" strokeWidth="2.5" />
          </svg>
        );
      case "segi_tiga":
        return (
          <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
            <polygon points="32,12 10,50 54,50" fill="#FBBF24" stroke="#92400E" strokeWidth="2.5" />
          </svg>
        );
      case "bulatan":
        return (
          <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
            <circle cx="32" cy="32" r="21" fill="#F472B6" stroke="#9D174D" strokeWidth="2.5" />
          </svg>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col items-center p-2.5 bg-[#FAF8F2] border border-[#E6E1D3] rounded-xl min-w-[92px]">
      {renderShape()}
      {label && <span className="text-[11px] font-bold text-[#14261D] mt-1 text-center">{label}</span>}
    </div>
  );
}

function ShapesVisualDiagram({ visual }) {
  const { shapes = [], caption = "" } = visual;
  return (
    <div className="bg-white border border-[#DCE5DF] rounded-2xl p-4 space-y-3">
      <div className="flex flex-wrap justify-center gap-2.5">
        {shapes.map((s, idx) => (
          <ShapeTileSVG key={idx} shape={s.shape} label={s.label} />
        ))}
      </div>
      {caption && <p className="text-xs font-semibold text-[#0F5132] text-center">{caption}</p>}
    </div>
  );
}

// ============================================================================
// 11. RAJAH PIKTOGRAF & GUNDAL (TOPIK 8: DATA)
// ============================================================================
function TallyBundle({ count = 5 }) {
  const bundles = Math.floor(count / 5);
  const rem = count % 5;
  return (
    <div className="inline-flex items-center gap-2">
      {Array.from({ length: bundles }).map((_, b) => (
        <svg key={`b-${b}`} width="30" height="24" viewBox="0 0 30 24" aria-hidden="true">
          <line x1="4" y1="3" x2="4" y2="21" stroke="#0F5132" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="10" y1="3" x2="10" y2="21" stroke="#0F5132" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="16" y1="3" x2="16" y2="21" stroke="#0F5132" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="22" y1="3" x2="22" y2="21" stroke="#0F5132" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="2" y1="18" x2="26" y2="6" stroke="#DC2626" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      ))}
      {rem > 0 && (
        <svg width={rem * 6 + 4} height="24" viewBox={`0 0 ${rem * 6 + 4} 24`} aria-hidden="true">
          {Array.from({ length: rem }).map((_, r) => (
            <line
              key={`r-${r}`}
              x1={4 + r * 6}
              y1="3"
              x2={4 + r * 6}
              y2="21"
              stroke="#0F5132"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          ))}
        </svg>
      )}
    </div>
  );
}

function PictographDiagram({ visual }) {
  const { title = "Piktograf", rows = [], showTally = false, legend = "1 gambar mewakili 1 murid" } = visual;
  return (
    <div className="bg-white border border-[#DCE5DF] rounded-2xl overflow-hidden">
      <div className="px-4 py-2.5 bg-[#EEF5F0] border-b border-[#D4E6DA] text-xs font-bold text-[#0F5132] text-center">
        {title}
      </div>
      <div className="divide-y divide-[#EFECE2]">
        {rows.map((row, idx) => (
          <div key={idx} className="px-4 py-2.5 flex items-center gap-3">
            <span className="w-20 text-xs font-bold text-[#14261D] shrink-0">{row.label}</span>
            <div className="flex-1 flex flex-wrap items-center gap-1">
              {row.count === 0 ? (
                <span className="text-xs italic text-[#64748B]">Tiada (0)</span>
              ) : showTally ? (
                <TallyBundle count={row.count} />
              ) : (
                Array.from({ length: row.count }).map((_, i) => (
                  <MiniObjectIcon key={i} kind={row.icon || "apple"} size={28} />
                ))
              )}
            </div>
            <span className="text-xs font-bold text-[#4B5F53] tabular-nums w-7 text-right">
              {row.hideCount ? "" : row.count}
            </span>
          </div>
        ))}
      </div>
      {legend && (
        <div className="px-4 py-2 bg-[#FAF8F2] border-t border-[#EFECE2] text-[11px] font-semibold text-[#5C6F64] text-center">
          Petunjuk: {legend}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// KOMPONEN UTAMA PENYAMPAI GAMBARAJAH
// ============================================================================
export default function MathVisualDiagram({ visual, contextText = "" }) {
  if (!visual || !visual.type) return null;

  switch (visual.type) {
    case "compare_groups":
      return <CompareGroupsDiagram visual={visual} contextText={contextText} />;
    case "place_value_blocks":
      return <PlaceValueDiagram visual={visual} />;
    case "number_line_hill":
      return <NumberLineHillDiagram visual={visual} />;
    case "pattern_steps": {
      const values = visual.values;
      if (!Array.isArray(values) || values.length < 2 || values.length > 5 || !values.every(Number.isInteger)) return null;
      const step = values[1] - values[0];
      if (!step || values.some((n,i) => i > 0 && n - values[i - 1] !== step)) return null;
      return <figure className="space-y-2 rounded-xl bg-amber-50 p-3">
        <ol aria-label={visual.caption || "Langkah pola nombor"} className="flex flex-wrap items-center gap-1.5">
          {values.map((n,i) => <li className="inline-flex items-center gap-1.5" key={n}>
            {i > 0 && <span className="text-center text-sm font-bold text-emerald-950">{step > 0 ? "+" : "−"}{Math.abs(step)} <span aria-hidden="true">→</span></span>}
            <span className="rounded-lg border border-amber-700 bg-white px-2 py-1 font-extrabold text-amber-950">{n}</span>
          </li>)}
        </ol>
        {visual.caption && <figcaption className="text-sm font-semibold text-amber-950">{visual.caption}</figcaption>}
      </figure>;
    }
    case "ten_frame_add":
      return <TenFrameAddDiagram visual={visual} />;
    case "vertical_subtraction":
      return <VerticalSubtractionDiagram visual={visual} />;
    case "fraction_visual":
      return <FractionVisualDiagram visual={visual} />;
    case "money_visual":
      return <MoneyVisualDiagram visual={visual} />;
    case "analog_clock":
      return <AnalogClockDiagram visual={visual} />;
    case "measure_visual":
      return <MeasureVisualDiagram visual={visual} />;
    case "shapes_visual":
      return <ShapesVisualDiagram visual={visual} />;
    case "pictograph_visual":
      return <PictographDiagram visual={visual} />;
    default:
      return null;
  }
}
