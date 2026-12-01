import React from "react";
import { motion } from "framer-motion";
import { Globe, Lock, ArrowRight, CheckCircle2, ChevronRight } from "lucide-react";

/**
 * WorldCarousel Component
 * 
 * Renders horizontal scroll or responsive grid of KSSR Subject Worlds.
 * 
 * @param {Object} props
 * @param {Array} props.worlds - Array of World objects from buildAdventurePassport
 * @param {Function} props.onSelectWorld - Callback when a world card is selected
 */
export function WorldCarousel({ worlds = [], onSelectWorld }) {
  // Mastery level color badges
  const getMasteryBadge = (level) => {
    switch (level) {
      case "MASTER":
        return { label: "Pakar", color: "text-[#133E30] font-semibold" };
      case "PROFICIENT":
        return { label: "Mahir", color: "text-[#133E30] font-semibold" };
      case "DEVELOPING":
        return { label: "Sedang Meneroka", color: "text-[#B45309] font-semibold" };
      default:
        return { label: "Peringkat Asas", color: "text-[#586D65] font-medium" };
    }
  };

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Globe className="w-5 h-5 text-[#133E30]" />
          <h2 className="font-heading font-bold text-lg text-[#10261F]">
            Dunia Pembelajaran KSSR
          </h2>
        </div>
        <span className="text-xs text-[#586D65] font-medium flex items-center gap-1">
          Luncur ke tepi <ChevronRight className="w-3.5 h-3.5" />
        </span>
      </div>

      {/* Scrollable Container */}
      <div className="flex gap-4 overflow-x-auto pb-4 pt-1 snap-x snap-mandatory">
        {worlds.map((world, index) => {
          const isLocked = world.status === "LOCKED";
          const isCompleted = world.status === "COMPLETED";
          const masteryInfo = getMasteryBadge(world.masteryLevel);

          return (
            <motion.div
              key={world.id || index}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.06 }}
              whileHover={{ y: -3 }}
              onClick={() => !isLocked && onSelectWorld && onSelectWorld(world)}
              className={`snap-start shrink-0 w-64 sm:w-72 p-5 rounded-2xl border transition-colors cursor-pointer relative overflow-hidden flex flex-col justify-between shadow-[0_1px_2px_rgba(16,38,31,0.04)] ${
                isLocked
                  ? "bg-[#F7F8F4] border-dashed border-[#DEE3D8] opacity-75"
                  : isCompleted
                  ? "bg-[#EDF4F0] border-[#D4E2DA]"
                  : "bg-white border-[#DEE3D8] hover:border-[#133E30]"
              }`}
            >
              {/* Top Row: Icon & Status */}
              <div className="flex items-start justify-between gap-2">
                <div className="w-11 h-11 rounded-xl bg-[#EDF4F0] border border-[#D4E2DA] flex items-center justify-center text-2xl shrink-0">
                  {world.icon || "🌎"}
                </div>

                {isLocked ? (
                  <span className="text-xs font-medium text-[#586D65] flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5" /> Dikunci
                  </span>
                ) : isCompleted ? (
                  <span className="text-xs font-semibold text-[#133E30] flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Selesai
                  </span>
                ) : (
                  <span className={`text-xs ${masteryInfo.color}`}>
                    {masteryInfo.label}
                  </span>
                )}
              </div>

              {/* Title & Subject */}
              <div className="space-y-1 my-4">
                <h3 className="font-heading font-bold text-base text-[#10261F]">
                  {world.world_name}
                </h3>
                <p className="text-xs text-[#586D65] font-medium">
                  {world.subject} · KSSR Semakan
                </p>
              </div>

              {/* Progress & Bottom Bar */}
              <div className="space-y-2 pt-3 border-t border-[#DEE3D8]">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-[#586D65]">Penguasaan Dunia</span>
                  <span className="text-[#133E30] tabular-metric">
                    {world.completionPercent}%
                  </span>
                </div>

                <div className="h-2 w-full bg-[#EFF4F0] rounded-full overflow-hidden border border-[#DEE3D8]">
                  <div
                    className="h-full bg-[#133E30] rounded-full transition-all duration-500"
                    style={{ width: `${world.completionPercent}%` }}
                  />
                </div>

                <div className="flex items-center justify-between pt-1 text-xs font-medium text-[#586D65]">
                  <span className="tabular-metric">{world.unlockedCollectibles || 0} Terkumpul</span>
                  {!isLocked && (
                    <span className="text-[#133E30] font-semibold flex items-center gap-0.5">
                      Masuk <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

export default React.memo(WorldCarousel);
