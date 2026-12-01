import React from "react";
import { motion } from "framer-motion";
import { Compass, Flame, TrendingUp, Sparkles, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * OtanHero Component
 * 
 * Top hero banner featuring Otan mascot, personalized greeting, streak badge,
 * momentum indicator, and primary "Teruskan Kembara" action button.
 * 
 * @param {Object} props
 * @param {Object} props.passportData - Passport data object from buildAdventurePassport
 * @param {Object} props.journeyData - Journey data object from buildLearningJourney
 * @param {Function} props.onContinue - Action handler when continue button is clicked
 */
export function OtanHero({ passportData, journeyData, onContinue }) {
  const student = passportData?.student || {};
  const otanGreeting = passportData?.otanGreeting || "Hai Pengembara! Mari teruskan kembara ilmu bersama Otan!";
  const streak = passportData?.streak || 0;
  const momentum = journeyData?.learning_momentum || "STABLE";

  // Momentum config
  const momentumConfig = {
    RISING: {
      label: "Semakin Meningkat",
      color: "text-[#86EFAC]",
      icon: TrendingUp
    },
    STABLE: {
      label: "Konsisten",
      color: "text-[#CFE2D7]",
      icon: Sparkles
    },
    DECLINING: {
      label: "Perlu Fokus",
      color: "text-[#FBBF24]",
      icon: Compass
    }
  };

  const currentMomentum = momentumConfig[momentum] || momentumConfig.STABLE;
  const MomentumIcon = currentMomentum.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="relative overflow-hidden rounded-2xl bg-[#133E30] border border-[#1E5845] text-white p-6 sm:p-8 shadow-[0_1px_2px_rgba(16,38,31,0.06)]"
    >
      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
        
        {/* Left Section: Otan Mascot & Speech Bubble */}
        <div className="flex items-start gap-4 sm:gap-5 w-full md:w-auto">
          {/* Otan Mascot Circle */}
          <motion.div
            animate={{ y: [0, -4, 0] }}
            transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/10 border border-white/20 p-1 shrink-0 flex items-center justify-center text-3xl sm:text-4xl"
          >
            🦧
          </motion.div>

          {/* Greeting Speech Box */}
          <div className="space-y-2 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#CFE2D7]">
              <span className="text-[#FBBF24] font-semibold">
                Penaung Kembara Otan
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-white font-semibold tabular-metric">
                <Flame className="w-3.5 h-3.5 text-[#FBBF24]" />
                {streak} Hari Perturut
              </span>
              <span aria-hidden="true">·</span>
              <span className={`inline-flex items-center gap-1 font-semibold ${currentMomentum.color}`}>
                <MomentumIcon className="w-3.5 h-3.5" />
                {currentMomentum.label}
              </span>
            </div>

            <h1 className="font-heading text-xl sm:text-2xl font-bold tracking-tight text-white">
              {student.name ? `Hai, ${student.name}!` : "Selamat Datang!"}
            </h1>

            <p className="text-xs sm:text-sm text-[#D6E5DD] leading-relaxed max-w-xl">
              "{otanGreeting}"
            </p>
          </div>
        </div>

        {/* Right Section: Primary Action Button */}
        <div className="w-full md:w-auto flex flex-col sm:flex-row md:flex-col items-center gap-2.5 shrink-0">
          <Button
            size="lg"
            onClick={onContinue}
            className="w-full sm:w-auto h-12 px-7 text-sm font-semibold bg-[#F59E0B] hover:bg-[#D97706] text-[#10261F] rounded-xl gap-2.5 transition-colors whitespace-nowrap"
          >
            <Compass className="w-5 h-5 text-[#10261F]" />
            Teruskan Kembara
          </Button>

          <div className="flex items-center gap-1.5 text-xs font-medium text-[#CFE2D7]">
            <Trophy className="w-3.5 h-3.5 text-[#FBBF24]" />
            <span>Pangkat: {passportData?.passport?.rankTitle || "Pengembara Muda"}</span>
          </div>
        </div>

      </div>
    </motion.div>
  );
}

export default React.memo(OtanHero);
