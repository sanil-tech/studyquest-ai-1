// src/components/lesson/FlashcardVisual.jsx
// Visualisasi SVG Mesra Kanak-kanak untuk Kad Imbas Interaktif (KeyTakeawayBlock)
// & Fasa Abstrak CPA. Menukar simbol, istilah, dan maksud kad menjadi ilustrasi vektor ceria
// yang tepat secara matematik.

import React from "react";

function stripMascotNoise(str = "") {
  return String(str || "")
    .replace(/suku\s+penyu/gi, "")
    .replace(/ejen\s+suku/gi, "")
    .trim();
}

function detectMiniObjectKind(text = "") {
  const t = text.toLowerCase();
  if (/guli\s*kuning/i.test(t)) return "marble_yellow";
  if (/guli\s*biru/i.test(t)) return "marble_blue";
  if (/guli/i.test(t)) return "marble_red";
  if (/epal|apple/i.test(t)) return "apple";
  if (/rambutan/i.test(t)) return "rambutan";
  if (/bola/i.test(t)) return "ball";
  if (/pensel/i.test(t)) return "pencil";
  if (/karipap|kuih|biskut/i.test(t)) return "karipap";
  if (/ikan/i.test(t)) return "fish";
  return "star";
}

function TinyPlayfulIcon({ kind = "marble_red", x = 0, y = 0, r = 9 }) {
  switch (kind) {
    case "marble_red":
      return (
        <g transform={`translate(${x}, ${y})`}>
          <circle cx="0" cy="0" r={r} fill="#EF4444" stroke="#991B1B" strokeWidth="1.6" />
          <circle cx={-r * 0.32} cy={-r * 0.32} r={r * 0.32} fill="#FCA5A5" opacity="0.85" />
        </g>
      );
    case "marble_yellow":
      return (
        <g transform={`translate(${x}, ${y})`}>
          <circle cx="0" cy="0" r={r} fill="#FACC15" stroke="#A16207" strokeWidth="1.6" />
          <circle cx={-r * 0.32} cy={-r * 0.32} r={r * 0.32} fill="#FEF08A" opacity="0.85" />
        </g>
      );
    case "marble_blue":
      return (
        <g transform={`translate(${x}, ${y})`}>
          <circle cx="0" cy="0" r={r} fill="#3B82F6" stroke="#1D4ED8" strokeWidth="1.6" />
          <circle cx={-r * 0.32} cy={-r * 0.32} r={r * 0.32} fill="#93C5FD" opacity="0.85" />
        </g>
      );
    case "apple":
      return (
        <g transform={`translate(${x}, ${y})`}>
          <circle cx="0" cy="1" r={r} fill="#E53E3E" stroke="#9B2C2C" strokeWidth="1.5" />
          <line x1="0" y1={-r + 2} x2="0" y2={-r - 3} stroke="#78350F" strokeWidth="1.8" strokeLinecap="round" />
          <ellipse cx="4" cy={-r} rx="3.5" ry="2" fill="#22C55E" />
        </g>
      );
    case "rambutan":
      return (
        <g transform={`translate(${x}, ${y})`}>
          <circle cx="0" cy="0" r={r - 1} fill="#E04332" stroke="#9E251A" strokeWidth="1.5" />
          <circle cx={-r * 0.28} cy={-r * 0.25} r={r * 0.25} fill="#FCA5A5" opacity="0.7" />
          <ellipse cx="4" cy={-r + 1} rx="3.5" ry="2" fill="#16A34A" />
        </g>
      );
    case "ball":
      return (
        <g transform={`translate(${x}, ${y})`}>
          <circle cx="0" cy="0" r={r} fill="#F59E0B" stroke="#B45309" strokeWidth="1.6" />
          <path d={`M ${-r * 0.7} ${-r * 0.3} Q 0 ${r * 0.3} ${r * 0.7} ${-r * 0.3}`} fill="none" stroke="#FEF3C7" strokeWidth="1.6" />
        </g>
      );
    case "pencil":
      return (
        <g transform={`translate(${x}, ${y})`}>
          <rect x="-3" y={-r} width="6" height={r * 1.7} rx="1" fill="#F59E0B" stroke="#92400E" strokeWidth="1.2" />
          <polygon points={`-3,${-r} 3,${-r} 0,${-r - 4}`} fill="#FDE68A" stroke="#92400E" strokeWidth="1" />
        </g>
      );
    default:
      return (
        <g transform={`translate(${x}, ${y})`}>
          <circle cx="0" cy="0" r={r} fill="#10B981" stroke="#065F46" strokeWidth="1.6" />
          <circle cx={-r * 0.3} cy={-r * 0.3} r={r * 0.28} fill="#A7F3D0" opacity="0.8" />
        </g>
      );
  }
}

export function describeFlashcardVisualKind({ symbol = "", term = "", definition = "" }) {
  const cleanText = stripMascotNoise(`${symbol} ${term} ${definition}`);
  const t = cleanText.toLowerCase();

  if (/\b\d{1,2}:\d{2}\b/.test(cleanText) || /\b(jarum pendek|jarum panjang|muka jam|tepat|suku jam|setengah jam|pukul)\b/i.test(t)) {
    return "Ilustrasi Muka Jam Analog";
  }
  if (/\b(\d+\s*hari|\d+\s*bulan|seminggu|setahun)\b/i.test(t)) {
    return "Ilustrasi Kalendar Waktu";
  }
  if (/\bRM\s*\d+|\b\d+\s*sen\b|\b(wang kertas|duit syiling|ringgit|wau|enggang|rafflesia)\b/i.test(t)) {
    return "Ilustrasi Wang Malaysia";
  }
  if (/\b[1-4]\s*\/\s*[2-4]\b/.test(cleanText) || /\b(pecahan|setengah|separuh|suku|tiga suku|sama besar)\b/i.test(t)) {
    return "Ilustrasi Piza Pecahan Sama Besar";
  }
  if (/\d+\s*(?:→|->)\s*\d+/.test(cleanText) || /\b(bundar|bukit nombor|puluh terdekat)\b/i.test(t)) {
    return "Ilustrasi Bukit Nombor Bundar";
  }
  if (/\b(kubus|kuboid|silinder|kon|piramid|sfera|segi\s*tiga|segi\s*empat|bulatan|3d|2d|bongkah)\b/i.test(t)) {
    return "Ilustrasi Bongkah & Bentuk Geometri";
  }
  if (/\|\|\|\|/.test(cleanText) || /\b(gundal|piktograf|carta|petunjuk)\b/i.test(t)) {
    return "Ilustrasi Gundal & Piktograf";
  }
  if (/\b(panjang|pendek|klip|jengkal|jisim|berat|ringan|neraca|isi padu|cawan|gelas|botol)\b/i.test(t)) {
    return "Ilustrasi Sukatan & Timbangan";
  }
  if (/\d+\s*P\s*\+\s*\d+\s*S/i.test(cleanText) || /\b(rumah puluh|rumah sa|nilai tempat|nilai digit|puluh|sa)\b/i.test(t) || /^(10|1)$/.test(String(symbol).trim())) {
    return "Ilustrasi Blok Puluh & Sa";
  }
  const hasArithmeticOp = /\d+\s*[+−-]\s*\d+/.test(cleanText);
  const isComparisonCue =
    /(\d+\s*[<>]\s*\d+)/.test(cleanText) ||
    (!hasArithmeticOp && /(\d+\s*[＝=]\s*\d+)/.test(cleanText)) ||
    /\b(lebih banyak|lebih sedikit|sama banyak|lebih atau kurang|simbol lebih|membanding\w*|banding\w*)\b/i.test(t);
  if (isComparisonCue) {
    return "Ilustrasi Perbandingan & Simbol (<, >)";
  }
  if (
    (/(\d+\s*\+\s*\d+)/.test(cleanText) ||
      /\b(rakan 10|tambah|hasil tambah|jumlah semua|jumlahnya)\b/i.test(t) ||
      String(symbol).trim() === "+") &&
    !/\b(membanding\w*|banding\w*|lebih atau kurang)\b/i.test(t)
  ) {
    return "Ilustrasi Bingkai 10 Tambah";
  }
  if (/(\d+\s*[−-]\s*\d+)|1P\s*→\s*10S|\b(tolak|baki|pinjam|kumpul semula)\b/i.test(t) || String(symbol).trim() === "−") {
    return "Ilustrasi Tolak & Kumpul Semula";
  }
  if (/(?:^|\s)0(?:\s|$)|\bsifar\b|\bkosong\b|\btiada\b/i.test(t)) {
    return "Ilustrasi Bakul Kosong (Sifar = 0)";
  }
  if (/\b(angka|bilangan objek|1 hingga 10)\b/i.test(t)) {
    return "Ilustrasi Angka & Bilangan Objek (1–10)";
  }
  return "Ilustrasi Konsep Mesra Kanak-kanak";
}

export default function FlashcardVisual({
  symbol = "",
  term = "",
  definition = "",
  accent = "emerald",
  compact = false
}) {
  const cleanText = stripMascotNoise(`${symbol} ${term} ${definition}`);
  const t = cleanText.toLowerCase();
  const objKind = detectMiniObjectKind(cleanText);
  const height = compact ? 58 : 78;

  // 1. Muka Jam Analog
  const timeMatch = cleanText.match(/\b(\d{1,2}):(\d{2})\b/);
  if (timeMatch || /\b(jarum pendek|jarum panjang|muka jam|pukul)\b/i.test(t)) {
    const hour = timeMatch ? Number(timeMatch[1]) : 3;
    const minute = timeMatch ? Number(timeMatch[2]) : /setengah/i.test(t) ? 30 : /suku/i.test(t) ? 15 : 0;
    const hAng = ((hour % 12) + minute / 60) * 30 - 90;
    const mAng = minute * 6 - 90;
    const hx = 48 + 13 * Math.cos((hAng * Math.PI) / 180);
    const hy = 40 + 13 * Math.sin((hAng * Math.PI) / 180);
    const mx = 48 + 20 * Math.cos((mAng * Math.PI) / 180);
    const my = 40 + 20 * Math.sin((mAng * Math.PI) / 180);

    return (
      <svg viewBox="0 0 180 80" style={{ height }} className="w-full" aria-hidden="true">
        <rect x="4" y="4" width="172" height="72" rx="14" fill="#FFFFFF" fillOpacity="0.85" stroke="#B7DDD6" />
        <circle cx="48" cy="40" r="27" fill="#FFFDF5" stroke="#0F5132" strokeWidth="2.8" />
        {minute === 15 && <path d="M 48 40 L 48 16 A 24 24 0 0 1 72 40 Z" fill="#BBF7D0" />}
        {minute === 30 && <path d="M 48 40 L 48 16 A 24 24 0 0 1 48 64 Z" fill="#BBF7D0" />}
        {minute === 45 && <path d="M 48 40 L 48 16 A 24 24 0 1 1 24 40 Z" fill="#BBF7D0" />}
        <circle cx="48" cy="17" r="1.5" fill="#0F5132" />
        <circle cx="71" cy="40" r="1.5" fill="#0F5132" />
        <circle cx="48" cy="63" r="1.5" fill="#0F5132" />
        <circle cx="25" cy="40" r="1.5" fill="#0F5132" />
        <line x1="48" y1="40" x2={mx} y2={my} stroke="#0F5132" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="48" y1="40" x2={hx} y2={hy} stroke="#DC2626" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="48" cy="40" r="2.8" fill="#14261D" />
        <text x="124" y="34" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0F5132">
          {`${hour}:${String(minute).padStart(2, "0")}`}
        </text>
        <text x="124" y="51" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#4B5F53">
          {minute === 0 ? "Tepat" : minute === 15 ? "Suku" : minute === 30 ? "Setengah" : "Tiga Suku"}
        </text>
      </svg>
    );
  }

  // 2. Kalendar Hari & Bulan
  if (/\b(\d+\s*hari|\d+\s*bulan|seminggu|setahun)\b/i.test(t)) {
    const numMatch = cleanText.match(/\b(\d+)\b/);
    const val = numMatch ? numMatch[1] : "7";
    const unit = /bulan|tahun/i.test(t) ? "BULAN" : "HARI";
    return (
      <svg viewBox="0 0 180 80" style={{ height }} className="w-full" aria-hidden="true">
        <rect x="4" y="4" width="172" height="72" rx="14" fill="#FFFFFF" fillOpacity="0.85" stroke="#B7DDD6" />
        <rect x="52" y="12" width="76" height="56" rx="10" fill="#FFFDF7" stroke="#0F5132" strokeWidth="2.2" />
        <rect x="52" y="12" width="76" height="17" rx="8" fill="#0F5132" />
        <circle cx="68" cy="12" r="3.5" fill="#E5A235" />
        <circle cx="112" cy="12" r="3.5" fill="#E5A235" />
        <text x="90" y="24" textAnchor="middle" fontSize="9" fontWeight="800" fill="#FFFFFF">
          {unit}
        </text>
        <text x="90" y="55" textAnchor="middle" fontSize="22" fontWeight="900" fill="#0F5132">
          {val}
        </text>
      </svg>
    );
  }

  // 3. Wang Malaysia
  if (/\bRM\s*\d+|\b\d+\s*sen\b|\b(wang kertas|duit syiling|ringgit|wau|enggang|rafflesia)\b/i.test(t)) {
    const rmMatch = cleanText.match(/RM\s*(\d+)/i);
    const senMatch = cleanText.match(/(\d+)\s*sen/i);
    const rmVal = rmMatch ? Number(rmMatch[1]) : senMatch ? 0 : 1;
    const noteBg = rmVal >= 10 ? "#FEE2E2" : rmVal >= 5 ? "#DCFCE7" : "#DBEAFE";
    const noteBorder = rmVal >= 10 ? "#DC2626" : rmVal >= 5 ? "#16A34A" : "#2563EB";
    const noteText = rmVal >= 10 ? "#7F1D1D" : rmVal >= 5 ? "#14532D" : "#1E3A8A";
    const noteLabel = rmVal >= 10 ? "RM10" : rmVal >= 5 ? "RM5" : "RM1";

    return (
      <svg viewBox="0 0 180 80" style={{ height }} className="w-full" aria-hidden="true">
        <rect x="4" y="4" width="172" height="72" rx="14" fill="#FFFFFF" fillOpacity="0.85" stroke="#E5D5B5" />
        {rmVal > 0 ? (
          <>
            <rect x="26" y="18" width="90" height="44" rx="8" fill={noteBg} stroke={noteBorder} strokeWidth="2.2" />
            <circle cx="92" cy="40" r="12" fill="#FFFFFF" fillOpacity="0.55" />
            <text x="56" y="45" textAnchor="middle" fontSize="16" fontWeight="900" fill={noteText}>
              {noteLabel}
            </text>
            <circle cx="140" cy="42" r="16" fill="#FACC15" stroke="#A16207" strokeWidth="2" />
            <text x="140" y="46" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#713F12">
              {senMatch ? `${senMatch[1]}s` : "50s"}
            </text>
          </>
        ) : (
          <>
            <circle cx="62" cy="40" r="18" fill="#E2E8F0" stroke="#64748B" strokeWidth="2" />
            <text x="62" y="44" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1E293B">
              10s
            </text>
            <circle cx="114" cy="40" r="21" fill="#FACC15" stroke="#A16207" strokeWidth="2" />
            <text x="114" y="44" textAnchor="middle" fontSize="11" fontWeight="800" fill="#713F12">
              {senMatch ? `${senMatch[1]} sen` : "50 sen"}
            </text>
          </>
        )}
      </svg>
    );
  }

  // 4. Pecahan (Piza Sama Besar)
  const fracMatch = cleanText.match(/\b([1-4])\s*\/\s*([2-4])\b/);
  if (fracMatch || /\b(pecahan|setengah|separuh|suku|tiga suku|sama besar)\b/i.test(t)) {
    const num = fracMatch ? Number(fracMatch[1]) : /tiga suku/i.test(t) ? 3 : /suku/i.test(t) ? 1 : 1;
    const den = fracMatch ? Number(fracMatch[2]) : /tiga suku|suku/i.test(t) ? 4 : 2;
    const cx = 54;
    const cy = 40;
    const r = 26;
    const getSlice = (i) => {
      const a0 = (i / den) * 2 * Math.PI - Math.PI / 2;
      const a1 = ((i + 1) / den) * 2 * Math.PI - Math.PI / 2;
      return `M ${cx} ${cy} L ${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)} A ${r} ${r} 0 0 1 ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)} Z`;
    };
    return (
      <svg viewBox="0 0 180 80" style={{ height }} className="w-full" aria-hidden="true">
        <rect x="4" y="4" width="172" height="72" rx="14" fill="#FFFFFF" fillOpacity="0.85" stroke="#E8C9BF" />
        {Array.from({ length: den }).map((_, i) => (
          <path
            key={i}
            d={getSlice(i)}
            fill={i < num ? "#10B981" : "#FEF3C7"}
            stroke="#14532D"
            strokeWidth="2"
          />
        ))}
        <text x="128" y="38" textAnchor="middle" fontSize="18" fontWeight="900" fill="#0F5132">
          {`${num}/${den}`}
        </text>
        <text x="128" y="54" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#4B5F53">
          {num === 1 && den === 2 ? "Setengah" : num === 1 && den === 4 ? "Suku" : num === 3 && den === 4 ? "Tiga Suku" : "Sama Besar"}
        </text>
      </svg>
    );
  }

  // 5. Pembundaran / Bukit Nombor
  const arrowMatch = cleanText.match(/(\d{1,2})\s*(?:→|->)\s*(\d{1,2})/);
  if (arrowMatch || /\b(bundar|bukit nombor|puluh terdekat)\b/i.test(t)) {
    const src = arrowMatch ? Number(arrowMatch[1]) : 27;
    const dst = arrowMatch ? Number(arrowMatch[2]) : 30;
    const up = dst >= src;
    return (
      <svg viewBox="0 0 180 80" style={{ height }} className="w-full" aria-hidden="true">
        <rect x="4" y="4" width="172" height="72" rx="14" fill="#FFFFFF" fillOpacity="0.85" stroke="#E8D2A4" />
        <path d="M 24 62 Q 90 10 156 62" fill="#EEF5F0" stroke="#0F5132" strokeWidth="2.5" />
        <circle cx={up ? 114 : 64} cy="34" r="6" fill="#EA580C" stroke="#FFFFFF" strokeWidth="1.5" />
        <text x="90" y="25" textAnchor="middle" fontSize="10" fontWeight="800" fill="#9A3412">
          {`${src} → ${dst}`}
        </text>
        <text x="26" y="70" textAnchor="middle" fontSize="9" fontWeight="700" fill="#0F5132">
          {Math.floor(src / 10) * 10}
        </text>
        <text x="154" y="70" textAnchor="middle" fontSize="9" fontWeight="700" fill="#0F5132">
          {Math.floor(src / 10) * 10 + 10}
        </text>
      </svg>
    );
  }

  // 6. Bentuk Geometri 3D & 2D
  if (/\b(kubus|kuboid|silinder|kon|piramid|sfera|segi\s*tiga|segi\s*empat|bulatan|3d|2d|bongkah)\b/i.test(t)) {
    return (
      <svg viewBox="0 0 180 80" style={{ height }} className="w-full" aria-hidden="true">
        <rect x="4" y="4" width="172" height="72" rx="14" fill="#FFFFFF" fillOpacity="0.85" stroke="#D2C1EA" />
        {/* Kubus mini */}
        <polygon points="36,28 50,20 64,28 50,36" fill="#86EFAC" stroke="#14532D" strokeWidth="1.6" />
        <polygon points="36,28 50,36 50,54 36,46" fill="#22C55E" stroke="#14532D" strokeWidth="1.6" />
        <polygon points="64,28 50,36 50,54 64,46" fill="#15803D" stroke="#14532D" strokeWidth="1.6" />
        {/* Sfera / Kon */}
        <circle cx="96" cy="40" r="15" fill="#EF4444" stroke="#991B1B" strokeWidth="1.6" />
        <circle cx="91" cy="34" r="4" fill="#FCA5A5" opacity="0.8" />
        {/* Segi tiga */}
        <polygon points="140,22 123,54 157,54" fill="#FBBF24" stroke="#92400E" strokeWidth="1.8" />
      </svg>
    );
  }

  // 7. Gundal & Piktograf
  if (/\|\|\|\|/.test(cleanText) || /\b(gundal|piktograf|carta|petunjuk)\b/i.test(t)) {
    return (
      <svg viewBox="0 0 180 80" style={{ height }} className="w-full" aria-hidden="true">
        <rect x="4" y="4" width="172" height="72" rx="14" fill="#FFFFFF" fillOpacity="0.85" stroke="#B7DDD6" />
        <g stroke="#0F5132" strokeWidth="3.2" strokeLinecap="round">
          <line x1="34" y1="22" x2="34" y2="56" />
          <line x1="45" y1="22" x2="45" y2="56" />
          <line x1="56" y1="22" x2="56" y2="56" />
          <line x1="67" y1="22" x2="67" y2="56" />
          <line x1="28" y1="48" x2="73" y2="28" stroke="#DC2626" strokeWidth="3.2" />
        </g>
        <text x="90" y="45" textAnchor="middle" fontSize="14" fontWeight="900" fill="#14261D">
          = 5
        </text>
        <TinyPlayfulIcon kind="apple" x={122} y={39} r={8} />
        <TinyPlayfulIcon kind="apple" x={142} y={39} r={8} />
        <TinyPlayfulIcon kind="apple" x={160} y={39} r={8} />
      </svg>
    );
  }

  // 8. Sukatan Bukan Piawai (Panjang / Berat / Isi Padu)
  if (/\b(panjang|pendek|klip|jengkal|jisim|berat|ringan|neraca|isi padu|cawan|gelas|botol)\b/i.test(t)) {
    if (/cawan|isi padu|botol|gelas/i.test(t)) {
      return (
        <svg viewBox="0 0 180 80" style={{ height }} className="w-full" aria-hidden="true">
          <rect x="4" y="4" width="172" height="72" rx="14" fill="#FFFFFF" fillOpacity="0.85" stroke="#B2D7EF" />
          <rect x="40" y="20" width="22" height="38" rx="5" fill="#BAE6FD" stroke="#0369A1" strokeWidth="2" />
          <rect x="42" y="34" width="18" height="22" rx="3" fill="#38BDF8" />
          <text x="80" y="44" textAnchor="middle" fontSize="14" fontWeight="900" fill="#0F5132">=</text>
          {[105, 130, 155].map((cx) => (
            <g key={cx}>
              <polygon points={`${cx - 9},26 ${cx + 9},26 ${cx + 6},54 ${cx - 6},54`} fill="#E0F2FE" stroke="#0369A1" strokeWidth="1.8" />
              <polygon points={`${cx - 8},36 ${cx + 8},36 ${cx + 6},53 ${cx - 6},53`} fill="#38BDF8" />
            </g>
          ))}
        </svg>
      );
    }
    if (/berat|jisim|neraca|ringan/i.test(t)) {
      return (
        <svg viewBox="0 0 180 80" style={{ height }} className="w-full" aria-hidden="true">
          <rect x="4" y="4" width="172" height="72" rx="14" fill="#FFFFFF" fillOpacity="0.85" stroke="#E8D2A4" />
          <polygon points="82,66 98,66 92,36 88,36" fill="#64748B" />
          <g transform="rotate(-10 90 36)">
            <line x1="36" y1="36" x2="144" y2="36" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
            <rect x="26" y="38" width="32" height="6" rx="3" fill="#0F5132" />
            <circle cx="42" cy="26" r="10" fill="#16A34A" />
            <rect x="122" y="38" width="32" height="6" rx="3" fill="#D97706" />
            <circle cx="138" cy="31" r="6" fill="#EF4444" />
          </g>
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 180 80" style={{ height }} className="w-full" aria-hidden="true">
        <rect x="4" y="4" width="172" height="72" rx="14" fill="#FFFFFF" fillOpacity="0.85" stroke="#B2D7EF" />
        <rect x="26" y="20" width="110" height="14" rx="4" fill="#F59E0B" stroke="#B45309" strokeWidth="1.8" />
        {[28, 50, 72, 94, 116].map((x) => (
          <rect key={x} x={x} y="42" width="18" height="9" rx="4.5" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.6" />
        ))}
      </svg>
    );
  }

  // 9. Nilai Tempat Puluh & Sa
  const pvMatch = cleanText.match(/(\d)\s*P\s*\+\s*(\d)\s*S/i) || cleanText.match(/\b(\d{2})\b/);
  if (/\d\s*P\s*\+\s*\d\s*S/i.test(cleanText) || /\b(rumah puluh|rumah sa|nilai tempat|nilai digit|puluh)\b/i.test(t) || /^(10|1)$/.test(String(symbol).trim())) {
    const tens = pvMatch && pvMatch[2] !== undefined ? Number(pvMatch[1]) : pvMatch ? Math.floor(Number(pvMatch[1]) / 10) : 2;
    const ones = pvMatch && pvMatch[2] !== undefined ? Number(pvMatch[2]) : pvMatch ? Number(pvMatch[1]) % 10 : 4;
    const shownTens = Math.min(4, Math.max(tens === 0 && ones === 0 ? 1 : tens, 0));
    const shownOnes = Math.min(5, Math.max(ones, 0));
    return (
      <svg viewBox="0 0 180 80" style={{ height }} className="w-full" aria-hidden="true">
        <rect x="4" y="4" width="172" height="72" rx="14" fill="#FFFFFF" fillOpacity="0.85" stroke="#B2D7EF" />
        <rect x="14" y="12" width="74" height="56" rx="8" fill="#EFF6FF" stroke="#93C5FD" />
        <text x="51" y="23" textAnchor="middle" fontSize="8" fontWeight="800" fill="#1D4ED8">PULUH</text>
        {Array.from({ length: shownTens }).map((_, i) => (
          <rect key={i} x={24 + i * 14} y="27" width="8" height="34" rx="2" fill="#2563EB" stroke="#1E40AF" />
        ))}
        <rect x="94" y="12" width="72" height="56" rx="8" fill="#FEF3C7" stroke="#FCD34D" />
        <text x="130" y="23" textAnchor="middle" fontSize="8" fontWeight="800" fill="#B45309">SA</text>
        {Array.from({ length: shownOnes }).map((_, i) => (
          <rect key={i} x={102 + (i % 3) * 18} y={i < 3 ? 30 : 46} width="12" height="12" rx="2.5" fill="#F59E0B" stroke="#B45309" />
        ))}
      </svg>
    );
  }

  // 10. Perbandingan Kumpulan & Simbol (contoh: 8 > 5, 5 < 8, lebih/kurang, membandingkan jumlah)
  const hasArithmeticOp = /\d+\s*[+−-]\s*\d+/.test(cleanText);
  const cmpMatch =
    cleanText.match(/(\d+)\s*([<>])\s*(\d+)/) ||
    (!hasArithmeticOp ? cleanText.match(/(\d+)\s*([＝=])\s*(\d+)/) : null);
  const isComparisonPhrase =
    /\b(lebih banyak|lebih sedikit|sama banyak|lebih atau kurang|simbol lebih|membanding\w*|banding\w*)\b/i.test(t);
  if (cmpMatch || isComparisonPhrase) {
    const leftCount = cmpMatch ? Math.min(6, Number(cmpMatch[1])) : /lebih sedikit/i.test(t) ? 3 : 5;
    const rightCount = cmpMatch ? Math.min(6, Number(cmpMatch[3])) : /sama banyak/i.test(t) ? 5 : /lebih sedikit/i.test(t) ? 5 : 3;
    const op = cmpMatch ? cmpMatch[2].replace("＝", "=") : leftCount > rightCount ? ">" : leftCount < rightCount ? "<" : "=";
    return (
      <svg viewBox="0 0 180 80" style={{ height }} className="w-full" aria-hidden="true">
        <rect x="4" y="4" width="172" height="72" rx="14" fill="#FFFFFF" fillOpacity="0.9" stroke="#B5DAC3" />
        <rect x="12" y="13" width="56" height="54" rx="10" fill="#F0FDF4" stroke="#86EFAC" />
        <text x="40" y="25" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#0F5132">
          {leftCount}
        </text>
        {leftCount === 0 ? (
          <text x="40" y="48" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#64748B">Kosong</text>
        ) : (
          Array.from({ length: leftCount }).map((_, i) => (
            <TinyPlayfulIcon
              key={i}
              kind={objKind}
              x={22 + (i % 3) * 18}
              y={leftCount <= 3 ? 45 : i < 3 ? 38 : 55}
              r={6}
            />
          ))
        )}
        <circle cx="90" cy="40" r="13" fill="#EEF5F0" stroke="#0F5132" strokeWidth="1.6" />
        <text x="90" y="46" textAnchor="middle" fontSize="18" fontWeight="900" fill="#0F5132">{op}</text>
        <rect x="112" y="13" width="56" height="54" rx="10" fill="#FEFCE8" stroke="#FDE047" />
        <text x="140" y="25" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#A16207">
          {rightCount}
        </text>
        {rightCount === 0 ? (
          <text x="140" y="48" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#64748B">Kosong</text>
        ) : (
          Array.from({ length: rightCount }).map((_, i) => (
            <TinyPlayfulIcon
              key={i}
              kind={objKind}
              x={122 + (i % 3) * 18}
              y={rightCount <= 3 ? 45 : i < 3 ? 38 : 55}
              r={6}
            />
          ))
        )}
      </svg>
    );
  }

  // 11. Tambah & Bingkai 10
  const addMatch = cleanText.match(/(\d+)\s*\+\s*(\d+)/);
  if (
    addMatch ||
    /\b(rakan 10|tambah|hasil tambah|jumlah semua|jumlahnya)\b/i.test(t) ||
    String(symbol).trim() === "+"
  ) {
    const a = addMatch ? Math.min(10, Number(addMatch[1])) : 6;
    const b = addMatch ? Math.min(10 - a, Number(addMatch[2])) : 4;
    return (
      <svg viewBox="0 0 180 80" style={{ height }} className="w-full" aria-hidden="true">
        <rect x="4" y="4" width="172" height="72" rx="14" fill="#FFFFFF" fillOpacity="0.85" stroke="#B5DAC3" />
        <rect x="24" y="14" width="132" height="52" rx="8" fill="#FAF8F2" stroke="#C8C2B2" strokeWidth="1.8" />
        {Array.from({ length: 10 }).map((_, idx) => {
          const col = idx % 5;
          const row = Math.floor(idx / 5);
          const x = 40 + col * 25;
          const y = 27 + row * 25;
          const fill = idx < a ? "#0F5132" : idx < a + b ? "#EA580C" : "#FFFFFF";
          return (
            <g key={idx}>
              <rect x={x - 10} y={y - 10} width="20" height="20" rx="4" fill="#FFFFFF" stroke="#DED8C8" />
              {fill !== "#FFFFFF" && <circle cx={x} cy={y} r="6.5" fill={fill} />}
            </g>
          );
        })}
      </svg>
    );
  }

  // 12. Tolak & Kumpul Semula
  const subMatch = cleanText.match(/(\d+)\s*[−-]\s*(\d+)/);
  if (subMatch || /1P\s*→\s*10S|\b(tolak|baki|pinjam|kumpul semula)\b/i.test(t) || String(symbol).trim() === "−") {
    return (
      <svg viewBox="0 0 180 80" style={{ height }} className="w-full" aria-hidden="true">
        <rect x="4" y="4" width="172" height="72" rx="14" fill="#FFFFFF" fillOpacity="0.85" stroke="#EFC1B5" />
        {[0, 1, 2, 3, 4].map((i) => {
          const cx = 34 + i * 28;
          const crossed = i >= 3;
          return (
            <g key={i}>
              <circle cx={cx} cy="40" r="10" fill={crossed ? "#FEE2E2" : "#10B981"} stroke={crossed ? "#DC2626" : "#065F46"} strokeWidth="1.8" />
              {crossed && (
                <line x1={cx - 8} y1="32" x2={cx + 8} y2="48" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round" />
              )}
            </g>
          );
        })}
      </svg>
    );
  }

  // 13. Konsep Sifar / Kosong (Bakul Kosong + Sifar = 0)
  if (/(?:^|\s)0(?:\s|$)|\bsifar\b|\bkosong\b|\btiada\b/i.test(t)) {
    return (
      <svg viewBox="0 0 180 80" style={{ height }} className="w-full" aria-hidden="true">
        <rect x="4" y="4" width="172" height="72" rx="14" fill="#FFFFFF" fillOpacity="0.88" stroke="#D7CEB8" />
        {/* Bakul rotan kosong mesra kanak-kanak */}
        <path d="M 38 42 L 106 42 L 96 64 L 48 64 Z" fill="#E8C284" stroke="#9A6324" strokeWidth="2" strokeLinejoin="round" />
        <ellipse cx="72" cy="42" rx="34" ry="7" fill="#FAF0DC" stroke="#9A6324" strokeWidth="2" strokeDasharray="3 2" />
        <path d="M 48 42 Q 72 16 96 42" fill="none" stroke="#9A6324" strokeWidth="2.2" />
        <line x1="56" y1="49" x2="60" y2="62" stroke="#B67C35" strokeWidth="1.4" />
        <line x1="72" y1="49" x2="72" y2="63" stroke="#B67C35" strokeWidth="1.4" />
        <line x1="88" y1="49" x2="84" y2="62" stroke="#B67C35" strokeWidth="1.4" />
        <circle cx="136" cy="40" r="19" fill="#EEF5F0" stroke="#0F5132" strokeWidth="2" />
        <text x="136" y="46" textAnchor="middle" fontSize="20" fontWeight="900" fill="#0F5132">0</text>
      </svg>
    );
  }

  // 14. Kiraan Bilangan Konkrit (1..9) jika kad menyebut nombor kecil
  const smallNumMatch = cleanText.match(/\b([1-9])\b/);
  if (smallNumMatch) {
    const count = Number(smallNumMatch[1]);
    return (
      <svg viewBox="0 0 180 80" style={{ height }} className="w-full" aria-hidden="true">
        <rect x="4" y="4" width="172" height="72" rx="14" fill="#FFFFFF" fillOpacity="0.85" stroke="#B5DAC3" />
        {Array.from({ length: count }).map((_, i) => {
          const cols = Math.min(count, 5);
          const col = i % cols;
          const row = Math.floor(i / 5);
          const startX = 90 - ((cols - 1) * 26) / 2;
          const y = count > 5 ? (row === 0 ? 28 : 52) : 40;
          return <TinyPlayfulIcon key={i} kind={objKind} x={startX + col * 26} y={y} r={8.5} />;
        })}
      </svg>
    );
  }

  // 15. Lalai Ceria Mesra Kanak-kanak (Buku & Bintang Konsep)
  const accentFill = accent === "amber" ? "#FEF3C7" : accent === "sky" ? "#E0F2FE" : accent === "coral" ? "#FEE2E2" : "#ECFDF5";
  const accentStroke = accent === "amber" ? "#D97706" : accent === "sky" ? "#0284C7" : accent === "coral" ? "#DC2626" : "#0F5132";
  return (
    <svg viewBox="0 0 180 80" style={{ height }} className="w-full" aria-hidden="true">
      <rect x="4" y="4" width="172" height="72" rx="14" fill="#FFFFFF" fillOpacity="0.88" stroke={accentStroke} strokeOpacity="0.35" />
      <rect x="24" y="18" width="54" height="44" rx="6" fill={accentFill} stroke={accentStroke} strokeWidth="2" />
      <line x1="51" y1="18" x2="51" y2="62" stroke={accentStroke} strokeWidth="1.6" />
      <line x1="31" y1="30" x2="45" y2="30" stroke={accentStroke} strokeWidth="1.6" strokeLinecap="round" />
      <line x1="31" y1="39" x2="45" y2="39" stroke={accentStroke} strokeWidth="1.6" strokeLinecap="round" />
      <line x1="57" y1="30" x2="71" y2="30" stroke={accentStroke} strokeWidth="1.6" strokeLinecap="round" />
      <line x1="57" y1="39" x2="71" y2="39" stroke={accentStroke} strokeWidth="1.6" strokeLinecap="round" />
      <text x="126" y="45" textAnchor="middle" fontSize="14" fontWeight="900" fill={accentStroke}>
        {String(symbol || "KSSR").slice(0, 10)}
      </text>
    </svg>
  );
}
