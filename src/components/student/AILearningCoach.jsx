// src/components/student/AILearningCoach.jsx
// Phase 4.2: AI Learning Coach Student UI for StudyQuest (RPG Theme & Suku Mascot)

import React from "react";
import {
  Sparkles,
  Target,
  AlertTriangle,
  ArrowRight,
  TrendingUp
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AILearningCoach({ insights, onStartMission }) {
  if (!insights) return null;

  const {
    student_summary = { total_xp: 0, level: 1, coins: 0 },
    mastery_summary = [],
    learning_alerts = [],
    adaptive_missions = [],
    ai_message = { mascot: "Suku", message: "Suku sedia membantu perjalanan kembara kamu!" }
  } = insights;

  return (
    <div className="space-y-6 text-left font-body">
      {/* A) AI COACH HEADER CARD */}
      <div className="p-6 bg-[#133E30] border border-[#1E5845] rounded-2xl shadow-sm text-white">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/20 shrink-0 flex items-center justify-center text-3xl">
            🐢
          </div>

          <div className="space-y-2 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#D6E5DD] font-medium tabular-metric">
              <span className="text-amber-300 font-semibold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Suku AI Learning Coach
              </span>
              <span aria-hidden="true">·</span>
              <span>Tahap {student_summary.level}</span>
              <span aria-hidden="true">·</span>
              <span>{student_summary.total_xp} XP</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold font-heading text-white tracking-tight">
              Misi Kembara Bersama Suku
            </h2>
            <div className="p-3.5 bg-white/10 border border-white/15 rounded-xl text-xs sm:text-sm font-medium text-[#EDF4F0] leading-relaxed">
              "{ai_message.message || "Suku sedia membimbing kamu mencapai kejayaan!"}"
            </div>
          </div>
        </div>
      </div>

      {/* B) MASTERY OVERVIEW SECTION */}
      {mastery_summary.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm font-bold font-heading text-[#10261F] flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#133E30]" /> Ringkasan Penguasaan Subjek
            </h3>
            <span className="text-xs text-[#586D65] font-medium tabular-metric">
              {mastery_summary.length} Subjek Dinilai
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {mastery_summary.map((item, idx) => {
              const score = Math.min(100, Math.max(0, item.mastery_score || 0));
              let statusBadge = { label: "Sedang Berkembang", color: "bg-amber-50 text-amber-800 border-amber-200" };

              if (item.mastery_level === "mastered" || score >= 85) {
                statusBadge = { label: "Cemerlang", color: "bg-[#EDF4F0] text-[#133E30] border-[#D4E2DA]" };
              } else if (item.mastery_level === "needs_foundation" || score < 60) {
                statusBadge = { label: "Perlu Bimbingan Asas", color: "bg-rose-50 text-rose-800 border-rose-200" };
              }

              return (
                <div
                  key={idx}
                  className="p-4 bg-white border border-[#DEE3D8] rounded-2xl space-y-3 shadow-[0_1px_2px_rgba(16,38,31,0.04)]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-[#10261F]">{item.subject}</h4>
                      <span className="text-xs font-medium text-[#586D65]">
                        {item.skill || "Kemahiran Kurikulum"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-semibold shrink-0">
                      <span className="text-[#133E30] tabular-metric">TP{item.tp_level || 3}</span>
                      <span aria-hidden="true" className="text-[#DEE3D8]">·</span>
                      <span className={`px-2 py-0.5 text-[11px] font-semibold rounded-lg border ${statusBadge.color}`}>
                        {statusBadge.label}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-[#586D65]">Skor Penguasaan</span>
                      <span className="text-[#133E30] tabular-metric">{score}%</span>
                    </div>
                    <div className="w-full h-2 bg-[#EAEFE7] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#133E30] rounded-full transition-all duration-500"
                        style={{ width: `${score}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* C) LEARNING ALERTS SECTION */}
      {learning_alerts.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-bold font-heading text-rose-800 flex items-center gap-2 px-1">
            <AlertTriangle className="w-4 h-4 text-rose-700" /> Amaran Fokus Pembelajaran
          </h3>

          <div className="space-y-2.5">
            {learning_alerts.map((alert, idx) => (
              <div
                key={idx}
                className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white text-rose-700 flex items-center justify-center shrink-0 mt-0.5 border border-rose-200">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  <div className="space-y-0.5">
                    <h4 className="text-xs sm:text-sm font-bold text-rose-900">
                      {alert.title}
                    </h4>
                    <p className="text-xs text-rose-800 font-medium leading-relaxed">
                      {alert.description}
                    </p>
                  </div>
                </div>

                <Button
                  onClick={() => onStartMission && onStartMission(adaptive_missions[0] || { subject: alert.title })}
                  className="w-full sm:w-auto h-10 px-4 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-xs rounded-xl transition-colors shrink-0 whitespace-nowrap"
                >
                  {alert.action || "Mulakan Latihan"} <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* D) ADAPTIVE MISSIONS SECTION */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-sm font-bold font-heading text-[#10261F] flex items-center gap-2">
            <Target className="w-4 h-4 text-[#133E30]" /> Misi Pembelajaran Adaptif
          </h3>
          <span className="text-xs text-[#586D65] font-medium tabular-metric">
            {adaptive_missions.length} Misi Sedia Ada
          </span>
        </div>

        {adaptive_missions.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {adaptive_missions.map((mission, idx) => (
              <div
                key={idx}
                className="p-5 bg-white border border-[#DEE3D8] rounded-2xl space-y-4 shadow-[0_1px_2px_rgba(16,38,31,0.04)] flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-medium text-[#586D65]">
                    <span className="font-semibold text-[#133E30]">
                      {mission.quiz_tier || "Adaptif"}
                    </span>
                    <span className="tabular-metric">
                      {mission.question_count || 10} Soalan
                    </span>
                  </div>

                  <h4 className="text-base font-bold font-heading text-[#10261F] leading-tight">
                    {mission.title || `Misi Adaptif: ${mission.subject}`}
                  </h4>
                  <p className="text-xs text-[#3C544B] font-medium leading-relaxed">
                    {mission.description}
                  </p>
                </div>

                <Button
                  onClick={() => onStartMission && onStartMission(mission)}
                  className="w-full h-11 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <span>Mula Misi Adaptif</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center bg-white border border-[#DEE3D8] rounded-2xl space-y-3">
            <div className="w-12 h-12 bg-[#EDF4F0] rounded-xl flex items-center justify-center mx-auto text-2xl border border-[#D4E2DA]">
              🐢
            </div>
            <p className="text-xs sm:text-sm font-medium text-[#3C544B] max-w-sm mx-auto leading-relaxed">
              "Suku sedang memerhati perjalanan pembelajaran kamu. Teruskan belajar untuk membuka misi adaptif baharu!"
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
