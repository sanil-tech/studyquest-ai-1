import React, { useState } from "react";
import { motion } from "framer-motion";
import { CREATURES } from "@/lib/avatarSystem";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Check, Shield } from "lucide-react";

export default function AvatarSelector({
  currentCreature = "mat",
  onSelect,
  onClose,
}) {
  const [selected, setSelected] = useState(currentCreature);
  const [saving, setSaving] = useState(false);

  const selectedCreature = CREATURES.find((c) => c.id === selected) || CREATURES[0];

  const handleConfirm = async () => {
    setSaving(true);
    try {
      await onSelect(selected);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-lg bg-white border-[#DEE3D8] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-heading text-center text-xl font-bold text-[#10261F]">
            Pilih Penjaga RPG Anda
          </DialogTitle>
          <DialogDescription className="text-center text-xs text-[#586D65]">
            Setiap rakan penjaga membawa kelas RPG unik dan membesar bersama XP pengembaraan anda.
          </DialogDescription>
        </DialogHeader>

        {/* Creature Grid */}
        <div className="grid grid-cols-3 gap-3 mt-2">
          {CREATURES.map((creature) => {
            const isSelected = selected === creature.id;
            return (
              <motion.button
                key={creature.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelected(creature.id)}
                className={`relative p-2.5 rounded-2xl border text-left transition-colors bg-gradient-to-br ${creature.bgGradient} ${
                  isSelected
                    ? "border-[#133E30] ring-2 ring-[#133E30]/20"
                    : "border-[#DEE3D8] hover:border-[#8BB5A2]"
                }`}
              >
                <div className="relative w-full aspect-square rounded-xl bg-white/70 mb-2 overflow-hidden border border-[#DEE3D8] flex items-center justify-center">
                  {creature.imageUrl ? (
                    <img
                      src={creature.imageUrl}
                      alt={creature.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-4xl">{creature.emoji}</span>
                  )}
                  {isSelected && (
                    <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#133E30] text-white flex items-center justify-center shadow-sm">
                      <Check className="w-3 h-3" />
                    </div>
                  )}
                </div>
                <p className="font-heading font-bold text-xs text-[#10261F] truncate">
                  {creature.name}
                </p>
                <p className="text-[11px] text-[#586D65] truncate">
                  {creature.rpgClass}
                </p>
              </motion.button>
            );
          })}
        </div>

        {/* Selected Creature RPG Lore */}
        <div className="mt-2 p-3.5 bg-[#F7F8F4] rounded-xl border border-[#DEE3D8] space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-lg">{selectedCreature.emoji}</span>
              <p className="font-heading font-bold text-sm text-[#10261F] truncate">
                {selectedCreature.name} · {selectedCreature.rpgClass}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#133E30] shrink-0">
              <Shield className="w-3 h-3 text-[#F59E0B]" />
              {selectedCreature.statBonusLabel}
            </span>
          </div>
          <p className="text-xs text-[#586D65] leading-relaxed">
            {selectedCreature.description}
          </p>
        </div>

        {/* Confirm Button */}
        <Button
          onClick={handleConfirm}
          disabled={saving}
          className="w-full bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold rounded-xl h-11 whitespace-nowrap"
        >
          {saving ? "Menyimpan..." : "Sahkan Pilihan Penjaga"}
        </Button>
      </DialogContent>
    </Dialog>
  );
}