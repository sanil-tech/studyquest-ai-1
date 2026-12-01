import React from "react";
import { BookOpen, Network, Gamepad2, CheckCircle2, Lock, Play, Tv, Trophy, Star } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const STEPS = [
  { key: "video", label: "Video Guru", icon: Tv },
  { key: "lesson", label: "Nota Pintar", icon: BookOpen },
  { key: "mindmap", label: "Peta Minda", icon: Network },
  { key: "games", label: "Permainan", icon: Gamepad2 },
  { key: "quiz", label: "Kuiz Boss", icon: Trophy },
];

export default function LessonProgress({ steps, onStepClick }) {
  const completedCount = STEPS.filter((s) => steps[s.key]).length;
  const percent = Math.round((completedCount / STEPS.length) * 100);
  const isAllComplete = percent === 100;
  const currentStepIndex = STEPS.findIndex(
    (s, i) => !steps[s.key] && (i === 0 || steps[STEPS[i - 1].key])
  );

  return (
    <div className="relative bg-white rounded-2xl border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)] overflow-hidden min-h-[580px]">
      {/* Tree trunk */}
      <div className="absolute left-6 sm:left-10 top-0 bottom-0 w-12 sm:w-16 z-0">
        <div className="w-full h-full bg-[#6D4728] rounded-t-xl relative overflow-hidden">
          {/* Wood grain lines */}
          <div className="absolute inset-0 opacity-20 flex flex-col justify-around py-2">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="h-px bg-[#3D2010] mx-1" />
            ))}
          </div>
          {/* Branch knots */}
          {STEPS.map((_, i) => (
            <div
              key={i}
              className="absolute left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-[#4A2810] border border-[#8B5A2B] z-20"
              style={{ top: `${20 + i * 16}%` }}
            />
          ))}
        </div>
      </div>

      {/* Orangutan mascot at current step */}
      <AnimatePresence mode="wait">
        {currentStepIndex >= 0 && !isAllComplete && (
          <motion.div
            key={currentStepIndex}
            initial={{ opacity: 0, y: -10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 200 }}
            className="absolute left-1 sm:left-3 z-30 text-3xl sm:text-4xl"
            style={{ top: `${14 + currentStepIndex * 16}%` }}
          >
            🦧
          </motion.div>
        )}
      </AnimatePresence>

      {/* All-complete celebration */}
      <AnimatePresence>
        {isAllComplete && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute top-10 left-1 sm:left-3 z-30 text-4xl sm:text-5xl"
          >
            🦧
          </motion.div>
        )}
      </AnimatePresence>

      {/* Progress indicator */}
      <div className="relative z-20 flex justify-center pt-6 pb-2 pl-12 sm:pl-20">
        <div className="bg-[#F7F8F4] rounded-xl px-4 py-2 border border-[#DEE3D8] flex items-center gap-2.5">
          <Star className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]" />
          <div className="w-24 h-2 bg-[#DEE3D8] rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${percent}%` }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="h-full bg-[#133E30] rounded-full"
            />
          </div>
          <span className="text-xs font-bold text-[#133E30] tabular-metric">{percent}%</span>
        </div>
      </div>

      {/* Branch buttons — reversed so Dahan 1 is at bottom */}
      <div className="relative z-20 flex flex-col-reverse gap-5 sm:gap-6 pb-8 pt-4 pl-16 sm:pl-24 pr-4 sm:pr-8">
        {STEPS.map((step, index) => {
          const isDone = steps[step.key] || false;
          const isLocked = index > 0 && !steps[STEPS[index - 1].key];
          const isCurrent = !isDone && !isLocked;
          const Icon = step.icon;

          return (
            <motion.div
              key={step.key}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.06 }}
              className="relative flex items-center"
            >
              {/* Branch connector from trunk */}
              <div className="absolute -left-4 sm:-left-6 top-1/2 -translate-y-1/2 w-6 sm:w-8 h-2 bg-[#6D4728] rounded-r-full z-10" />

              <button
                disabled={isLocked}
                onClick={() => !isLocked && onStepClick?.(step.key)}
                className={`flex-1 max-w-xs sm:max-w-sm p-3.5 sm:p-4 rounded-xl flex items-center justify-between transition-colors border ${
                  isDone
                    ? "bg-[#133E30] border-[#1E5845] text-white hover:bg-[#1A5240]"
                    : isCurrent
                    ? "bg-[#F59E0B] border-[#D97706] text-[#10261F] hover:bg-[#D97706]/90"
                    : "bg-[#F7F8F4] border-[#DEE3D8] text-[#637870] cursor-not-allowed"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                      isDone
                        ? "bg-white/15"
                        : isCurrent
                        ? "bg-[#10261F]/10"
                        : "bg-white border border-[#DEE3D8]"
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isDone ? "text-white" : isCurrent ? "text-[#10261F]" : "text-[#637870]"}`} />
                  </div>
                  <div className="text-left">
                    <p
                      className={`text-[11px] font-semibold ${
                        isDone ? "text-[#D6E5DD]" : isCurrent ? "text-[#10261F]/80" : "text-[#637870]"
                      }`}
                    >
                      Dahan {index + 1}
                    </p>
                    <p
                      className={`text-sm font-bold leading-tight ${
                        isDone ? "text-white" : isCurrent ? "text-[#10261F]" : "text-[#637870]"
                      }`}
                    >
                      {step.label}
                    </p>
                  </div>
                </div>

                <div
                  className={`shrink-0 p-1.5 rounded-lg ${
                    isDone ? "bg-white/15" : isCurrent ? "bg-[#10261F]/10" : "bg-white border border-[#DEE3D8]"
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 className="w-4 h-4 text-white" />
                  ) : isLocked ? (
                    <Lock className="w-4 h-4 text-[#637870]" />
                  ) : (
                    <Play className="w-4 h-4 text-[#10261F] fill-[#10261F]" />
                  )}
                </div>
              </button>
            </motion.div>
          );
        })}
      </div>

      {/* Subtle botanical leaf at bottom */}
      <div className="absolute bottom-0 left-0 z-0 pointer-events-none opacity-25">
        <svg width="72" height="72" viewBox="0 0 100 100" className="text-[#133E30] fill-current">
          <path d="M 15,85 Q 5,45 45,15 Q 85,45 75,85 Q 45,75 15,85 Z" />
        </svg>
      </div>
    </div>
  );
}