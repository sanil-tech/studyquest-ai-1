// src/components/widgets/QuizWheelWidget.jsx
// Roda Cabaran Interaktif Berwarna-warni (SVG Roda Sebenar + Suara Guru + Mesra Tahun 1)

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, RotateCw, Sparkles } from "lucide-react";
import confetti from "canvas-confetti";
import TeacherVoiceButton from "@/components/lesson/TeacherVoiceButton";

const WHEEL_COLORS = [
  "#2F9E66",
  "#F5B82E",
  "#3B93C9",
  "#E86F51",
  "#7B6BD6",
  "#1E8E7E"
];

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad)
  };
}

function buildWedgePath(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? 0 : 1;
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

export default function QuizWheelWidget({
  payload = {},
  instruction = "Pusing roda berwarna untuk mendapatkan soalan cabaran!",
  studentName = "Adik",
  ageTier,
  onComplete = () => {},
  isCompleted = false,
  onMistake = () => {}
}) {
  const questionsList = Array.isArray(payload.questions)
    ? payload.questions.filter(
        (q) => q && (q.question || q.stem) && Array.isArray(q.options) && q.options.length >= 2
      )
    : [];

  const wedgeCount = Math.max(questionsList.length, 4);
  const wedgeAngle = 360 / wedgeCount;

  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [hasSpun, setHasSpun] = useState(false);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [solvedSet, setSolvedSet] = useState(new Set());

  if (questionsList.length === 0) {
    return (
      <div className="p-5 bg-[#FAF8F2] border border-[#E5DFD0] rounded-2xl space-y-3 text-left">
        <h4 className="text-sm sm:text-base font-bold text-[#14261D]">
          Roda Cabaran Matematik
        </h4>
        <p className="text-sm text-[#5C6F64]">
          Soalan Roda Cabaran belum diisi untuk subtopik ini. Sila lengkapkan soalan pada tab Latihan dalam Editor Pelajaran atau jana semula draf.
        </p>
        {!isCompleted && (
          <Button
            type="button"
            onClick={onComplete}
            className="h-10 px-4 rounded-xl font-semibold text-xs bg-[#0F5132] hover:bg-[#0B3F27] text-white"
          >
            Teruskan ke Tahap Seterusnya
          </Button>
        )}
      </div>
    );
  }

  const handleSpinWheel = () => {
    if (spinning) return;
    setSpinning(true);
    setSubmitted(false);
    setSelectedOpt(null);

    // Pilih soalan yang belum dijawab dahulu supaya tidak berulang
    const unsolvedIndices = questionsList
      .map((_, i) => i)
      .filter((i) => !solvedSet.has(i));
    const pool = unsolvedIndices.length > 0 ? unsolvedIndices : questionsList.map((_, i) => i);
    const chosenIdx = pool[Math.floor(Math.random() * pool.length)];

    // Putar sekurang-kurangnya 3 pusingan penuh supaya mendarat di baji chosenIdx di bahagian atas
    const targetCenter = chosenIdx * wedgeAngle + wedgeAngle / 2;
    const neededMod = (360 - targetCenter + 360) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const delta = ((neededMod - currentMod + 360) % 360) + 360 * 3;
    setRotation((prev) => prev + delta);

    setTimeout(() => {
      setActiveQuestionIdx(chosenIdx);
      setSpinning(false);
      setHasSpun(true);
    }, 1150);
  };

  const currentQ = questionsList[activeQuestionIdx] || questionsList[0];
  const currentQuestionText = currentQ?.question || currentQ?.stem || "";
  const isAllSolved = solvedSet.size >= questionsList.length;

  const handleSubmitAnswer = () => {
    if (selectedOpt === null || !currentQ) return;
    setSubmitted(true);

    if (selectedOpt === (currentQ.correct_index ?? 0)) {
      const nextSolved = new Set([...solvedSet, activeQuestionIdx]);
      setSolvedSet(nextSolved);
      confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
      if (nextSolved.size >= questionsList.length) {
        onComplete();
      }
    } else {
      onMistake();
    }
  };

  const optionsSpoken = (currentQ?.options || [])
    .map((opt, idx) => `Pilihan ${String.fromCharCode(65 + idx)}: ${opt}`)
    .join(". ");

  return (
    <div className="p-4 sm:p-5 bg-[#FAF8F2] border border-[#E5DFD0] rounded-2xl space-y-5 text-left">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EAE5D8]">
        <div>
          <h4 className="text-sm sm:text-base font-bold text-[#14261D]">
            Roda Cabaran Matematik
          </h4>
          <p className="text-xs text-[#5C6F64] mt-0.5">
            {payload.instruction || instruction}
          </p>
        </div>
        <span className="text-xs font-bold text-[#0F5132] tabular-nums">
          {solvedSet.size} / {questionsList.length} Selesai
        </span>
      </div>

      {/* Kawasan Roda SVG Berwarna */}
      <div className="p-5 bg-white border border-[#E6E1D3] rounded-2xl flex flex-col items-center gap-4">
        <div className="relative w-48 h-48 sm:w-52 sm:h-52 flex items-center justify-center">
          {/* Penunjuk atas */}
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 z-20">
            <svg width="26" height="24" viewBox="0 0 26 24" aria-hidden="true">
              <polygon
                points="13,22 2,2 24,2"
                fill="#0F5132"
                stroke="#FFFFFF"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Roda berputar */}
          <svg
            viewBox="0 0 200 200"
            className="w-full h-full drop-shadow-md"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: "transform 1.15s cubic-bezier(0.22, 1, 0.36, 1)"
            }}
          >
            {Array.from({ length: wedgeCount }).map((_, idx) => {
              const startAngle = idx * wedgeAngle;
              const endAngle = (idx + 1) * wedgeAngle;
              const midAngle = startAngle + wedgeAngle / 2;
              const labelPos = polarToCartesian(100, 100, 62, midAngle);
              const qNumber = (idx % questionsList.length) + 1;
              const isSolved = solvedSet.has(idx % questionsList.length);

              return (
                <g key={idx}>
                  <path
                    d={buildWedgePath(100, 100, 94, startAngle, endAngle)}
                    fill={WHEEL_COLORS[idx % WHEEL_COLORS.length]}
                    stroke="#FFFFFF"
                    strokeWidth="3"
                  />
                  <text
                    x={labelPos.x}
                    y={labelPos.y + 5}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="16"
                    fontWeight="800"
                  >
                    {isSolved ? "✓" : `#${qNumber}`}
                  </text>
                </g>
              );
            })}
            <circle cx="100" cy="100" r="22" fill="#FFFFFF" stroke="#0F5132" strokeWidth="4" />
            <circle cx="100" cy="100" r="8" fill="#0F5132" />
          </svg>
        </div>

        <Button
          type="button"
          onClick={handleSpinWheel}
          disabled={spinning}
          className="h-12 px-6 bg-[#0F5132] hover:bg-[#0B3F27] text-white font-bold text-sm rounded-xl flex items-center gap-2 transition-colors"
        >
          <RotateCw className={`w-4 h-4 ${spinning ? "animate-spin" : ""}`} />
          {spinning
            ? "Roda Sedang Berputar..."
            : hasSpun
            ? "Pusing Roda Lagi"
            : "Pusing Roda Cabaran"}
        </Button>
      </div>

      {/* Kad Soalan Aktif */}
      {hasSpun && currentQ && (
        <div className="p-4 sm:p-5 bg-white border border-[#E6E1D3] rounded-2xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#9A5518]">
              Soalan Cabaran #{activeQuestionIdx + 1}
            </span>
            <TeacherVoiceButton
              clipId={`wheel-q-${activeQuestionIdx}`}
              text={`${currentQuestionText}. ${optionsSpoken}`}
              studentName={studentName}
              ageTierId={ageTier?.id || "early_primary"}
              mode="quiz"
              label="Dengar Soalan"
            />
          </div>

          <h4 className="text-base sm:text-lg font-bold text-[#14261D] leading-snug">
            {currentQuestionText}
          </h4>

          <div className="grid grid-cols-1 gap-2.5">
            {(currentQ.options || []).map((opt, oI) => {
              const isSelected = selectedOpt === oI;
              const isCorrect = oI === (currentQ.correct_index ?? 0);
              const letter = String.fromCharCode(65 + oI);

              let btnStyle =
                "bg-[#FAF8F2] border-[#E4E0D4] text-[#1E3128] hover:border-[#0F5132] hover:bg-white";
              if (submitted) {
                if (isCorrect) {
                  btnStyle = "bg-[#EBF4EE] border-[#0F5132] text-[#0F5132] font-bold";
                } else if (isSelected) {
                  btnStyle = "bg-[#FDF2F2] border-[#C94A4A] text-[#9C2B2B]";
                }
              } else if (isSelected) {
                btnStyle = "bg-[#0F5132] border-[#0F5132] text-white font-bold";
              }

              return (
                <button
                  key={oI}
                  type="button"
                  onClick={() => !submitted && setSelectedOpt(oI)}
                  disabled={submitted}
                  className={`w-full min-h-[50px] px-4 py-3 rounded-xl border text-sm sm:text-base font-semibold text-left transition-colors flex items-center justify-between gap-3 ${btnStyle}`}
                >
                  <span>
                    <strong className="mr-2">{letter}.</strong>
                    {opt}
                  </span>
                  {submitted && isCorrect && (
                    <CheckCircle2 className="w-5 h-5 text-[#0F5132] shrink-0" />
                  )}
                  {submitted && isSelected && !isCorrect && (
                    <XCircle className="w-5 h-5 text-[#C94A4A] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {!submitted ? (
            <Button
              type="button"
              onClick={handleSubmitAnswer}
              disabled={selectedOpt === null}
              className="w-full h-11 bg-[#0F5132] hover:bg-[#0B3F27] disabled:opacity-45 text-white font-semibold text-sm rounded-xl"
            >
              Semak Jawapan
            </Button>
          ) : (
            <div className="p-3.5 bg-[#F4F8F5] border border-[#D4E6DA] rounded-xl text-sm text-[#173B28] space-y-1">
              <span className="text-xs font-bold text-[#0F5132] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Penerangan
              </span>
              <p className="leading-relaxed">{currentQ.explanation}</p>
            </div>
          )}
        </div>
      )}

      {/* Butang selesai apabila sekurang-kurangnya 1 soalan dijawab betul */}
      {(isAllSolved || isCompleted || (submitted && selectedOpt === (currentQ.correct_index ?? 0))) && (
        <Button
          type="button"
          onClick={onComplete}
          className="w-full h-12 rounded-xl font-semibold text-sm bg-[#0F5132] hover:bg-[#0B3F27] text-white transition-colors"
        >
          {isAllSolved || isCompleted
            ? "Syabas! Cabaran Roda Selesai"
            : "Teruskan ke Tahap Seterusnya"}
        </Button>
      )}
    </div>
  );
}
