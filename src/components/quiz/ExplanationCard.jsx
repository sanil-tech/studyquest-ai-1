// src/components/quiz/ExplanationCard.jsx
import React from "react";
import { Sparkles, Lightbulb, BookOpen } from "lucide-react";
import { motion } from "framer-motion";

export default function ExplanationCard({ explanationDetails, isCorrect }) {
  if (!explanationDetails) return null;

  const { concept, explanation_markdown, analogy, example } = explanationDetails;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`p-5 rounded-2xl border space-y-3.5 ${
        isCorrect
          ? "bg-[#EDF4F0] border-[#D4E2DA] text-[#10261F]"
          : "bg-amber-50 border-amber-200 text-[#10261F]"
      }`}
    >
      {/* Concept Header */}
      <div className="flex items-center gap-2 border-b border-[#DEE3D8] pb-2.5">
        <Sparkles className={`w-4 h-4 ${isCorrect ? "text-[#133E30]" : "text-[#D97706]"}`} />
        <span className={`text-xs font-bold ${isCorrect ? "text-[#133E30]" : "text-[#B45309]"}`}>
          Penjelasan Konsep: {concept || "Utama"}
        </span>
      </div>

      {/* Main Explanation Markdown */}
      {explanation_markdown && (
        <p className="text-xs sm:text-sm font-medium leading-relaxed text-[#3C544B]">
          {explanation_markdown}
        </p>
      )}

      {/* Analogy Box */}
      {analogy && (
        <div className="p-3.5 bg-white rounded-xl border border-[#DEE3D8] flex items-start gap-2.5">
          <Lightbulb className="w-4 h-4 text-[#D97706] flex-shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="text-[11px] font-bold text-[#B45309] block">Analogi Mudah</span>
            <p className="text-xs text-[#3C544B] leading-normal">{analogy}</p>
          </div>
        </div>
      )}

      {/* Concrete Example */}
      {example && (
        <div className="p-3 bg-white rounded-xl border border-[#DEE3D8] flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-[#133E30] flex-shrink-0" />
          <p className="text-xs font-semibold text-[#10261F]">Contoh: {example}</p>
        </div>
      )}
    </motion.div>
  );
}
