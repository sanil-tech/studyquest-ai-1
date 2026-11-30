// src/components/widgets/BaseTenBlocksWidget.jsx
// Papan Blok Asas 10 Montessori (Rumah Puluh & Rumah Sa Cerah Mesra Tahun 1)

import React, { useState, useEffect } from "react";
import { Plus, Minus, CheckCircle2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import confetti from "canvas-confetti";

export default function BaseTenBlocksWidget({
  targetNumber = 34,
  onComplete,
  isCompleted,
  onMistake
}) {
  const [puluhCount, setPuluhCount] = useState(0);
  const [saCount, setSaCount] = useState(0);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);

  const currentValue = puluhCount * 10 + saCount;

  useEffect(() => {
    if (isCompleted) {
      setPuluhCount(Math.floor(targetNumber / 10));
      setSaCount(targetNumber % 10);
      setIsCorrect(true);
    } else {
      setPuluhCount(0);
      setSaCount(0);
      setIsCorrect(false);
    }
  }, [isCompleted, targetNumber]);

  const handleCheck = () => {
    if (currentValue === targetNumber) {
      setIsCorrect(true);
      setShowFeedback(true);
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
      if (onComplete && !isCompleted) {
        onComplete();
      }
    } else {
      setShowFeedback(true);
      setTimeout(() => setShowFeedback(false), 3200);
      if (onMistake) {
        onMistake("PLACE_VALUE_BLOCKS");
      }
    }
  };

  return (
    <div className="p-4 sm:p-5 bg-[#FAF8F2] border border-[#E5DFD0] rounded-2xl space-y-5 text-left">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EAE5D8]">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-[#14261D]">
            Papan Blok Puluh &amp; Sa
          </h3>
          <p className="text-xs sm:text-sm text-[#4B5F53] mt-0.5">
            Bina nombor{" "}
            <strong className="text-lg text-[#0F5132] font-extrabold mx-1 tabular-nums">
              {targetNumber}
            </strong>{" "}
            dengan menambah rod Puluh (10) dan kubus Sa (1).
          </p>
        </div>
        <div className="px-3.5 py-2 rounded-xl bg-white border border-[#DCE5DF] text-center">
          <span className="text-[11px] font-semibold text-[#5C6F64] block">Jumlah</span>
          <span className="text-xl font-extrabold text-[#0F5132] tabular-nums">
            {currentValue}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3.5">
        {/* Rumah Puluh */}
        <div className="p-4 bg-[#EEF7FD] border-2 border-[#AED6F1] rounded-2xl flex flex-col items-center gap-3.5">
          <div className="text-center">
            <span className="text-xs sm:text-sm font-extrabold text-[#175580] block">
              Rumah Puluh (10)
            </span>
            <span className="text-[11px] font-semibold text-[#3C769D]">
              1 rod = 10 biji
            </span>
          </div>

          <div className="flex items-center gap-2.5 bg-white p-1.5 rounded-xl border border-[#C6E1F4] shadow-xs">
            <button
              type="button"
              onClick={() => setPuluhCount(Math.max(0, puluhCount - 1))}
              disabled={puluhCount === 0 || isCorrect}
              className="w-10 h-10 rounded-lg bg-[#F2F6F9] hover:bg-[#E1EDF5] disabled:opacity-40 text-[#175580] flex items-center justify-center transition-colors"
              aria-label="Tolak satu Puluh"
            >
              <Minus className="w-5 h-5" />
            </button>
            <span className="text-2xl font-extrabold text-[#14261D] w-8 text-center tabular-nums">
              {puluhCount}
            </span>
            <button
              type="button"
              onClick={() => setPuluhCount(Math.min(9, puluhCount + 1))}
              disabled={puluhCount >= 9 || isCorrect}
              className="w-10 h-10 rounded-lg bg-[#2B7CB3] hover:bg-[#1F6392] disabled:opacity-40 text-white flex items-center justify-center transition-colors"
              aria-label="Tambah satu Puluh"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-wrap justify-center gap-2 min-h-[144px] content-start pt-1">
            {puluhCount === 0 ? (
              <span className="text-xs text-[#6B8FA8] italic pt-10 text-center">
                Tekan + untuk tambah rod 10
              </span>
            ) : (
              Array.from({ length: puluhCount }).map((_, i) => (
                <div
                  key={`puluh-${i}`}
                  className="flex flex-col gap-[2px] p-1 bg-white rounded-md border border-[#96CBEB] shadow-xs"
                >
                  {Array.from({ length: 10 }).map((_, j) => (
                    <div
                      key={`p-${i}-${j}`}
                      className="w-3.5 h-3 bg-[#2B7CB3] rounded-[2px]"
                    />
                  ))}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Rumah Sa */}
        <div className="p-4 bg-[#FEF8E8] border-2 border-[#ECCE8A] rounded-2xl flex flex-col items-center gap-3.5">
          <div className="text-center">
            <span className="text-xs sm:text-sm font-extrabold text-[#8A4F09] block">
              Rumah Sa (1)
            </span>
            <span className="text-[11px] font-semibold text-[#A66B1F]">
              1 kubus = 1 biji
            </span>
          </div>

          <div className="flex items-center gap-2.5 bg-white p-1.5 rounded-xl border border-[#F0D9A5] shadow-xs">
            <button
              type="button"
              onClick={() => setSaCount(Math.max(0, saCount - 1))}
              disabled={saCount === 0 || isCorrect}
              className="w-10 h-10 rounded-lg bg-[#FBF4E4] hover:bg-[#F5E6C4] disabled:opacity-40 text-[#8A4F09] flex items-center justify-center transition-colors"
              aria-label="Tolak satu Sa"
            >
              <Minus className="w-5 h-5" />
            </button>
            <span className="text-2xl font-extrabold text-[#14261D] w-8 text-center tabular-nums">
              {saCount}
            </span>
            <button
              type="button"
              onClick={() => setSaCount(Math.min(9, saCount + 1))}
              disabled={saCount >= 9 || isCorrect}
              className="w-10 h-10 rounded-lg bg-[#D98218] hover:bg-[#B86A0E] disabled:opacity-40 text-white flex items-center justify-center transition-colors"
              aria-label="Tambah satu Sa"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-wrap justify-center gap-2 max-w-[120px] min-h-[144px] content-start pt-1">
            {saCount === 0 ? (
              <span className="text-xs text-[#A88450] italic pt-10 text-center">
                Tekan + untuk tambah kubus 1
              </span>
            ) : (
              Array.from({ length: saCount }).map((_, i) => (
                <div
                  key={`sa-${i}`}
                  className="w-6 h-6 bg-[#E59226] rounded-md border-2 border-[#C2720D] shadow-xs"
                />
              ))
            )}
          </div>
        </div>
      </div>

      {/* Persamaan Hidup */}
      <div className="p-3 bg-white border border-[#E6E1D3] rounded-xl text-center text-sm font-bold text-[#263A30] tabular-nums">
        <span className="text-[#175580]">{puluhCount} Puluh ({puluhCount * 10})</span>
        <span className="mx-2 text-[#7D8C83]">+</span>
        <span className="text-[#8A4F09]">{saCount} Sa ({saCount})</span>
        <span className="mx-2 text-[#7D8C83]">=</span>
        <span className="text-[#0F5132] text-base font-extrabold">{currentValue}</span>
      </div>

      <div className="flex flex-col items-center gap-3">
        {!isCorrect ? (
          <div className="flex w-full gap-2.5">
            <Button
              type="button"
              onClick={() => {
                setPuluhCount(0);
                setSaCount(0);
                setShowFeedback(false);
              }}
              variant="outline"
              className="h-11 px-4 bg-white border-[#DDD8CB] text-[#4B5F53] hover:bg-[#F3F0E6] rounded-xl text-xs font-semibold"
            >
              <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Semula
            </Button>
            <Button
              type="button"
              onClick={handleCheck}
              className="flex-1 h-11 bg-[#0F5132] hover:bg-[#0B3F27] text-white font-semibold text-sm rounded-xl"
            >
              Semak Nombor {currentValue}
            </Button>
          </div>
        ) : (
          <div className="w-full px-5 py-3 bg-[#EBF4EE] border border-[#BBD9C6] rounded-xl flex items-center justify-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#0F5132]" />
            <span className="text-[#0F5132] font-bold text-sm">
              Tahniah! {targetNumber} ialah {Math.floor(targetNumber / 10)} Puluh dan{" "}
              {targetNumber % 10} Sa.
            </span>
          </div>
        )}

        {showFeedback && !isCorrect && (
          <p className="text-[#A62C2B] font-semibold text-sm text-center">
            Jumlah sekarang ialah {currentValue}. Cuba ubah bilangan rod Puluh atau kubus Sa supaya menjadi {targetNumber}!
          </p>
        )}
      </div>
    </div>
  );
}
