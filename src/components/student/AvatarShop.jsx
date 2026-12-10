import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { AVATAR_ITEMS } from "@/lib/avatarSystem";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Coins, Check, Lock } from "lucide-react";

const SLOTS = ["hat", "glasses", "accessory"];
const SLOT_LABELS = { hat: "👒 Topi", glasses: "👓 Cermin", accessory: "🎒 Aksesori" };
const SLOT_EMOJIS = { hat: "👒", glasses: "👓", accessory: "🎒" };

export default function AvatarShop({
  walletBalance = 0,
  ownedItems = [],
  equippedItems = {},
  onBuy,
  onEquip,
  browseOnly = false,
  onClose,
}) {
  const [activeSlot, setActiveSlot] = useState("hat");
  const [busy, setBusy] = useState(null);

  const itemsBySlot = useMemo(() => {
    const grouped = {};
    for (const slot of SLOTS) {
      grouped[slot] = AVATAR_ITEMS.filter((i) => i.slot === slot);
    }
    return grouped;
  }, []);

  const handleBuy = async (item) => {
    setBusy(item.id);
    try {
      if (!browseOnly) await onBuy(item);
    } finally {
      setBusy(null);
    }
  };

  const handleEquip = async (item) => {
    setBusy(item.id);
    try {
      if (!browseOnly) await onEquip(item);
    } finally {
      setBusy(null);
    }
  };

  return (
    <Dialog open onOpenChange={open => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-lg overflow-y-auto border-[#DEE3D8] bg-white p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between text-lg font-bold font-heading text-[#10261F]">
            <span>Kedai Avatar</span>
            <span className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-amber-800 px-3 py-1 rounded-xl text-xs font-bold tabular-metric">
              <Coins className="w-3.5 h-3.5" />
              {walletBalance} Syiling
            </span>
          </DialogTitle>
        </DialogHeader>

        <div className="flex gap-2 mb-3 p-1 bg-[#F7F8F4] rounded-xl border border-[#DEE3D8]">
          {SLOTS.map((slot) => (
            <button
              key={slot}
              onClick={() => setActiveSlot(slot)}
              className={`flex-1 py-2 rounded-lg font-semibold text-xs transition-colors whitespace-nowrap ${
                activeSlot === slot
                  ? "bg-[#133E30] text-white"
                  : "text-[#586D65] hover:text-[#10261F]"
              }`}
            >
              {SLOT_LABELS[slot]}
            </button>
          ))}
        </div>

        <div className="grid max-h-[380px] grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3 sm:gap-3">
          {itemsBySlot[activeSlot].map((item) => {
            const owned = ownedItems.includes(item.id);
            const equipped = equippedItems[item.slot] === item.id;
            const canAfford = walletBalance >= item.price;

            return (
              <motion.div
                key={item.id}
                whileHover={{ scale: 1.02 }}
                className={`p-3 rounded-2xl border text-center transition-colors ${
                  equipped
                    ? "border-[#133E30] bg-[#EDF4F0]"
                    : owned
                      ? "border-[#D4E2DA] bg-[#F7F8F4]"
                      : "border-[#DEE3D8] bg-white"
                }`}
              >
                <div className="text-4xl mb-1.5">{item.emoji}</div>
                <p className="text-xs font-bold text-[#10261F] leading-tight">
                  {item.name}
                </p>
                <p className="text-[11px] text-[#586D65] mb-2 leading-tight">
                  {item.description}
                </p>

                {browseOnly ? (
                  <span className="inline-flex min-h-9 items-center justify-center gap-1 rounded-lg bg-amber-50 px-2 text-xs font-bold text-amber-900">
                    {equipped ? "Dipakai" : owned ? "Dimiliki" : <><Coins aria-hidden="true" className="size-3" /> {item.price} syiling</>}
                  </span>
                ) : equipped ? (
                  <Button
                    onClick={() => handleEquip(item)}
                    disabled={busy === item.id}
                    size="sm"
                    className="w-full bg-[#133E30] hover:bg-[#1A5240] text-white text-xs font-semibold rounded-xl whitespace-nowrap"
                  >
                    <Check className="w-3 h-3 mr-1" /> Dipakai
                  </Button>
                ) : owned ? (
                  <Button
                    onClick={() => handleEquip(item)}
                    disabled={busy === item.id}
                    size="sm"
                    variant="outline"
                    className="w-full bg-white hover:bg-[#EFF4F0] border-[#DEE3D8] text-[#133E30] text-xs font-semibold rounded-xl whitespace-nowrap"
                  >
                    {busy === item.id ? "..." : "Pakai"}
                  </Button>
                ) : (
                  <Button
                    onClick={() => handleBuy(item)}
                    disabled={!canAfford || busy === item.id}
                    size="sm"
                    className={`w-full text-xs font-semibold rounded-xl tabular-metric whitespace-nowrap ${
                      canAfford
                        ? "bg-amber-500 hover:bg-amber-400 text-[#10261F]"
                        : "bg-[#EAEFE7] text-[#637870]"
                    }`}
                  >
                    {busy === item.id ? (
                      "..."
                    ) : canAfford ? (
                      <span className="flex items-center justify-center gap-1">
                        <Coins className="w-3 h-3" /> {item.price}
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-1">
                        <Lock className="w-3 h-3" /> {item.price}
                      </span>
                    )}
                  </Button>
                )}
              </motion.div>
            );
          })}
        </div>

        <p className="text-xs text-center text-[#586D65] font-medium mt-2">
          {browseOnly ? "Kamu boleh lihat item dan harga. Penebusan dari dompet belum dibuka." : "Beli item guna Syiling Emas, kemudian pakai pada avatar kamu."}
        </p>
      </DialogContent>
    </Dialog>
  );
}