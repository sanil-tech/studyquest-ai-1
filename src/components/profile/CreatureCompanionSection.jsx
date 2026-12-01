// src/components/profile/CreatureCompanionSection.jsx
// Shows the student's chosen RPG guardian companion + evolution stage (based on XP),
// and allows selecting a different companion. Used on the Profile page.

import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { getChildSessionToken } from "@/lib/childSessionToken";
import { motion } from "framer-motion";
import {
  CREATURES,
  getCreatureById,
  getCreatureStageProgress,
} from "@/lib/avatarSystem";
import { Check, Loader2, Shield, Star, BookOpen } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import CreatureStoryModal from "@/components/profile/CreatureStoryModal";
import AvatarDisplay from "@/components/avatar/AvatarDisplay";

export default function CreatureCompanionSection({
  user,
  xp = 0,
  targetStudentId,
  onCreatureChanged,
}) {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [showStory, setShowStory] = useState(false);

  const currentCreatureId = user?.selected_creature || "mat";
  const creature = getCreatureById(currentCreatureId);
  const stageInfo = getCreatureStageProgress(currentCreatureId, xp);
  const currentStage = stageInfo.currentStage;

  const handleSelectCreature = async (newCreatureId) => {
    if (newCreatureId === currentCreatureId || saving) return;
    setSaving(true);
    try {
      if (targetStudentId) {
        await base44.functions.invoke("updateChildProfile", {
          child_id: targetStudentId,
          selected_creature: newCreatureId,
          child_session_token: getChildSessionToken() || undefined,
        });
      } else {
        await base44.auth.updateMe({ selected_creature: newCreatureId });
      }
      onCreatureChanged?.(newCreatureId);
      toast({
        title: "Penjaga RPG Dipilih",
        description: "Penjaga baharu kini menemani pengembaraan anda.",
      });
    } catch {
      toast({
        title: "Gagal menyimpan",
        description: "Sila cuba lagi.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)] rounded-2xl overflow-hidden bg-white">
      <CardContent className="p-6 space-y-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#133E30]" />
            <h3 className="font-heading text-sm font-bold text-[#10261F]">
              Penjaga RPG &amp; Evolusi
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setShowStory(true)}
            className="flex items-center gap-1.5 text-xs font-semibold text-[#133E30] hover:bg-[#EDF4F0] bg-[#F7F8F4] border border-[#DEE3D8] px-3 py-1.5 rounded-xl transition-colors whitespace-nowrap"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Kisah Penjaga</span>
          </button>
        </div>

        {/* Current Creature + Evolution Stage */}
        <div className={`rounded-2xl p-4 bg-gradient-to-br ${creature.bgGradient} border ${creature.borderColor}`}>
          <div className="flex items-center gap-4">
            <AvatarDisplay
              xp={xp}
              creatureId={creature.id}
              size="lg"
              variant="plain"
            />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-[#133E30]">
                {creature.rpgClass} · Tahap {currentStage.stage}/10
              </p>
              <p className="font-heading font-bold text-base text-[#10261F] truncate">
                {creature.name} · {currentStage.name}
              </p>
              <p className="text-xs text-[#4C6058] mt-0.5 leading-snug">
                {currentStage.description}
              </p>
              <p className="text-[11px] font-semibold text-[#133E30] mt-1">
                {creature.statBonusLabel}
              </p>
            </div>
          </div>

          {/* Evolution Progress Bar */}
          {!stageInfo.isMaxStage ? (
            <div className="mt-4">
              <div className="flex justify-between text-xs font-medium text-[#4C6058] mb-1.5 tabular-metric">
                <span>{xp.toLocaleString()} XP terkumpul</span>
                <span>{stageInfo.xpToNext.toLocaleString()} XP lagi</span>
              </div>
              <div className="h-2 bg-white/80 rounded-full overflow-hidden border border-[#DEE3D8]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${stageInfo.percent}%` }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                  className="h-full bg-gradient-to-r from-[#133E30] to-[#F59E0B] rounded-full"
                />
              </div>
            </div>
          ) : (
            <div className="mt-3 bg-[#FEF6E7] border border-[#F5D08A] rounded-xl px-3 py-2 text-center">
              <p className="text-xs font-bold text-[#92400E] flex items-center justify-center gap-1.5">
                <Star className="w-3.5 h-3.5 text-[#D97706] fill-[#D97706]" />
                Tahap Maksimum Tercapai
              </p>
            </div>
          )}
        </div>

        {/* Creature Selection */}
        <div>
          <p className="text-xs font-semibold text-[#586D65] mb-2.5">
            Tukar Rakan Penjaga RPG
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            {CREATURES.map((c) => {
              const isSelected = c.id === currentCreatureId;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleSelectCreature(c.id)}
                  disabled={saving || isSelected}
                  className={`p-2 rounded-2xl border text-left transition-colors bg-gradient-to-br ${c.bgGradient} relative ${
                    isSelected
                      ? "border-[#133E30] ring-2 ring-[#133E30]/20"
                      : "border-[#DEE3D8] hover:border-[#8BB5A2]"
                  } ${saving ? "opacity-50" : ""}`}
                >
                  <div className="relative w-full aspect-square rounded-xl bg-white/70 mb-1.5 overflow-hidden border border-[#DEE3D8] flex items-center justify-center">
                    {c.imageUrl ? (
                      <img
                        src={c.imageUrl}
                        alt={c.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-3xl">{c.emoji}</span>
                    )}
                    {isSelected && (
                      <div className="absolute top-1 right-1 w-5 h-5 bg-[#133E30] rounded-full flex items-center justify-center shadow">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                    )}
                  </div>
                  <p className="font-heading font-bold text-xs text-[#10261F] truncate">
                    {c.name}
                  </p>
                  <p className="text-[11px] text-[#586D65] truncate">
                    {c.rpgClass}
                  </p>
                </button>
              );
            })}
          </div>
          {saving && (
            <div className="flex items-center justify-center gap-1.5 mt-2 text-xs text-[#586D65]">
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Menyimpan...
            </div>
          )}
        </div>
      </CardContent>

      <CreatureStoryModal open={showStory} onClose={() => setShowStory(false)} />
    </Card>
  );
}