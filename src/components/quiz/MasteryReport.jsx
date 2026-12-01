// src/components/quiz/MasteryReport.jsx
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Zap,
  Coins,
  CheckCircle2,
  AlertTriangle,
  Target,
  ChevronDown,
  RotateCcw,
  ArrowRight,
  Home,
  BookOpen,
  Lightbulb,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Celebration from "@/components/celebration/Celebration";

const safeParseAnalysis = (str) => {
  if (!str) return null;
  try {
    return typeof str === "string" ? JSON.parse(str) : str;
  } catch {
    return null;
  }
};

const MASTERY_CONFIG = {
  Mastered: {
    emoji: "🟢",
    label: "Dikuasai",
    heroClass: "bg-[#133E30] border-[#1E5845] text-white",
    scoreColor: "text-[#FBBF24]",
  },
  Developing: {
    emoji: "🟡",
    label: "Sedang Membangun",
    heroClass: "bg-[#133E30] border-[#1E5845] text-white",
    scoreColor: "text-[#FBBF24]",
  },
  "Needs Support": {
    emoji: "🔴",
    label: "Perlu Bantuan",
    heroClass: "bg-[#133E30] border-[#1E5845] text-white",
    scoreColor: "text-amber-300",
  },
};

const WrongAnswerCard = ({ review, index }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-white rounded-2xl border border-[#DEE3D8] overflow-hidden shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-4 flex items-center justify-between text-left hover:bg-[#F7F8F4] transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 flex items-center justify-center text-xs font-bold shrink-0 tabular-metric">
            {index + 1}
          </div>
          <p className="text-sm font-semibold text-[#10261F] truncate">
            {review.question}
          </p>
        </div>
        <ChevronDown
          className={`w-5 h-5 text-[#586D65] shrink-0 transition-transform ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </button>
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-4 pt-0 space-y-3 border-t border-[#DEE3D8]">
              <div className="grid grid-cols-2 gap-2 pt-3">
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-2.5">
                  <p className="text-[11px] font-semibold text-rose-700">
                    Jawapan Kamu
                  </p>
                  <p className="text-sm font-bold text-rose-900 truncate">
                    {review.their_answer || "Tiada jawapan"}
                  </p>
                </div>
                <div className="bg-[#EDF4F0] border border-[#D4E2DA] rounded-xl p-2.5">
                  <p className="text-[11px] font-semibold text-[#133E30]">
                    Jawapan Betul
                  </p>
                  <p className="text-sm font-bold text-[#10261F] truncate">
                    {review.correct_answer}
                  </p>
                </div>
              </div>
              {review.what_went_wrong && (
                <div>
                  <p className="text-xs font-semibold text-[#586D65] mb-1">
                    Apa yang Salah
                  </p>
                  <p className="text-xs text-[#3C544B] leading-relaxed">
                    {review.what_went_wrong}
                  </p>
                </div>
              )}
              {review.concept_explanation && (
                <div>
                  <p className="text-xs font-semibold text-[#586D65] mb-1">
                    Konsep yang Betul
                  </p>
                  <p className="text-xs text-[#3C544B] leading-relaxed">
                    {review.concept_explanation}
                  </p>
                </div>
              )}
              {review.recommended_activity && (
                <div className="bg-[#EDF4F0] border border-[#D4E2DA] rounded-xl p-2.5">
                  <p className="text-[11px] font-semibold text-[#133E30] mb-0.5">
                    Cadangan Aktiviti
                  </p>
                  <p className="text-xs text-[#10261F] font-medium">
                    {review.recommended_activity}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function MasteryReport({ attempt, quizId }) {
  const analysis = safeParseAnalysis(attempt?.analysis_json);
  const score = attempt?.score || 0;
  const masteryLevel =
    analysis?.mastery_level ||
    (score >= 80 ? "Mastered" : score >= 50 ? "Developing" : "Needs Support");
  const config = MASTERY_CONFIG[masteryLevel] || MASTERY_CONFIG["Developing"];
  const strengths = analysis?.strengths || [];
  const improvements = analysis?.improvements || [];
  const recommendation =
    analysis?.ai_recommendation || attempt?.feedback_text || "";
  const wrongReviews = analysis?.wrong_answer_review || [];
  const learningPath =
    analysis?.learning_path ||
    (score >= 80 ? "unlock_next" : score >= 50 ? "reinforcement" : "revision");
  const isPerfect = score === 100;

  return (
    <div className="space-y-6 text-[#10261F]">
      <Celebration active={isPerfect} />

      {/* Score Hero */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`rounded-2xl border p-8 text-center shadow-sm ${config.heroClass}`}
      >
        <div className="space-y-2">
          <div className="text-5xl mb-2">🏆</div>
          <p className="text-[#D6E5DD] text-sm font-medium">
            {attempt?.topic_name}
          </p>
          <h1 className={`text-5xl font-heading font-bold tabular-metric ${config.scoreColor}`}>
            {score}%
          </h1>
          <div className="flex items-center justify-center gap-2 text-sm font-semibold text-white pt-1">
            <span>{config.emoji}</span>
            <span>Tahap: {config.label}</span>
          </div>
        </div>
      </motion.div>

      {/* Rewards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-amber-50 rounded-2xl p-4 text-center border border-amber-200">
          <Coins className="w-5 h-5 text-[#D97706] mx-auto mb-1" />
          <p className="text-2xl font-bold text-[#B45309] tabular-metric">
            +{attempt?.coins_earned || 0}
          </p>
          <p className="text-xs text-[#92400E] font-medium">Daun Emas</p>
        </div>
        <div className="bg-[#EDF4F0] rounded-2xl p-4 text-center border border-[#D4E2DA]">
          <Zap className="w-5 h-5 text-[#133E30] mx-auto mb-1" />
          <p className="text-2xl font-bold text-[#133E30] tabular-metric">
            +{attempt?.xp_earned || 0}
          </p>
          <p className="text-xs text-[#3C544B] font-medium">XP</p>
        </div>
      </div>

      {/* AI Recommendation */}
      {recommendation && (
        <div className="bg-white rounded-2xl p-5 border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
          <h3 className="font-heading font-bold text-[#10261F] mb-2 flex items-center gap-2">
            <span>🤖</span> Cadangan AI
          </h3>
          <p className="text-sm text-[#3C544B] leading-relaxed">
            {recommendation}
          </p>
        </div>
      )}

      {/* Strengths */}
      {strengths.length > 0 && (
        <div className="bg-[#EDF4F0] rounded-2xl p-5 border border-[#D4E2DA]">
          <h3 className="font-bold text-[#133E30] mb-3 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" /> Kekuatan
          </h3>
          <ul className="space-y-2">
            {strengths.map((s, i) => (
              <li
                key={i}
                className="text-sm text-[#10261F] flex items-start gap-2"
              >
                <span className="text-[#133E30] mt-0.5 font-bold">✓</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Improvements */}
      {improvements.length > 0 && (
        <div className="bg-amber-50 rounded-2xl p-5 border border-amber-200">
          <h3 className="font-bold text-[#B45309] mb-3 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" /> Perlu Penambahbaikan
          </h3>
          <ul className="space-y-2">
            {improvements.map((imp, i) => (
              <li
                key={i}
                className="text-sm text-[#10261F] flex items-start gap-2"
              >
                <span className="text-[#D97706] mt-0.5 font-bold">!</span>
                <span>{imp}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Wrong Answer Review */}
      {wrongReviews.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-bold text-[#10261F] flex items-center gap-2">
            <Target className="w-5 h-5 text-rose-700" />
            <span>Semakan Jawapan Salah ({wrongReviews.length})</span>
          </h3>
          {wrongReviews.map((review, i) => (
            <WrongAnswerCard key={i} review={review} index={i} />
          ))}
        </div>
      )}

      {/* Personalized Learning Path Actions */}
      <div className="space-y-2.5">
        {learningPath === "revision" && (
          <Link to="/study" className="block">
            <Button className="w-full h-11 rounded-xl text-sm font-semibold bg-[#133E30] hover:bg-[#1A5240] text-white">
              <BookOpen className="w-4 h-4 mr-2" /> Ulang Kaji Topik Ini
            </Button>
          </Link>
        )}
        {learningPath === "reinforcement" && (
          <Link to="/study" className="block">
            <Button className="w-full h-11 rounded-xl text-sm font-semibold bg-[#F59E0B] hover:bg-[#D97706] text-[#10261F]">
              <Lightbulb className="w-4 h-4 mr-2" /> Aktiviti Pengukuhan
            </Button>
          </Link>
        )}
        {learningPath === "unlock_next" && (
          <Link to="/study" className="block">
            <Button className="w-full h-11 rounded-xl text-sm font-semibold bg-[#133E30] hover:bg-[#1A5240] text-white">
              <ArrowRight className="w-4 h-4 mr-2" /> Misi Seterusnya
            </Button>
          </Link>
        )}
        {quizId && (
          <Link to={`/quiz/${quizId}`} className="block">
            <Button variant="outline" className="w-full h-11 rounded-xl border-[#DEE3D8] bg-white hover:bg-[#EFF4F0] text-[#133E30] font-semibold">
              <RotateCcw className="w-4 h-4 mr-2" /> Cuba Semula
            </Button>
          </Link>
        )}
        <Link to="/dashboard" className="block">
          <Button variant="ghost" className="w-full h-11 rounded-xl text-[#586D65] hover:text-[#10261F] hover:bg-[#EFF4F0]">
            <Home className="w-4 h-4 mr-2" /> Kembali ke Papan Pemuka
          </Button>
        </Link>
      </div>
    </div>
  );
}