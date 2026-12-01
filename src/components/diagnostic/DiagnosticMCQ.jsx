import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RotateCw } from "lucide-react";
import { useDiagnosticAudio } from "@/hooks/useDiagnosticAudio";

export default function DiagnosticMCQ({ question, questionNumber, totalQuestions, onAnswerNext }) {
  const [selected, setSelected] = useState(null);
  const [showResult, setShowResult] = useState(false);

  // Auto-play so non-readers hear the question immediately
  const { audioUrl, loading: loadingAudio, playAudio } = useDiagnosticAudio(question.id, question.question, true);

  const handleSelect = (option) => {
    if (showResult) return;
    setSelected(option);
    setShowResult(true);
  };

  const handleNext = () => {
    const isCorrect = selected === question.correct;
    onAnswerNext(isCorrect);
    setSelected(null);
    setShowResult(false);
  };

  const getOptionStyle = (option) => {
    if (!showResult) {
      return selected === option
        ? "bg-[#133E30] text-white border-[#133E30]"
        : "bg-white text-[#10261F] border-[#DEE3D8] hover:bg-[#EFF4F0] hover:border-[#133E30]/50";
    }
    if (option === question.correct) {
      return "bg-[#EDF4F0] text-[#133E30] border-[#133E30]";
    }
    if (option === selected && option !== question.correct) {
      return "bg-rose-50 text-rose-700 border-rose-300";
    }
    return "bg-[#F7F8F4] text-[#637870] border-[#DEE3D8] opacity-60";
  };

  return (
    <motion.div
      key={question.id}
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Progress dots */}
      <div className="flex items-center justify-center gap-1.5">
        {Array.from({ length: totalQuestions }).map((_, i) => (
          <div
            key={i}
            className={`h-2 rounded-full transition-all duration-300 ${
              i < questionNumber ? "bg-[#133E30] w-8" : i === questionNumber - 1 ? "bg-[#F59E0B] w-8" : "bg-[#DEE3D8] w-4"
            }`}
          />
        ))}
      </div>

      <p className="text-center text-xs font-semibold text-[#586D65] tabular-metric">
        Soalan {questionNumber} / {totalQuestions}
      </p>

      {/* Question text + display */}
      <div className="text-center space-y-3 py-2">
        <p className="font-heading text-lg sm:text-xl font-bold text-[#10261F]">{question.question}</p>
        {question.display && (
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="font-heading text-5xl sm:text-6xl font-bold text-[#133E30] py-5 min-h-[100px] flex items-center justify-center bg-[#F7F8F4] border border-[#DEE3D8] rounded-2xl"
          >
            {question.display}
          </motion.div>
        )}
      </div>

      {/* Replay button */}
      <div className="flex items-center justify-center">
        {loadingAudio ? (
          <div className="flex items-center gap-2 text-xs font-semibold text-[#586D65]">
            <div className="w-4 h-4 border-2 border-[#D4E2DA] border-t-[#133E30] rounded-full animate-spin" />
            Sediakan suara...
          </div>
        ) : audioUrl ? (
          <button
            onClick={playAudio}
            className="flex items-center gap-2 bg-[#EDF4F0] border border-[#D4E2DA] hover:bg-[#E1ECE6] text-[#133E30] font-semibold px-4 py-2 rounded-xl text-sm transition-colors whitespace-nowrap"
          >
            <RotateCw className="w-4 h-4" /> Dengar Lagi
          </button>
        ) : null}
      </div>

      {/* Options */}
      <div className="grid grid-cols-2 gap-3">
        {question.options.map((option, i) => (
          <motion.button
            key={i}
            onClick={() => handleSelect(option)}
            disabled={showResult}
            whileTap={{ scale: 0.98 }}
            className={`p-4 sm:p-5 rounded-xl border-2 font-bold text-lg sm:text-xl transition-colors ${getOptionStyle(option)}`}
          >
            {option}
          </motion.button>
        ))}
      </div>

      {/* Feedback + Next */}
      <AnimatePresence>
        {showResult && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <div className={`p-3.5 rounded-xl text-center font-semibold text-sm border ${
              selected === question.correct
                ? "bg-[#EDF4F0] text-[#133E30] border-[#D4E2DA]"
                : "bg-amber-50 text-[#92400E] border-amber-200"
            }`}>
              {selected === question.correct ? "Hebat! Tepat sekali." : "Cuba lagi, kamu semakin baik."}
            </div>
            <button
              onClick={handleNext}
              className="w-full py-3.5 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-base rounded-xl transition-colors"
            >
              Seterusnya →
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}