// src/components/widgets/MatchingCardsWidget.jsx
// Papan Padanan Kad Mesra Kanak-kanak (Tema Cerah Botanical Ivory dengan Penanda Berwarna)

import React, { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { RefreshCcw, CheckCircle2, Sparkles } from "lucide-react";
import confetti from "canvas-confetti";

const PAIR_ACCENTS = [
  "bg-[#2B7CB3]",
  "bg-[#D98218]",
  "bg-[#0F5132]",
  "bg-[#C94469]",
  "bg-[#7B6BD6]"
];

export default function MatchingCardsWidget({
  payload = {},
  instruction = "Ketik satu kad di sebelah kiri, kemudian ketik jawapannya di sebelah kanan.",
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
      setFeedback({ type: "warning", message: "Ketik satu kad di lajur kiri dahulu." });
      return;
    }

    if (selectedLeftIdx === originalRightIdx) {
      const newMatched = [...matchedIndices, originalRightIdx];
      setMatchedIndices(newMatched);
      setSelectedLeftIdx(null);
      setFeedback({ type: "success", message: "Padanan tepat! Bagus sekali." });

      if (newMatched.length === pairs.length) {
        confetti({ particleCount: 70, spread: 65, origin: { y: 0.6 } });
        onComplete();
      }
    } else {
      setFeedback({ type: "error", message: "Belum tepat. Cuba semak pasangan lain." });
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
    <div className="p-4 sm:p-5 bg-[#FAF8F2] border border-[#E5DFD0] rounded-2xl space-y-4 text-left">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE5D8] pb-3">
        <div>
          <h4 className="text-sm sm:text-base font-bold text-[#14261D]">
            Papan Padanan Kad
          </h4>
          <p className="text-xs text-[#5C6F64] mt-0.5">
            {payload.instruction || instruction}
          </p>
        </div>
        <span className="text-xs font-bold text-[#0F5132] tabular-nums">
          {matchedIndices.length} / {pairs.length} Padan
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#3A4D43]">
            <span className="w-5 h-5 rounded-md bg-[#0F5132] text-white flex items-center justify-center text-[11px]">
              1
            </span>
            <span>Pilih Kad Kiri</span>
          </div>
          {pairs.map((p, idx) => {
            const isMatched = matchedIndices.includes(idx);
            const isSelected = selectedLeftIdx === idx;
            const dotColor = PAIR_ACCENTS[idx % PAIR_ACCENTS.length];

            return (
              <button
                key={`L-${idx}`}
                type="button"
                onClick={() => handleLeftSelect(idx)}
                disabled={isMatched}
                className={`w-full min-h-[52px] px-4 py-3 text-sm sm:text-base font-bold rounded-xl border-2 transition-all text-left flex items-center justify-between gap-2.5 ${
                  isMatched
                    ? "bg-[#EBF4EE] border-[#BBD9C6] text-[#0F5132] opacity-80 cursor-not-allowed"
                    : isSelected
                    ? "bg-[#0F5132] border-[#0F5132] text-white shadow-sm ring-4 ring-[#0F5132]/15"
                    : "bg-white border-[#DDD8CB] text-[#14261D] hover:border-[#0F5132]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span
                    className={`w-3 h-3 rounded-full shrink-0 ${
                      isSelected ? "bg-white" : dotColor
                    }`}
                  />
                  <span>{p.left}</span>
                </span>
                {isMatched && <CheckCircle2 className="w-4 h-4 text-[#0F5132] shrink-0" />}
              </button>
            );
          })}
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#3A4D43]">
            <span className="w-5 h-5 rounded-md bg-[#C27814] text-white flex items-center justify-center text-[11px]">
              2
            </span>
            <span>Pilih Pasangan Kanan</span>
          </div>
          {rightOrder.map((origIdx) => {
            const p = pairs[origIdx];
            const isMatched = matchedIndices.includes(origIdx);

            return (
              <button
                key={`R-${origIdx}`}
                type="button"
                onClick={() => handleRightSelect(origIdx)}
                disabled={isMatched}
                className={`w-full min-h-[52px] px-4 py-3 text-sm sm:text-base font-semibold rounded-xl border-2 transition-all text-left flex items-center justify-between gap-2.5 ${
                  isMatched
                    ? "bg-[#EBF4EE] border-[#BBD9C6] text-[#0F5132] opacity-80 cursor-not-allowed"
                    : selectedLeftIdx !== null
                    ? "bg-[#FEF8E8] border-[#ECCE8A] text-[#14261D] hover:border-[#C27814]"
                    : "bg-white border-[#DDD8CB] text-[#14261D] hover:border-[#C27814]"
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
          className={`px-4 py-3 rounded-xl border text-sm font-semibold flex items-center gap-2 ${
            feedback.type === "success"
              ? "bg-[#EBF4EE] border-[#BBD9C6] text-[#0F5132]"
              : feedback.type === "error"
              ? "bg-[#FDF2F2] border-[#F5C6C6] text-[#A62C2B]"
              : "bg-[#FEF7E6] border-[#ECCFA0] text-[#8F5312]"
          }`}
        >
          {feedback.type === "success" && <Sparkles className="w-4 h-4 shrink-0" />}
          <span>{feedback.message}</span>
        </div>
      )}

      <div className="flex gap-2.5 pt-1">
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
          disabled={!isAllMatched && !isCompleted}
          className="flex-1 h-11 rounded-xl font-semibold text-sm bg-[#0F5132] hover:bg-[#0B3F27] disabled:opacity-45 text-white transition-colors"
        >
          {isAllMatched || isCompleted
            ? "Syabas! Semua Kad Dipadankan"
            : `Padankan Semua (${matchedIndices.length}/${pairs.length})`}
        </Button>
      </div>
    </div>
  );
}
