// src/components/widgets/FractionSlicerWidget.jsx
// Piza & Coklat Pecahan Interaktif (Cerah, Mesra Kanak-kanak Tahun 1)

import React, { useState, useEffect } from "react";
import { CheckCircle2, RotateCcw, PieChart, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import confetti from "canvas-confetti";

export default function FractionSlicerWidget({
  targetFraction = "1/4",
  shapeType = "circle",
  onComplete,
  isCompleted,
  onMistake
}) {
  const [numerator, setNumerator] = useState(1);
  const [denominator, setDenominator] = useState(4);
  const [shadedSlices, setShadedSlices] = useState([]);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [currentShape, setCurrentShape] = useState(shapeType);

  useEffect(() => {
    let num = 1;
    let den = 4;
    if (targetFraction && typeof targetFraction === "string" && targetFraction.includes("/")) {
      const parts = targetFraction.split("/");
      num = parseInt(parts[0].trim(), 10);
      den = parseInt(parts[1].trim(), 10);
      if (isNaN(num)) num = 1;
      if (isNaN(den) || den === 0) den = 4;
    }
    setNumerator(num);
    setDenominator(den);
    setCurrentShape(shapeType === "rectangle" ? "rectangle" : "circle");

    if (isCompleted) {
      setIsCorrect(true);
      setShadedSlices(Array.from({ length: num }).map((_, i) => i));
    } else {
      setShadedSlices([]);
      setIsCorrect(false);
    }
  }, [targetFraction, shapeType, isCompleted]);

  const toggleSlice = (index) => {
    if (isCorrect) return;
    setShadedSlices((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
    setShowFeedback(false);
  };

  const handleReset = () => {
    if (isCorrect) return;
    setShadedSlices([]);
    setShowFeedback(false);
  };

  const handleCheck = () => {
    const shadedCount = shadedSlices.length;
    const currentVal = shadedCount / denominator;
    const targetVal = numerator / denominator;

    if (Math.abs(currentVal - targetVal) < 0.001) {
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
        onMistake("FRACTION_SHADING");
      }
    }
  };

  const getSlicePath = (index, totalSlices, cx, cy, radius) => {
    if (totalSlices === 1) {
      return `M ${cx}, ${cy - radius} A ${radius},${radius} 0 1,1 ${cx}, ${cy + radius} A ${radius},${radius} 0 1,1 ${cx}, ${cy - radius} Z`;
    }
    const startAngle = (index / totalSlices) * 2 * Math.PI - Math.PI / 2;
    const endAngle = ((index + 1) / totalSlices) * 2 * Math.PI - Math.PI / 2;
    const startX = cx + radius * Math.cos(startAngle);
    const startY = cy + radius * Math.sin(startAngle);
    const endX = cx + radius * Math.cos(endAngle);
    const endY = cy + radius * Math.sin(endAngle);
    const largeArcFlag = 1 / totalSlices > 0.5 ? 1 : 0;

    return `M ${cx} ${cy} L ${startX} ${startY} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${endX} ${endY} Z`;
  };

  return (
    <div className="p-4 sm:p-5 bg-[#FAF8F2] border border-[#E5DFD0] rounded-2xl space-y-5 text-left">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EAE5D8]">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-[#14261D]">
            Potongan Pecahan Interaktif
          </h3>
          <p className="text-xs sm:text-sm text-[#4B5F53] mt-0.5">
            Ketik bahagian bentuk di bawah untuk lorekkan{" "}
            <strong className="text-base text-[#0F5132] font-extrabold">{targetFraction}</strong> (
            {numerator} daripada {denominator} bahagian sama besar).
          </p>
        </div>

        <div className="inline-flex p-1 bg-white border border-[#E2DED2] rounded-xl gap-1">
          <button
            type="button"
            onClick={() => setCurrentShape("circle")}
            disabled={isCorrect}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors ${
              currentShape === "circle"
                ? "bg-[#0F5132] text-white"
                : "text-[#5C6F64] hover:text-[#14261D]"
            }`}
          >
            <PieChart className="w-3.5 h-3.5" /> Piza
          </button>
          <button
            type="button"
            onClick={() => setCurrentShape("rectangle")}
            disabled={isCorrect}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors ${
              currentShape === "rectangle"
                ? "bg-[#0F5132] text-white"
                : "text-[#5C6F64] hover:text-[#14261D]"
            }`}
          >
            <Square className="w-3.5 h-3.5" /> Bar Coklat
          </button>
        </div>
      </div>

      {/* Kawasan Bentuk Interaktif */}
      <div className="bg-white border border-[#E6E1D3] rounded-2xl py-6 px-4 flex flex-col items-center gap-4">
        {currentShape === "circle" ? (
          <div className="w-52 h-52 sm:w-56 sm:h-56">
            <svg width="100%" height="100%" viewBox="0 0 220 220">
              {/* Kerak piza keemasan */}
              <circle cx="110" cy="110" r="102" fill="#E8B05C" stroke="#C4852D" strokeWidth="3" />
              {Array.from({ length: denominator }).map((_, i) => {
                const isShaded = shadedSlices.includes(i);
                return (
                  <path
                    key={i}
                    d={getSlicePath(i, denominator, 110, 110, 90)}
                    fill={isShaded ? "#E65F46" : "#FFF8E7"}
                    stroke="#A66A24"
                    strokeWidth="3"
                    className={`cursor-pointer transition-colors duration-200 ${
                      !isCorrect ? "hover:opacity-85" : ""
                    }`}
                    onClick={() => toggleSlice(i)}
                  />
                );
              })}
              <circle cx="110" cy="110" r="5" fill="#A66A24" />
            </svg>
          </div>
        ) : (
          <div className="w-full max-w-sm h-28 sm:h-32 border-4 border-[#7A4B2A] rounded-2xl overflow-hidden flex bg-[#FFF8EC] shadow-sm">
            {Array.from({ length: denominator }).map((_, i) => {
              const isShaded = shadedSlices.includes(i);
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => toggleSlice(i)}
                  className={`flex-1 cursor-pointer transition-colors duration-200 flex items-center justify-center font-bold text-sm ${
                    isShaded ? "bg-[#0F5132] text-white" : "bg-[#FFF8EC] text-[#8A6E4B] hover:bg-[#F5EBD6]"
                  } ${i !== denominator - 1 ? "border-r-4 border-[#7A4B2A]" : ""}`}
                >
                  {isShaded ? "✓" : i + 1}
                </button>
              );
            })}
          </div>
        )}

        <div className="text-center">
          <span className="text-xs font-semibold text-[#5C6F64]">Bahagian dilorekkan: </span>
          <strong className="text-lg font-extrabold text-[#0F5132] tabular-nums">
            {shadedSlices.length} / {denominator}
          </strong>
        </div>
      </div>

      {/* Kawalan */}
      <div className="flex flex-col items-center gap-3">
        {!isCorrect ? (
          <div className="flex w-full gap-2.5">
            <Button
              type="button"
              onClick={handleReset}
              variant="outline"
              className="h-11 px-4 bg-white border-[#DDD8CB] text-[#4B5F53] hover:bg-[#F3F0E6] rounded-xl text-xs font-semibold"
            >
              <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Padam
            </Button>
            <Button
              type="button"
              onClick={handleCheck}
              disabled={shadedSlices.length === 0}
              className="flex-1 h-11 bg-[#0F5132] hover:bg-[#0B3F27] disabled:opacity-45 text-white font-semibold text-sm rounded-xl"
            >
              Semak Pecahan
            </Button>
          </div>
        ) : (
          <div className="w-full px-5 py-3 bg-[#EBF4EE] border border-[#BBD9C6] rounded-xl flex items-center justify-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#0F5132]" />
            <span className="text-[#0F5132] font-bold text-sm">
              Syabas! Kamu telah melorekkan pecahan {targetFraction} dengan tepat.
            </span>
          </div>
        )}

        {showFeedback && !isCorrect && (
          <p className="text-[#A62C2B] font-semibold text-sm text-center">
            Kamu lorekkan {shadedSlices.length} bahagian. Untuk {targetFraction}, lorekkan{" "}
            {numerator} daripada {denominator} bahagian!
          </p>
        )}
      </div>
    </div>
  );
}
