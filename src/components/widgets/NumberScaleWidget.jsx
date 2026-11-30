// src/components/widgets/NumberScaleWidget.jsx
// Timbangan Nombor Mesra Kanak-kanak (Neraca Kayu SVG + Blok Visual + Tema Cerah)

import React, { useState, useEffect } from "react";
import { CheckCircle2, RotateCcw, Scale } from "lucide-react";
import { Button } from "@/components/ui/button";
import confetti from "canvas-confetti";

export default function NumberScaleWidget({
  leftVal = 8,
  rightVal = 5,
  correctRelation = "GREATER_THAN",
  onComplete,
  isCompleted,
  onMistake
}) {
  const [selectedRelation, setSelectedRelation] = useState(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [tiltAngle, setTiltAngle] = useState(0);

  useEffect(() => {
    let angle = 0;
    if (leftVal > rightVal) angle = -10;
    else if (rightVal > leftVal) angle = 10;
    setTiltAngle(angle);

    if (isCompleted) {
      setIsCorrect(true);
      setSelectedRelation(correctRelation);
    } else {
      setIsCorrect(false);
      setSelectedRelation(null);
    }
  }, [leftVal, rightVal, correctRelation, isCompleted]);

  const handleSelect = (relation) => {
    if (isCorrect) return;
    setSelectedRelation(relation);
    setShowFeedback(false);
  };

  const handleReset = () => {
    if (isCorrect) return;
    setSelectedRelation(null);
    setShowFeedback(false);
  };

  const handleCheck = () => {
    if (selectedRelation === correctRelation) {
      setIsCorrect(true);
      setShowFeedback(true);
      confetti({ particleCount: 90, spread: 75, origin: { y: 0.6 } });
      if (onComplete && !isCompleted) {
        onComplete();
      }
    } else {
      setShowFeedback(true);
      setTimeout(() => setShowFeedback(false), 3200);
      if (onMistake) {
        onMistake("SCALE_COMPARISON");
      }
    }
  };

  const getLabel = (rel) => {
    if (rel === "GREATER_THAN") return "Lebih Banyak ( > )";
    if (rel === "LESS_THAN") return "Lebih Sedikit ( < )";
    return "Sama Banyak ( = )";
  };

  const renderTrayDots = (count, fillColor) => {
    const capped = Math.min(Math.max(Number(count) || 0, 0), 12);
    return Array.from({ length: capped }).map((_, idx) => {
      const col = idx % 4;
      const row = Math.floor(idx / 4);
      return (
        <circle
          key={idx}
          cx={-18 + col * 12}
          cy={-10 - row * 11}
          r="4.5"
          fill={fillColor}
          stroke="#FFFFFF"
          strokeWidth="1.2"
        />
      );
    });
  };

  return (
    <div className="p-4 sm:p-5 bg-[#FAF8F2] border border-[#E5DFD0] rounded-2xl space-y-5 text-left">
      <div className="flex items-center justify-between border-b border-[#EAE5D8] pb-3">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-[#14261D] flex items-center gap-2">
            <Scale className="w-4 h-4 text-[#0F5132]" /> Neraca Timbangan Nombor
          </h3>
          <p className="text-xs text-[#5C6F64] mt-0.5">
            Lihat sisi neraca yang lebih berat (turun ke bawah), kemudian pilih jawapan yang betul.
          </p>
        </div>
      </div>

      {/* Neraca Kayu & Loyang SVG Cerah */}
      <div className="bg-white border border-[#E6E1D3] rounded-2xl p-4 flex justify-center">
        <svg viewBox="0 0 360 190" className="w-full max-w-[340px] h-auto" aria-label={`Timbangan ${leftVal} dan ${rightVal}`}>
          {/* Tapak & Tiang Kayu */}
          <rect x="115" y="162" width="130" height="16" rx="8" fill="#B8763C" stroke="#855122" strokeWidth="2" />
          <rect x="172" y="54" width="16" height="110" rx="6" fill="#C98A4E" stroke="#855122" strokeWidth="2" />
          <circle cx="180" cy="54" r="10" fill="#0F5132" stroke="#FFFFFF" strokeWidth="2.5" />

          {/* Palang Berputar */}
          <g
            style={{
              transform: `rotate(${tiltAngle}deg)`,
              transformOrigin: "180px 54px",
              transition: "transform 0.9s cubic-bezier(0.22, 1, 0.36, 1)"
            }}
          >
            <rect x="52" y="49" width="256" height="10" rx="5" fill="#0F5132" />

            {/* Dulang Kiri */}
            <g transform="translate(76, 54)">
              <g
                style={{
                  transform: `rotate(${-tiltAngle}deg)`,
                  transformOrigin: "0px 0px",
                  transition: "transform 0.9s cubic-bezier(0.22, 1, 0.36, 1)"
                }}
              >
                <line x1="0" y1="0" x2="-24" y2="56" stroke="#8A6E4B" strokeWidth="2" />
                <line x1="0" y1="0" x2="24" y2="56" stroke="#8A6E4B" strokeWidth="2" />
                <g transform="translate(0, 56)">
                  {renderTrayDots(leftVal, "#E05A47")}
                  <path d="M -38 0 L 38 0 L 30 14 Q 0 20 -30 14 Z" fill="#F2B84B" stroke="#B57B1C" strokeWidth="2" />
                  <rect x="-24" y="20" width="48" height="28" rx="8" fill="#EEF5F0" stroke="#0F5132" strokeWidth="2" />
                  <text x="0" y="39" textAnchor="middle" fill="#0F5132" fontSize="17" fontWeight="800">
                    {leftVal}
                  </text>
                </g>
              </g>
            </g>

            {/* Dulang Kanan */}
            <g transform="translate(284, 54)">
              <g
                style={{
                  transform: `rotate(${-tiltAngle}deg)`,
                  transformOrigin: "0px 0px",
                  transition: "transform 0.9s cubic-bezier(0.22, 1, 0.36, 1)"
                }}
              >
                <line x1="0" y1="0" x2="-24" y2="56" stroke="#8A6E4B" strokeWidth="2" />
                <line x1="0" y1="0" x2="24" y2="56" stroke="#8A6E4B" strokeWidth="2" />
                <g transform="translate(0, 56)">
                  {renderTrayDots(rightVal, "#2E86C1")}
                  <path d="M -38 0 L 38 0 L 30 14 Q 0 20 -30 14 Z" fill="#F2B84B" stroke="#B57B1C" strokeWidth="2" />
                  <rect x="-24" y="20" width="48" height="28" rx="8" fill="#EEF7FD" stroke="#2B7CB3" strokeWidth="2" />
                  <text x="0" y="39" textAnchor="middle" fill="#175580" fontSize="17" fontWeight="800">
                    {rightVal}
                  </text>
                </g>
              </g>
            </g>
          </g>
        </svg>
      </div>

      {/* Ayat Perbandingan */}
      <div className="p-4 bg-white border border-[#E6E1D3] rounded-2xl flex flex-wrap items-center justify-center gap-3">
        <span className="text-2xl font-extrabold text-[#0F5132] tabular-nums">{leftVal}</span>
        <span className="px-4 py-2 bg-[#FAF8F2] border-2 border-dashed border-[#C7C1B2] rounded-xl text-sm font-bold text-[#3A4D43] min-w-[165px] text-center">
          {selectedRelation ? getLabel(selectedRelation) : "Pilih jawapan..."}
        </span>
        <span className="text-2xl font-extrabold text-[#175580] tabular-nums">{rightVal}</span>
      </div>

      {/* Butang Pilihan */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {["GREATER_THAN", "EQUAL", "LESS_THAN"].map((rel) => (
          <button
            key={rel}
            type="button"
            disabled={isCorrect}
            onClick={() => handleSelect(rel)}
            className={`min-h-[50px] px-3 py-3 rounded-xl border-2 font-bold text-sm transition-all ${
              selectedRelation === rel
                ? "bg-[#0F5132] border-[#0F5132] text-white shadow-sm"
                : "bg-white border-[#DDD8CB] text-[#1E3128] hover:border-[#0F5132] hover:bg-[#F4F8F5]"
            } ${isCorrect && selectedRelation !== rel ? "opacity-40" : ""}`}
          >
            {getLabel(rel)}
          </button>
        ))}
      </div>

      {/* Kawalan Semak */}
      <div className="flex flex-col items-center gap-3 pt-1">
        <div className="flex w-full items-center justify-center gap-2.5">
          {!isCorrect && selectedRelation && (
            <Button
              type="button"
              onClick={handleReset}
              variant="outline"
              className="h-11 px-4 bg-white border-[#DDD8CB] text-[#5C6F64] hover:bg-[#F3F0E6] rounded-xl text-xs font-semibold"
            >
              <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Tukar
            </Button>
          )}

          {!isCorrect ? (
            <Button
              type="button"
              onClick={handleCheck}
              disabled={!selectedRelation}
              className="flex-1 sm:flex-none sm:px-8 h-11 bg-[#0F5132] hover:bg-[#0B3F27] disabled:opacity-45 text-white font-semibold text-sm rounded-xl"
            >
              Semak Jawapan
            </Button>
          ) : (
            <div className="w-full px-5 py-3 bg-[#EBF4EE] border border-[#BBD9C6] rounded-xl flex items-center justify-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#0F5132]" />
              <span className="text-[#0F5132] font-bold text-sm">
                Syabas! Perbandingan kamu tepat.
              </span>
            </div>
          )}
        </div>

        {showFeedback && !isCorrect && (
          <p className="text-[#A62C2B] font-semibold text-sm text-center">
            Lihat neraca di atas: dulang yang turun ke bawah ialah nombor yang lebih banyak!
          </p>
        )}
      </div>
    </div>
  );
}
