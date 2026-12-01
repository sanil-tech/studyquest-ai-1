import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { Shield, Lock, ShoppingBag, Sparkles, Check } from "lucide-react";
import AvatarDisplay from "@/components/avatar/AvatarDisplay";
import {
  getCreatureById,
  getCreatureStageProgress,
  getItemById,
  STAGE_TIERS,
  computeRpgAttributes,
} from "@/lib/avatarSystem";

const GEAR_SLOTS = [
  { slot: "hat", label: "Topi", emptyHint: "Tiada topi" },
  { slot: "glasses", label: "Cermin", emptyHint: "Tiada cermin" },
  { slot: "accessory", label: "Aksesori", emptyHint: "Tiada aksesori" },
];

export default function AvatarEvolutionCard({
  xp = 0,
  level = 1,
  streakDays = 0,
  quizzes = [],
  sessions = [],
  kssrSummary = {},
  userName = "Penjelajah",
  creatureId = "mat",
  equippedItems = {},
  onOpenShop,
}) {
  const creature = getCreatureById(creatureId);
  const { currentStage, nextStage, percent, xpToNext, isMaxStage } =
    getCreatureStageProgress(creatureId, xp);
  const tierMeta = STAGE_TIERS[currentStage.tier] || STAGE_TIERS.bayi;

  const rpg = useMemo(
    () =>
      computeRpgAttributes({
        xp,
        level,
        streakDays,
        quizzes,
        sessions,
        kssrSummary,
        creatureId: creature.id,
        equippedItems,
      }),
    [xp, level, streakDays, quizzes, sessions, kssrSummary, creature.id, equippedItems]
  );

  return (
    <div className="bg-white rounded-2xl p-5 sm:p-6 border border-[#DEE3D8] flex flex-col justify-between gap-5 h-full">
      {/* Header: Hero Identity & Class */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#EDF1EA]">
        <div>
          <p className="text-xs font-semibold text-[#133E30]">
            Kad Watak Penjelajah · {rpg.rankTitle}
          </p>
          <h2 className="font-heading text-xl font-bold text-[#10261F] mt-0.5">
            {creature.name} · {creature.rpgClass}
          </h2>
          <p className="text-xs text-[#586D65] mt-0.5 tabular-metric">
            Tahap Evolusi {currentStage.stage}/10 · {currentStage.name} · Gelaran {tierMeta.label}
          </p>
        </div>

        <div className="text-right shrink-0">
          <p className="text-[11px] font-semibold text-[#586D65]">Kuasa Penjelajah</p>
          <p className="font-heading text-2xl font-extrabold text-[#133E30] tabular-metric flex items-center justify-end gap-1.5">
            <Shield className="w-4 h-4 text-[#F59E0B]" />
            <span>{rpg.powerRating}</span>
          </p>
        </div>
      </div>

      {/* Main RPG Spotlight + Equipment Loadout */}
      <div className="grid sm:grid-cols-12 gap-5 items-center">
        {/* Left: Portrait Medallion */}
        <div
          className={`sm:col-span-5 rounded-2xl bg-gradient-to-br ${creature.bgGradient} border ${creature.borderColor} p-5 flex flex-col items-center text-center`}
        >
          <AvatarDisplay
            xp={xp}
            creatureId={creature.id}
            equippedItems={equippedItems}
            size="xl"
            variant="plain"
          />
          <p className="font-heading text-sm font-bold text-[#10261F] mt-3.5">
            {currentStage.name}
          </p>
          <p className="text-xs text-[#4C6058] mt-1 leading-relaxed">
            {currentStage.description}
          </p>
          <p className="text-[11px] font-semibold text-[#133E30] mt-2">
            Bonus Kelas: {creature.statBonusLabel}
          </p>
        </div>

        {/* Right: Real-Life RPG Stats & Equipment Slots */}
        <div className="sm:col-span-7 space-y-4">
          {/* 4-Stat Grid derived from real study data */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#10261F]">
                Atribut Real-Life RPG
              </p>
              <span className="text-[11px] text-[#586D65]">
                Terus daripada rekod belajar anda
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {rpg.stats.map((stat) => (
                <div
                  key={stat.code}
                  className="rounded-xl bg-[#F7F8F4] border border-[#DEE3D8] p-3"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold text-[#10261F]">
                      {stat.code} · {stat.label}
                    </span>
                    <span className="font-mono text-sm font-bold text-[#133E30] tabular-metric">
                      {stat.value}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#E5EBE0] overflow-hidden mt-2">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${stat.percent}%` }}
                      transition={{ duration: 0.7, ease: "easeOut" }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: stat.accent }}
                    />
                  </div>
                  <p className="text-[11px] text-[#586D65] mt-1.5 truncate tabular-metric">
                    {stat.sourceHint}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 3-Slot RPG Gear Loadout */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#10261F]">
                Kelengkapan Dipakai ({rpg.equippedCount}/3)
              </p>
              {onOpenShop && (
                <button
                  type="button"
                  onClick={onOpenShop}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#133E30] hover:underline whitespace-nowrap"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Urus di Kedai</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2">
              {GEAR_SLOTS.map(({ slot, label, emptyHint }) => {
                const itemId = equippedItems?.[slot];
                const item = itemId ? getItemById(itemId) : null;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={onOpenShop}
                    disabled={!onOpenShop}
                    className={`rounded-xl p-2.5 border text-left transition-colors ${
                      item
                        ? "bg-[#EDF4F0] border-[#B9D3C5] hover:border-[#133E30]"
                        : "bg-[#F7F8F4] border-[#DEE3D8] hover:border-[#8BB5A2]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11px] font-semibold text-[#586D65]">
                        {label}
                      </span>
                      {item && <Check className="w-3 h-3 text-[#133E30]" />}
                    </div>
                    <div className="flex items-center gap-1.5 mt-1 min-w-0">
                      <span className="text-lg leading-none shrink-0">
                        {item ? item.emoji : "＋"}
                      </span>
                      <span className="text-xs font-semibold text-[#10261F] truncate">
                        {item ? item.name : emptyHint}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* XP Evolution Progress */}
      <div className="space-y-3 pt-1">
        {!isMaxStage && nextStage ? (
          <div>
            <div className="flex flex-wrap justify-between items-center gap-2 mb-1.5 text-xs">
              <span className="font-semibold text-[#10261F] tabular-metric">
                {xpToNext.toLocaleString()} XP lagi ke Tahap {nextStage.stage} ({nextStage.name})
              </span>
              <span className="font-mono font-semibold text-[#133E30] tabular-metric">
                {percent}%
              </span>
            </div>
            <div className="h-2.5 bg-[#EDF4F0] rounded-full overflow-hidden border border-[#DEE3D8]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${percent}%` }}
                transition={{ duration: 0.9, ease: "easeOut" }}
                className="h-full bg-gradient-to-r from-[#133E30] to-[#F59E0B] rounded-full"
              />
            </div>
          </div>
        ) : (
          <div className="rounded-xl bg-[#FEF6E7] border border-[#F5D08A] px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-[#D97706] shrink-0" />
              <div>
                <p className="font-heading text-sm font-bold text-[#78350F]">
                  Tahap Maksimum Tercapai
                </p>
                <p className="text-xs text-[#92400E]">
                  {userName} dan {creature.name} telah bergelar Raja Penjaga.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 10-Stage Evolution Timeline */}
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 pt-1">
          {creature.stages.map((stage) => {
            const isUnlocked = xp >= stage.xpRequired;
            const isCurrent = stage.stage === currentStage.stage;

            return (
              <div
                key={stage.stage}
                title={`Tahap ${stage.stage}: ${stage.name} (${stage.xpRequired} XP)`}
                className={`flex flex-col items-center gap-1 rounded-xl p-1.5 border transition-colors ${
                  isCurrent
                    ? "bg-[#EDF4F0] border-[#133E30]"
                    : isUnlocked
                      ? "bg-[#F7F8F4] border-[#D4E2DA]"
                      : "bg-[#F7F8F4]/60 border-[#ECEFE7] opacity-65"
                }`}
              >
                <div className="relative w-8 h-8 rounded-lg overflow-hidden bg-white border border-[#DEE3D8] flex items-center justify-center">
                  {isUnlocked ? (
                    stage.stage >= 4 && creature.imageUrl ? (
                      <>
                        <img
                          src={creature.imageUrl}
                          alt={stage.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute bottom-0 right-0 text-[9px] bg-white/90 px-0.5 leading-none rounded-tl">
                          {stage.emoji}
                        </span>
                      </>
                    ) : (
                      <span className="text-base leading-none">{stage.emoji}</span>
                    )
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-[#70857D]" />
                  )}
                </div>
                <span
                  className={`text-[10px] font-semibold text-center leading-tight w-full truncate ${
                    isCurrent ? "text-[#133E30]" : "text-[#586D65]"
                  }`}
                >
                  T{stage.stage}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}