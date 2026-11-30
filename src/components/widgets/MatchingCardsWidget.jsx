// src/components/widgets/MatchingCardsWidget.jsx
// Interactive Matching Cards EduGame Widget (shuffled right column, Botanical Ivory theme)

import React, { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { RefreshCcw, CheckCircle2 } from "lucide-react";
import confetti from "canvas-confetti";

export default function MatchingCardsWidget({
  payload = {},
  instruction = "Padankan kad sebelah kiri dengan jawapan yang betul di sebelah kanan.",
  onComplete = () => {},
  isCompleted = false,
  onMistake = () => {}
}) {
  const pairs = useMemo(
    () =>
      payload.pairs && payload.pairs.length > 0
        ? payload.pairs
        : [
            { left: "50 sen", right: "Duit syiling emas bernilai 50 sen" },
            { left: "RM1", right: "Wang kertas berwarna biru" },
            { left: "RM5", right: "Wang kertas berwarna hijau" }
          ],
    [payload.pairs]
  );

  // Deterministic non-trivial shuffle for the right column so answers never align 1-to-1
  const rightOrder = useMemo(() => {
    const indices = pairs.map((_, idx) => idx);
    if (indices.length <= 1) return indices;
    const rotated = [...indices.slice(1), indices[0]];
    if (rotated.length >= 4) {
      const tmp = rotated[1];
      rotated[1] = rotated[rotated.length - 1];
      rotated[rotated.length - 1] = tmp;
    }
    return rotated;
  }, [pairs]);

  const [selectedLeftIdx, setSelectedLeftIdx] = useState(null);
  const [matchedIndices, setMatchedIndices] = useState([]);
  const [feedback, setFeedback] = useState(null);

  const handleLeftSelect = (idx) => {
    if (matchedIndices.includes(idx)) return;
    setSelectedLeftIdx(idx);
    setFeedback(null);
  };

  const handleRightSelect = (originalRightIdx) => {
    if (matchedIndices.includes(originalRightIdx)) return;
    if (selectedLeftIdx === null) {
      setFeedback({ type: "warning", message: "Pilih satu kad di sebelah kiri dahulu." });
      return;
    }

    if (selectedLeftIdx === originalRightIdx) {
      const newMatched = [...matchedIndices, originalRightIdx];
      setMatchedIndices(newMatched);
      setSelectedLeftIdx(null);
      setFeedback({ type: "success", message: "Padanan tepat! Teruskan." });

      if (newMatched.length === pairs.length) {
        confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
        onComplete();
      }
    } else {
      setFeedback({ type: "error", message: "Padanan kurang tepat. Cuba semak semula." });
      onMistake();
      setSelectedLeftIdx(null);
    }
  };

  const handleReset = () => {
    setMatchedIndices([]);
    setSelectedLeftIdx(null);
    setFeedback(null);
  };

  const isAllMatched = matchedIndices.length === pairs.length;

  return (
    <div className="p-5 bg-[#FDFCF8] border border-[#E2DED2] rounded-2xl space-y-4 text-left">
      <div className="flex items-center justify-between border-b border-[#EAE6DA] pb-3">
        <h4 className="text-sm font-bold text-[#14261D]">Aktiviti Padanan Kad</h4>
        <span className="text-xs font-semibold text-[#4B5F53] tabular-nums">
          {matchedIndices.length} / {pairs.length} padan
        </span>
      </div>

      <p className="text-sm text-[#3A4D43] font-medium">
        {payload.instruction || instruction}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <span className="text-xs font-semibold text-[#5C6F64] block">
            1. Pilih Kad Kiri
          </span>
          {pairs.map((p, idx) => {
            const isMatched = matchedIndices.includes(idx);
            const isSelected = selectedLeftIdx === idx;

            return (
              <button
                key={`L-${idx}`}
                type="button"
                onClick={() => handleLeftSelect(idx)}
                disabled={isMatched}
                className={`w-full min-h-[44px] px-4 py-3 text-sm font-semibold rounded-xl border transition-all text-left flex items-center justify-between ${
                  isMatched
                    ? "bg-[#EBF4EE] border-[#BBD9C6] text-[#0F5132] opacity-70 cursor-not-allowed"
                    : isSelected
                    ? "bg-[#0F5132] border-[#0F5132] text-white shadow-sm"
                    : "bg-white border-[#DDD8CB] text-[#14261D] hover:border-[#0F5132]"
                }`}
              >
                <span>{p.left}</span>
                {isMatched && <CheckCircle2 className="w-4 h-4 text-[#0F5132] shrink-0" />}
              </button>
            );
          })}
        </div>

        <div className="space-y-2">
          <span className="text-xs font-semibold text-[#5C6F64] block">
            2. Pilih Pasangan Kanan
          </span>
          {rightOrder.map((origIdx) => {
            const p = pairs[origIdx];
            const isMatched = matchedIndices.includes(origIdx);

            return (
              <button
                key={`R-${origIdx}`}
                type="button"
                onClick={() => handleRightSelect(origIdx)}
                disabled={isMatched}
                className={`w-full min-h-[44px] px-4 py-3 text-sm font-medium rounded-xl border transition-all text-left flex items-center justify-between ${
                  isMatched
                    ? "bg-[#EBF4EE] border-[#BBD9C6] text-[#0F5132] opacity-70 cursor-not-allowed"
                    : "bg-white border-[#DDD8CB] text-[#14261D] hover:border-[#C26A2D]"
                }`}
              >
                <span>{p.right}</span>
                {isMatched && <CheckCircle2 className="w-4 h-4 text-[#0F5132] shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {feedback && (
        <div
          className={`px-4 py-3 rounded-xl border text-xs font-semibold ${
            feedback.type === "success"
              ? "bg-[#EBF4EE] border-[#BBD9C6] text-[#0F5132]"
              : feedback.type === "error"
              ? "bg-[#FDF2F2] border-[#F5C6C6] text-[#A62C2B]"
              : "bg-[#FDF6EA] border-[#ECCFA0] text-[#8F5312]"
          }`}
        >
          {feedback.message}
        </div>
      )}

      <div className="flex gap-2.5 pt-2">
        <Button
          type="button"
          onClick={handleReset}
          variant="outline"
          className="px-4 h-11 bg-white border-[#DDD8CB] text-[#4B5F53] hover:bg-[#F3F0E6] rounded-xl text-xs font-semibold"
        >
          <RefreshCcw className="w-3.5 h-3.5 mr-1.5" /> Mula Semula
        </Button>

        <Button
          type="button"
          onClick={onComplete}
          className={`flex-1 h-11 rounded-xl font-semibold text-sm transition-all ${
            isAllMatched || isCompleted
              ? "bg-[#0F5132] hover:bg-[#0B3F27] text-white"
              : "bg-[#1F3A2E] hover:bg-[#162B21] text-white"
          }`}
        >
          {isAllMatched || isCompleted ? "Aktiviti Selesai" : "Sahkan & Teruskan"}
        </Button>
      </div>
    </div>
  );
}
