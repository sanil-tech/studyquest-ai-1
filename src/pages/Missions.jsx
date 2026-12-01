import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { getActiveStudentId } from "@/lib/rewardSystem";
import { getChildSessionToken } from "@/lib/childSessionToken";
import { Loader2, Lock, CheckCircle2, Circle, Star, Coins, Zap, MapPin, Trophy, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";

const STATUS_STYLES = {
  completed: {
    border: "border-[#D4E2DA] bg-[#EDF4F0]",
    icon: <CheckCircle2 className="w-6 h-6 text-emerald-700" />,
    badge: "text-emerald-700",
    badgeText: "Selesai",
    ring: "",
  },
  mastered: {
    border: "border-amber-200 bg-amber-50",
    icon: <Trophy className="w-6 h-6 text-[#D97706]" />,
    badge: "text-[#B45309]",
    badgeText: "Mahir",
    ring: "",
  },
  in_progress: {
    border: "border-[#133E30]/35 bg-white",
    icon: <Circle className="w-6 h-6 text-[#133E30]" />,
    badge: "text-[#133E30]",
    badgeText: "Sedang Berjalan",
    ring: "",
  },
  available: {
    border: "border-[#DEE3D8] bg-white",
    icon: <Star className="w-6 h-6 text-[#D97706]" />,
    badge: "text-[#133E30]",
    badgeText: "Tersedia",
    ring: "",
  },
  locked: {
    border: "border-[#DEE3D8] bg-[#F7F8F4]",
    icon: <Lock className="w-6 h-6 text-[#637870]" />,
    badge: "text-[#637870]",
    badgeText: "Terkunci",
    ring: "",
  },
};

const STEP_ICONS = {
  lesson: "📘",
  quiz: "❓",
  game: "🎮",
  assessment: "⚔️",
  activity: "🎯",
};

export default function Missions() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [missions, setMissions] = useState([]);
  const [expandedMissionId, setExpandedMissionId] = useState(null);
  const [error, setError] = useState(null);

  const loadMissions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const studentId = await getActiveStudentId();
      const res = await base44.functions.invoke("getStudentMissions", {
        student_id: studentId,
        child_session_token: getChildSessionToken() || undefined,
      });
      if (res.data?.success) {
        setMissions(res.data.missions || []);
      } else {
        setError(res.data?.error || "Gagal memuatkan misi.");
      }
    } catch (err) {
      setError(err.message || "Ralat sistem.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMissions();
  }, [loadMissions]);

  const handleStepClick = (mission, step) => {
    if (step.reference_route) {
      navigate(step.reference_route);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F8F4]">
        <Loader2 className="w-9 h-9 text-[#133E30] animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F7F8F4] p-6 text-center">
        <p className="text-[#586D65] text-sm mb-4">{error}</p>
        <Button onClick={loadMissions} variant="outline" className="border-[#DEE3D8] text-[#133E30] rounded-xl">Cuba Semula</Button>
      </div>
    );
  }

  const completedCount = missions.filter((m) => m.progress.status === "completed" || m.progress.status === "mastered").length;
  const inProgressCount = missions.filter((m) => m.progress.status === "in_progress").length;

  return (
    <div className="min-h-screen bg-[#F7F8F4] pb-20">
      {/* Hero Header */}
      <div className="bg-[#133E30] text-white px-5 pt-7 pb-8 rounded-2xl shadow-[0_2px_8px_rgba(19,62,48,0.14)]">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-2 mb-1.5">
            <MapPin className="w-4 h-4 text-[#FBBF24]" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FBBF24]">Peta Pengembaraan</span>
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold mb-1.5">Misi Pembelajaran</h1>
          <p className="text-sm text-[#D7E6DF] mb-4">Lalui setiap misi untuk menjadi Juara Ilmu!</p>
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[#ECF4F0] tabular-metric">
            <span className="inline-flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-[#FBBF24]" />
              {completedCount} Selesai
            </span>
            <span aria-hidden="true" className="text-white/35">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Circle className="w-3.5 h-3.5 text-[#34D399]" />
              {inProgressCount} Berjalan
            </span>
            <span aria-hidden="true" className="text-white/35">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-[#FBBF24]" />
              {missions.length} Jumlah Misi
            </span>
          </div>
        </div>
      </div>

      {/* Mission Path */}
      <div className="max-w-3xl mx-auto py-6 space-y-4">
        {missions.length === 0 ? (
          <div className="text-center py-12 bg-white border border-[#DEE3D8] rounded-2xl">
            <div className="text-5xl mb-3">🗺️</div>
            <p className="text-sm font-bold text-[#10261F]">Misi pembelajaran akan datang tidak lama lagi!</p>
            <p className="text-xs text-[#586D65] mt-1">Nantikan pengembaraan pembelajaran yang menarik.</p>
          </div>
        ) : (
          missions.map((mission, idx) => {
            const style = STATUS_STYLES[mission.progress.status] || STATUS_STYLES.available;
            const isExpanded = expandedMissionId === mission.id;
            const isLocked = mission.is_locked;

            return (
              <motion.div
                key={mission.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className={`relative ${style.ring}`}
              >
                {/* Connector line to previous mission */}
                {idx > 0 && (
                  <div className="absolute -top-4 left-8 w-0.5 h-4 bg-[#D4E2DA]" />
                )}

                <div className={`rounded-2xl border ${style.border} shadow-[0_1px_2px_rgba(16,38,31,0.04)] overflow-hidden transition-colors`}>
                  {/* Mission Card Header */}
                  <button
                    onClick={() => !isLocked && setExpandedMissionId(isExpanded ? null : mission.id)}
                    disabled={isLocked}
                    className={`w-full text-left p-4 flex items-center gap-3.5 ${isLocked ? "cursor-not-allowed opacity-75" : "hover:bg-[#EFF4F0]/40"}`}
                  >
                    <div className="text-2xl shrink-0 w-12 h-12 rounded-xl bg-[#F7F8F4] flex items-center justify-center border border-[#DEE3D8]">
                      {isLocked ? "🔒" : mission.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-0.5 text-[11px] font-semibold">
                        <span className="uppercase tracking-wider text-[#586D65]">
                          Misi {idx + 1}
                        </span>
                        <span aria-hidden="true" className="text-[#586D65]">·</span>
                        <span className={style.badge}>
                          {style.badgeText}
                        </span>
                      </div>
                      <h3 className="font-heading text-sm sm:text-base font-bold text-[#10261F] truncate">{mission.name}</h3>
                      {mission.completion_percentage > 0 && mission.progress.status !== "completed" && (
                        <div className="mt-1.5 flex items-center gap-2">
                          <div className="flex-1 h-1.5 bg-[#E5EBE3] rounded-full overflow-hidden">
                            <div className="h-full bg-[#133E30] rounded-full transition-all" style={{ width: `${mission.completion_percentage}%` }} />
                          </div>
                          <span className="text-[11px] font-semibold text-[#586D65] tabular-metric">{mission.completion_percentage}%</span>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0 tabular-metric">
                      <div className="flex items-center gap-1 text-[#B45309]">
                        <Zap className="w-3.5 h-3.5" />
                        <span className="text-xs font-bold">{mission.reward_xp}</span>
                      </div>
                      <div className="flex items-center gap-1 text-[#133E30]">
                        <Coins className="w-3.5 h-3.5" />
                        <span className="text-xs font-bold">{mission.reward_coin}</span>
                      </div>
                    </div>
                  </button>

                  {/* Expanded Steps */}
                  <AnimatePresence>
                    {isExpanded && !isLocked && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="border-t border-[#DEE3D8] bg-[#F7F8F4]"
                      >
                        {mission.description && (
                          <p className="px-4 pt-3 text-xs text-[#586D65] leading-relaxed">{mission.description}</p>
                        )}
                        <div className="p-4 space-y-2">
                          {mission.steps.length === 0 ? (
                            <p className="text-xs text-[#586D65] text-center py-2">Langkah misi akan datang tidak lama lagi.</p>
                          ) : (
                            mission.steps.map((step, sIdx) => {
                              const isStepComplete = mission.progress.steps_completed.includes(step.order);
                              const isCurrentStep = mission.progress.current_step_order === step.order && !isStepComplete;
                              return (
                                <button
                                  key={sIdx}
                                  onClick={() => step.reference_route && handleStepClick(mission, step)}
                                  className={`w-full text-left flex items-center gap-3 p-3 rounded-xl border transition-colors ${
                                    isStepComplete
                                      ? "bg-[#EDF4F0] border-[#D4E2DA]"
                                      : isCurrentStep
                                      ? "bg-white border-[#133E30]"
                                      : "bg-white border-[#DEE3D8] hover:border-[#133E30]/40"
                                  } ${step.reference_route ? "cursor-pointer" : "cursor-default"}`}
                                >
                                  <div className="text-lg shrink-0 w-9 h-9 rounded-lg bg-[#F7F8F4] flex items-center justify-center border border-[#DEE3D8]">
                                    {STEP_ICONS[step.step_type] || "📌"}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className={`text-xs font-bold ${isStepComplete ? "text-emerald-800 line-through opacity-70" : "text-[#10261F]"}`}>
                                      {step.reference_name || `Langkah ${step.order + 1}`}
                                    </p>
                                    <div className="flex items-center gap-2 mt-0.5 text-[11px]">
                                      <span className="text-[#586D65] capitalize">{step.step_type}</span>
                                      {step.is_bonus && <span className="text-[#B45309] font-bold">· BONUS</span>}
                                      {step.xp_reward > 0 && (
                                        <span className="text-[#B45309] font-semibold flex items-center gap-0.5 tabular-metric">
                                          · <Zap className="w-3 h-3" /> {step.xp_reward}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  {isStepComplete ? (
                                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                                  ) : step.reference_route ? (
                                    <ArrowRight className="w-4 h-4 text-[#586D65] shrink-0" />
                                  ) : (
                                    <Circle className="w-4 h-4 text-[#DEE3D8] shrink-0" />
                                  )}
                                </button>
                              );
                            })
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}