import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  getCreatureById,
  getCreatureStage,
  getAnimationProps,
  getItemById,
  getItemPosition,
} from "@/lib/avatarSystem";

const SIZE_MAP = {
  sm: {
    container: "w-12 h-12 rounded-xl",
    radius: "rounded-xl",
    emoji: "text-2xl",
    itemSize: "text-xs",
    crest: "w-5 h-5 text-[10px]",
    glow: "blur-md",
  },
  md: {
    container: "w-16 h-16 rounded-2xl",
    radius: "rounded-2xl",
    emoji: "text-3xl",
    itemSize: "text-sm",
    crest: "w-6 h-6 text-xs",
    glow: "blur-lg",
  },
  lg: {
    container: "w-20 h-20 rounded-2xl",
    radius: "rounded-2xl",
    emoji: "text-4xl",
    itemSize: "text-base",
    crest: "w-7 h-7 text-xs",
    glow: "blur-lg",
  },
  xl: {
    container: "w-32 h-32 rounded-3xl",
    radius: "rounded-3xl",
    emoji: "text-6xl",
    itemSize: "text-2xl",
    crest: "w-9 h-9 text-base",
    glow: "blur-xl",
  },
};

export default function AvatarDisplay({
  xp = 0,
  creatureId = "mat",
  equippedItems = {},
  size = "md",
  showStage = false,
  variant = "card",
  fill = false,
  className = "",
}) {
  const creature = getCreatureById(creatureId);
  const stage = getCreatureStage(creatureId, xp);
  const sizes = SIZE_MAP[size] || SIZE_MAP.md;
  const { animate, transition } = getAnimationProps(stage.animation);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [creature.id, creature.imageUrl]);

  const glowColor = creature.glowRgba || "rgba(19, 62, 48, 0.4)";
  const goldGlow = "rgba(245, 158, 11, 0.45)";

  // Evolution visual intensity scales with stage (1-10)
  const magicIntensity = stage.stage / 10;
  const glowOpacity = 0.28 + magicIntensity * 0.45;
  const showEnergyRing = stage.stage >= 4;
  const showEmbers = stage.stage >= 6 && size !== "sm";
  const showImage = Boolean(creature.imageUrl && !imgError);

  const containerClass = fill
    ? `w-full h-full flex items-center justify-center shrink-0 ${className}`
    : variant === "plain"
      ? `${sizes.container} flex items-center justify-center shrink-0 ${className}`
      : `${sizes.container} bg-gradient-to-br ${creature.bgGradient} border border-[#D4E2DA] flex items-center justify-center shadow-sm shrink-0 ${className}`;

  const equippedList = Object.values(equippedItems || {})
    .map((id) => getItemById(id))
    .filter(Boolean);

  return (
    <div className="flex flex-col items-center">
      <div className={`relative ${containerClass} overflow-visible`}>
        {/* Botanical / Gold aura behind portrait */}
        <motion.div
          className={`absolute inset-[-4px] ${sizes.radius} ${sizes.glow} pointer-events-none`}
          style={{
            background:
              stage.stage >= 7
                ? `radial-gradient(circle, ${goldGlow} 0%, ${glowColor} 50%, transparent 75%)`
                : `radial-gradient(circle, ${glowColor} 0%, transparent 72%)`,
          }}
          animate={{ scale: [0.98, 1.12, 0.98], opacity: [glowOpacity, glowOpacity * 1.25, glowOpacity] }}
          transition={{ repeat: Infinity, duration: 2.8, ease: "easeInOut" }}
        />

        {/* Rotating RPG energy ring unlocked at Stage 4+ */}
        {showEnergyRing && size !== "sm" && (
          <motion.div
            className={`absolute inset-[-3px] ${sizes.radius} pointer-events-none`}
            style={{
              background: `conic-gradient(from 0deg, transparent, ${stage.stage >= 7 ? goldGlow : glowColor}, transparent, ${glowColor}, transparent)`,
              opacity: 0.35 + magicIntensity * 0.35,
            }}
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: Math.max(4, 9 - magicIntensity * 4), ease: "linear" }}
          />
        )}

        {/* Portrait frame */}
        <motion.div
          className={`relative z-[1] w-full h-full ${fill ? "" : sizes.radius} overflow-hidden border ${
            stage.stage >= 7
              ? "border-[#F59E0B] ring-2 ring-[#F59E0B]/30"
              : stage.stage >= 4
                ? "border-[#133E30]/50 ring-1 ring-[#133E30]/20"
                : "border-[#D4E2DA]"
          } bg-gradient-to-br ${creature.bgGradient} flex items-center justify-center`}
          animate={animate}
          transition={transition}
        >
          {showImage ? (
            <img
              src={creature.imageUrl}
              alt={`${creature.name} — ${stage.name}`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className={`w-full h-full object-cover ${
                stage.stage <= 2 ? "brightness-[0.98] saturate-[0.92]" : ""
              }`}
            />
          ) : (
            <span className={`${sizes.emoji} select-none`}>{creature.emoji}</span>
          )}
        </motion.div>

        {/* Rising gold ember particles — unlocked at Stage 6+ */}
        {showEmbers && (
          <div className="absolute inset-0 z-[2] pointer-events-none overflow-hidden">
            {Array.from({ length: Math.min(4, Math.round(stage.stage / 2)) }).map((_, i) => (
              <motion.span
                key={`ember-${i}`}
                className="absolute text-[7px] text-[#F59E0B]"
                style={{
                  bottom: "8%",
                  left: `${18 + i * 20}%`,
                }}
                animate={{
                  y: [0, -34],
                  opacity: [0, 0.95, 0],
                  scale: [0.6, 1, 0.4],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 2.2 + i * 0.45,
                  delay: i * 0.6,
                  ease: "easeOut",
                }}
              >
                ◆
              </motion.span>
            ))}
          </div>
        )}

        {/* Evolution stage crest badge */}
        <div
          title={`Tahap ${stage.stage}: ${stage.name}`}
          className={`absolute -bottom-1.5 -left-1.5 z-[6] ${sizes.crest} rounded-lg bg-white border border-[#DEE3D8] shadow-sm flex items-center justify-center select-none`}
        >
          <span>{stage.emoji}</span>
        </div>

        {/* Equipped RPG gear overlays */}
        {equippedList.map((item) => (
          <span
            key={item.id}
            className={`absolute ${sizes.itemSize} z-10 drop-shadow-md select-none pointer-events-none`}
            style={getItemPosition(item.slot)}
          >
            {item.emoji}
          </span>
        ))}
      </div>

      {showStage && (
        <div className="text-center mt-2">
          <p className="font-heading text-xs font-bold text-[#10261F]">
            {creature.name} · {stage.name}
          </p>
          <p className="text-[11px] text-[#586D65] leading-snug max-w-[200px] mt-0.5">
            {stage.description}
          </p>
        </div>
      )}
    </div>
  );
}