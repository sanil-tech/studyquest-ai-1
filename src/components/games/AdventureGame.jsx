// src/components/games/AdventureGame.jsx
// Multi-step adventure mission — progress through a story with varied challenges.
import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, XCircle, MapPin } from "lucide-react";

const safeJsonParse = (str, fallback = {}) => {
  if (!str) return fallback;
  if (typeof str === "object") return str;
  try { return JSON.parse(String(str).trim()); } catch { return fallback; }
};

export default function AdventureGame({ gameData, onComplete }) {
  const data = useMemo(() => safeJsonParse(gameData, {}), [gameData]);
  const title = data.title || "Misi Pengembaraan Suku";
  const steps = data.steps || [];

  const [currentStep, setCurrentStep] = useState(0);
  const [selected, setSelected] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [completedSteps, setCompletedSteps] = useState(0);

  const step = steps[currentStep];

  const handleAnswer = (option) => {
    if (showResult) return;
    setSelected(option);
    setShowResult(true);
    const newAttempts = attempts + 1;
    setAttempts(newAttempts);
    const isCorrect = option === step.answer;
    if (isCorrect) {
      setCorrect(correct + 1);
      setCompletedSteps(completedSteps + 1);
    }

    setTimeout(() => {
      if (currentStep < steps.length - 1) {
        setCurrentStep(currentStep + 1);
        setSelected(null);
        setShowResult(false);
      } else {
        const score = Math.round((correct + (isCorrect ? 1 : 0)) / newAttempts * 100);
        onComplete(Math.min(100, Math.max(0, score)));
      }
    }, 1200);
  };

  if (steps.length === 0) {
    return <div className="text-center py-8 text-stone-500 text-sm">Data misi tidak dijumpai.</div>;
  }

  return (
    <div className="space-y-5">
      {/* Adventure header */}
      <div className="bg-[#133E30] border border-[#1E5845] rounded-2xl p-4 text-center text-white">
        <p className="font-heading text-xl sm:text-2xl font-bold text-white">{title}</p>
        <p className="text-xs font-medium text-[#CFE2D7] mt-0.5 tabular-metric">
          Langkah {currentStep + 1} daripada {steps.length}
        </p>
      </div>

      {/* Journey path */}
      <div className="flex items-center justify-center gap-1.5">
        {steps.map((s, i) => (
          <div key={i} className="flex items-center">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center border text-xs font-bold tabular-metric transition-colors ${
                i < completedSteps
                  ? "bg-[#EDF4F0] border-[#133E30] text-[#133E30]"
                  : i === currentStep
                  ? "bg-[#133E30] border-[#133E30] text-white"
                  : "bg-white border-[#DEE3D8] text-[#586D65]"
              }`}
            >
              {i < completedSteps ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
            </div>
            {i < steps.length - 1 && (
              <div className={`w-4 h-0.5 ${i < completedSteps ? "bg-[#133E30]" : "bg-[#DEE3D8]"}`} />
            )}
          </div>
        ))}
      </div>

      {/* Current challenge */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="bg-white rounded-2xl p-5 border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)]"
        >
          {/* Step narrative */}
          {step.narrative && (
            <div className="bg-[#EDF4F0] rounded-xl p-3 mb-4 border border-[#D4E2DA] flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#133E30] mt-0.5 shrink-0" />
              <p className="text-xs font-medium text-[#133E30]">{step.narrative}</p>
            </div>
          )}

          {/* Question */}
          <p className="font-heading text-base font-bold text-[#10261F] text-center mb-4">{step.question || step.prompt}</p>

          {/* Options */}
          <div className="grid grid-cols-1 gap-2.5">
            {(step.options || []).map((option, i) => {
              const isSelected = selected === option;
              const isCorrect = option === step.answer;
              let cls = "bg-[#F7F8F4] border-[#DEE3D8] text-[#10261F] hover:border-[#133E30] hover:bg-[#EFF4F0]";
              if (showResult) {
                if (isCorrect) cls = "bg-[#EDF4F0] border-[#133E30] text-[#133E30] font-bold";
                else if (isSelected) cls = "bg-rose-50 border-rose-300 text-rose-700";
                else cls = "bg-[#F7F8F4] border-[#DEE3D8] text-[#637870] opacity-60";
              }
              return (
                <button
                  key={i}
                  onClick={() => handleAnswer(option)}
                  disabled={showResult}
                  className={`p-3.5 rounded-xl border text-sm font-semibold transition-colors ${cls}`}
                >
                  {option}
                </button>
              );
            })}
          </div>

          {showResult && (
            <div className="mt-3 flex items-center justify-center gap-1.5">
              {selected === step.answer ? (
                <span className="text-xs font-semibold text-[#133E30] flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Hebat! Teruskan misi.
                </span>
              ) : (
                <span className="text-xs font-semibold text-rose-700 flex items-center gap-1">
                  <XCircle className="w-4 h-4" /> Cuba lagi! Jawapan: {step.answer}
                </span>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <p className="text-center text-xs text-[#586D65] font-medium">
        Selesaikan setiap langkah untuk menamatkan misi.
      </p>
    </div>
  );
}