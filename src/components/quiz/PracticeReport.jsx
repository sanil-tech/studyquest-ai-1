// src/components/quiz/PracticeReport.jsx
import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  AlertCircle,
  BookOpen,
  ArrowRight,
  Zap,
  Home,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const safeParseAnalysis = (str) => {
  if (!str) return null;
  try {
    return typeof str === "string" ? JSON.parse(str) : str;
  } catch {
    return null;
  }
};

export default function PracticeReport({ attempt }) {
  const analysis = safeParseAnalysis(attempt?.analysis_json);
  const concepts = analysis?.concepts_understood || [];
  const mistakes = analysis?.mistakes_made || [];
  const revision = analysis?.recommended_revision || [];
  const summary = analysis?.summary || attempt?.feedback_text || "";
  const score = attempt?.score || 0;

  return (
    <div className="space-y-6 text-[#10261F]">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-2xl p-8 text-center bg-[#133E30] border border-[#1E5845] text-white"
      >
        <div className="space-y-1.5">
          <div className="text-5xl mb-2">🌟</div>
          <p className="text-[#D6E5DD] text-sm font-medium">
            {attempt?.topic_name}
          </p>
          <h1 className="text-4xl font-heading font-bold text-white">
            Latihan Selesai
          </h1>
          <p className="text-[#FBBF24] font-bold text-lg tabular-metric">
            {score}% Betul
          </p>
        </div>
      </motion.div>

      {/* XP Reward */}
      <div className="bg-[#EDF4F0] rounded-2xl p-4 text-center border border-[#D4E2DA] flex items-center justify-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-white border border-[#D4E2DA] flex items-center justify-center">
          <Zap className="w-5 h-5 text-[#133E30]" />
        </div>
        <div className="text-left">
          <p className="text-2xl font-bold text-[#133E30] tabular-metric">+{attempt?.xp_earned || 50} XP</p>
          <p className="text-xs text-[#3C544B] font-medium">Ganjaran Latihan</p>
        </div>
      </div>

      {/* Summary */}
      {summary && (
        <div className="bg-white rounded-2xl p-5 border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
          <h3 className="font-heading font-bold text-[#10261F] mb-2 flex items-center gap-2">
            <span>🤖</span> Ringkasan Suku
          </h3>
          <p className="text-sm text-[#3C544B] leading-relaxed">
            {summary}
          </p>
        </div>
      )}

      {/* Concepts Understood */}
      {concepts.length > 0 && (
        <div className="bg-[#EDF4F0] rounded-2xl p-5 border border-[#D4E2DA]">
          <h3 className="font-bold text-[#133E30] mb-3 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" /> Konsep Difahami
          </h3>
          <ul className="space-y-2">
            {concepts.map((c, i) => (
              <li key={i} className="text-sm text-[#10261F] flex items-start gap-2">
                <span className="text-[#133E30] mt-0.5 font-bold">✓</span>
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Mistakes Made */}
      {mistakes.length > 0 && (
        <div className="bg-amber-50 rounded-2xl p-5 border border-amber-200">
          <h3 className="font-bold text-[#B45309] mb-3 flex items-center gap-2">
            <AlertCircle className="w-5 h-5" /> Kesilapan Dibuat
          </h3>
          <ul className="space-y-2">
            {mistakes.map((m, i) => (
              <li key={i} className="text-sm text-[#10261F] flex items-start gap-2">
                <span className="text-[#D97706] mt-0.5 font-bold">!</span>
                <span>{m}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Recommended Revision */}
      {revision.length > 0 && (
        <div className="bg-white rounded-2xl p-5 border border-[#DEE3D8]">
          <h3 className="font-bold text-[#133E30] mb-3 flex items-center gap-2">
            <BookOpen className="w-5 h-5" /> Cadangan Ulang Kaji
          </h3>
          <ul className="space-y-2">
            {revision.map((r, i) => (
              <li key={i} className="text-sm text-[#3C544B] flex items-start gap-2">
                <span className="text-[#133E30] mt-0.5">•</span>
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Actions */}
      <div className="space-y-2.5">
        <Link to="/study" className="block">
          <Button className="w-full h-11 rounded-xl text-sm font-semibold bg-[#133E30] hover:bg-[#1A5240] text-white">
            <Sparkles className="w-4 h-4 mr-2" /> Teruskan Misi{" "}
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </Link>
        <Link to="/dashboard" className="block">
          <Button variant="outline" className="w-full h-11 rounded-xl border-[#DEE3D8] bg-white hover:bg-[#EFF4F0] text-[#133E30] font-semibold">
            <Home className="w-4 h-4 mr-2" /> Kembali ke Papan Pemuka
          </Button>
        </Link>
      </div>
    </div>
  );
}