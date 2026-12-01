// src/components/quiz/QuizResult.jsx
// Phase 6.1: Enhanced StudyQuest AI Quiz Feedback Engine & QuizResult Card

import React, { useEffect, useState } from "react";
import { Trophy, Leaf, Coins, RotateCcw, ArrowRight, CheckCircle2, XCircle, ChevronDown, ChevronUp, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";

export default function QuizResult({
  submissionResult,
  isAdaptive = false,
  score: fallbackScore = 0,
  totalQuestions: fallbackTotal = 1,
  rewardXp: fallbackXp = 0,
  rewardCoins: fallbackCoins = 0,
  completionMessage,
  onRetry,
  onContinue
}) {
  const [showReview, setShowReview] = useState(false);

  const percentage = submissionResult?.score_percentage ?? Math.round((fallbackScore / Math.max(1, fallbackTotal)) * 100);
  const correctCount = submissionResult?.correct_count ?? fallbackScore;
  const totalQuestions = submissionResult?.total_questions ?? fallbackTotal;
  const xpEarned = submissionResult?.xp_earned ?? fallbackXp;
  const coinsEarned = submissionResult?.coins_earned ?? fallbackCoins;
  const isPassed = submissionResult?.passed ?? (percentage >= 70);
  const feedbackList = submissionResult?.feedback || [];
  const masteryUpdate = submissionResult?.mastery_update || null;
  const detailedResults = submissionResult?.detailed_results || [];

  const wrongFeedback = feedbackList.filter((f) => f.result === "wrong");

  useEffect(() => {
    if (isPassed) {
      confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } });
    }
  }, [isPassed]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white border border-[#DEE3D8] rounded-2xl p-6 sm:p-8 shadow-sm space-y-6 max-w-md mx-auto text-left text-[#10261F]"
    >
      {/* Badge Trophy / AI Companion */}
      <div className="w-16 h-16 mx-auto rounded-2xl bg-[#133E30] border border-[#1E5845] flex items-center justify-center">
        {isAdaptive ? (
          <span className="text-3xl">🧠</span>
        ) : (
          <Trophy className={`w-8 h-8 ${isPassed ? "text-[#FBBF24]" : "text-[#D6E5DD]"}`} />
        )}
      </div>

      {/* A) SCORE & TITLE CARD */}
      <div className="space-y-1 text-center">
        <h2 className="font-heading text-xl font-bold text-[#10261F]">
          {isAdaptive
            ? "Misi AI Personal Selesai"
            : isPassed
            ? "Misi Berjaya"
            : "Teruskan Usaha"}
        </h2>
        <p className="text-xs sm:text-sm text-[#586D65] leading-relaxed">
          {isAdaptive
            ? "Suku menyediakan latihan ini berdasarkan perkara yang kamu perlu kuasai."
            : completionMessage || `Skor Anda: ${correctCount} daripada ${totalQuestions} soalan betul.`}
        </p>
        <div className="text-4xl font-heading font-bold text-[#133E30] pt-2 tabular-metric">
          {percentage}%
        </div>
      </div>

      {/* REWARDS CARD */}
      <div className="bg-[#F7F8F4] rounded-xl p-3.5 border border-[#DEE3D8] grid grid-cols-2 gap-3 text-center">
        <div className="flex items-center justify-center gap-2 p-2.5 bg-[#EDF4F0] rounded-lg border border-[#D4E2DA]">
          <Leaf className="w-4 h-4 text-[#133E30]" />
          <span className="font-bold text-sm text-[#133E30] tabular-metric">+{xpEarned} XP</span>
        </div>
        <div className="flex items-center justify-center gap-2 p-2.5 bg-amber-50 rounded-lg border border-amber-200">
          <Coins className="w-4 h-4 text-[#D97706]" />
          <span className="font-bold text-sm text-[#B45309] tabular-metric">+{coinsEarned} Syiling</span>
        </div>
      </div>

      {/* B) SUKU AI FEEDBACK CARD (Mistakes & Misconception Analysis) */}
      {wrongFeedback.length > 0 && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="text-xl">🐢</span>
            <div>
              <h3 className="text-xs font-bold text-rose-800">
                Maklum Balas Suku AI Coach
              </h3>
              <p className="text-xs text-rose-700">
                Suku jumpa beberapa perkara untuk diperbaiki:
              </p>
            </div>
          </div>

          <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
            {wrongFeedback.map((item, idx) => (
              <div key={idx} className="p-3 bg-white rounded-xl border border-rose-200 text-xs space-y-1.5">
                <div className="font-bold text-rose-800 flex items-center gap-1.5">
                  <XCircle className="w-3.5 h-3.5 text-rose-700 shrink-0" />
                  <span>Konsep: {item.concept}</span>
                </div>
                <p className="text-xs text-[#3C544B] leading-relaxed">
                  <strong className="text-[#10261F]">Apa yang berlaku:</strong> {item.explanation}
                </p>
                {item.misconception_target && (
                  <p className="text-xs text-[#B45309] leading-relaxed">
                    <strong>Kesilapan biasa:</strong> {item.misconception_target}
                  </p>
                )}
                {item.recommendation && (
                  <p className="text-xs text-[#133E30] font-medium leading-relaxed pt-1 border-t border-[#DEE3D8]">
                    <strong>Cadangan Suku:</strong> {item.recommendation}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* C) MASTERY PROGRESS CARD */}
      {masteryUpdate && (
        <div className="bg-[#EDF4F0] border border-[#D4E2DA] rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-[#133E30] flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-[#133E30]" />
              <span>Perkembangan Kamu</span>
            </h3>
            <span className="text-xs font-semibold text-[#B45309]">
              {masteryUpdate.change}
            </span>
          </div>

          <div className="flex items-center justify-between text-xs font-semibold pt-1">
            <span className="text-[#586D65]">Penguasaan</span>
            <span className="text-[#10261F] tabular-metric">{masteryUpdate.previous_score}% → {masteryUpdate.new_score}%</span>
          </div>

          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-[#586D65]">Tahap (TP)</span>
            <span className="text-[#133E30] tabular-metric">{masteryUpdate.tp_before} → {masteryUpdate.tp_after}</span>
          </div>
        </div>
      )}

      {/* DETAILED QUESTION REVIEW TOGGLE */}
      {detailedResults.length > 0 && (
        <div className="text-left space-y-2 pt-2 border-t border-[#DEE3D8]">
          <button
            onClick={() => setShowReview(!showReview)}
            className="w-full py-2.5 px-3.5 bg-[#F7F8F4] hover:bg-[#EFF4F0] text-[#10261F] text-xs font-semibold rounded-xl border border-[#DEE3D8] flex items-center justify-between transition-colors"
          >
            <span>Semakan Ringkas ({detailedResults.filter(r => r.is_correct).length}/{detailedResults.length} Betul)</span>
            {showReview ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showReview && (
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1 pt-2">
              {detailedResults.map((res, idx) => (
                <div
                  key={res.question_id || idx}
                  className={`p-3 rounded-xl border text-xs space-y-1 ${
                    res.is_correct
                      ? "bg-[#EDF4F0] border-[#D4E2DA] text-[#10261F]"
                      : "bg-rose-50 border-rose-200 text-rose-900"
                  }`}
                >
                  <div className="flex items-center justify-between font-bold">
                    <span>Soalan {idx + 1}</span>
                    <span className="flex items-center gap-1">
                      {res.is_correct ? (
                        <><CheckCircle2 className="w-3.5 h-3.5 text-[#133E30]" /> Betul</>
                      ) : (
                        <><XCircle className="w-3.5 h-3.5 text-rose-700" /> Salah</>
                      )}
                    </span>
                  </div>
                  {res.explanation && (
                    <p className="text-xs text-[#3C544B] pt-1 border-t border-[#DEE3D8] mt-1">
                      {res.explanation}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ACTION BUTTONS */}
      <div className="space-y-2.5 pt-2">
        <Button
          onClick={onContinue}
          className="w-full h-11 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
        >
          <span>Teruskan Pengembaraan</span>
          <ArrowRight className="w-4 h-4" />
        </Button>
        <Button
          onClick={onRetry}
          variant="outline"
          className="w-full h-11 border-[#DEE3D8] bg-white hover:bg-[#EFF4F0] text-[#133E30] font-semibold text-sm rounded-xl flex items-center justify-center gap-2 whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Cuba Lagi</span>
        </Button>
      </div>
    </motion.div>
  );
}
