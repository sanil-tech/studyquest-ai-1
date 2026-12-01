// src/components/profile/CreatureStoryModal.jsx
// Illustrated storybook introducing the 6 RPG guardian companions, XP mechanics, and 10 evolution levels.

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CREATURES, getCreatureById } from "@/lib/avatarSystem";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { BookOpen, ChevronLeft, ChevronRight, Heart, Zap } from "lucide-react";

const STORY_PAGES = [
  {
    icon: "🌳",
    bgGradient: "from-[#F7F8F4] to-[#EDF4F0]",
    title: "Hutan Ilmu yang Ajaib",
    text: "Di Hutan Ilmu, enam penjaga RPG hidup menjaga khazanah ilmu. Setiap penjaga mewakili satu bidang dan mencari seorang penjelajah muda untuk bersama mereka.",
    type: "allBabies",
  },
  {
    icon: "⭐",
    bgGradient: "from-[#F7F8F4] to-[#FEF6E7]",
    title: "Kuasa Ajaib Bernama XP",
    text: "Setiap kali anda belajar, menjawab kuiz, dan mengekalkan streak harian, anda mengumpul XP yang meningkatkan atribut INT, DEX, VIT, dan WIS penjaga anda.",
    type: "xp",
  },
  {
    icon: "🥚",
    bgGradient: "from-[#F7F8F4] to-[#EDF4F0]",
    title: "10 Tahap Evolusi",
    text: "Setiap penjaga berkembang melalui 10 tahap pertumbuhan — daripada Telur Misteri dan Perantis Rimba hingga ke gelaran Raja Penjaga!",
    type: "evolution",
    evolutionCreatureId: "mat",
  },
  {
    icon: "🛡️",
    bgGradient: "from-[#F7F8F4] to-[#EDF4F0]",
    title: "Setiap Subjek Ada Penjaga RPG",
    text: "Numerix menjaga Matematik, Lexis menjaga Bahasa Inggeris, Sparky menjaga Sains, Shelldon menjaga Sejarah, Skyler menjaga Geografi, dan Rimau menjaga Bahasa Melayu.",
    type: "allCreatures",
  },
  {
    icon: "🤝",
    bgGradient: "from-[#F7F8F4] to-[#FEF6E7]",
    title: "Pilih Penjaga Anda Hari Ini",
    text: "Pilih rakan penjaga yang paling sesuai dengan gaya anda. Dia akan membesar dan menyokong perjalanan pembelajaran anda melalui 10 tahap!",
    type: "choose",
  },
];

function StoryIllustration({ page }) {
  if (page.type === "allBabies") {
    return (
      <div className="grid grid-cols-3 gap-2.5">
        {CREATURES.map((c) => (
          <div key={c.id} className="text-center">
            <div className={`w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br ${c.bgGradient} border ${c.borderColor} overflow-hidden relative flex items-center justify-center shadow-sm`}>
              {c.imageUrl ? (
                <img
                  src={c.imageUrl}
                  alt={c.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-2xl">{c.emoji}</span>
              )}
              <span className="absolute bottom-0.5 right-0.5 text-xs bg-white/90 rounded px-0.5 leading-none">
                {c.stages[0].emoji}
              </span>
            </div>
            <p className="text-xs font-heading font-bold mt-1 text-[#10261F]">{c.name}</p>
          </div>
        ))}
      </div>
    );
  }

  if (page.type === "xp") {
    return (
      <div className="flex flex-col items-center gap-2">
        <motion.div
          animate={{ y: [0, -6, 0], rotate: [0, 4, -4, 0] }}
          transition={{ repeat: Infinity, duration: 2.2 }}
          className="w-16 h-16 rounded-2xl bg-[#FEF6E7] border border-[#F5D08A] flex items-center justify-center shadow-sm"
        >
          <Zap className="w-8 h-8 text-[#D97706] fill-[#F59E0B]" />
        </motion.div>
        <p className="text-xs font-semibold text-[#92400E]">XP = Tenaga Evolusi &amp; Atribut RPG</p>
      </div>
    );
  }

  if (page.type === "evolution") {
    const creature = getCreatureById(page.evolutionCreatureId);
    return (
      <div className="w-full">
        <div className="grid grid-cols-5 gap-1.5">
          {creature.stages.map((stage) => (
            <div
              key={stage.stage}
              className="flex flex-col items-center gap-0.5 rounded-xl bg-white border border-[#DEE3D8] p-1.5"
            >
              <span className="text-base leading-none">{stage.emoji}</span>
              <span className="text-[10px] font-semibold text-[#133E30] tabular-metric">
                T{stage.stage}
              </span>
            </div>
          ))}
        </div>
        <p className="text-center text-xs font-medium text-[#586D65] mt-2.5">
          10 tahap evolusi dari Telur Misteri ke Raja Penjaga.
        </p>
      </div>
    );
  }

  if (page.type === "allCreatures" || page.type === "choose") {
    return (
      <div className="grid grid-cols-3 gap-2.5">
        {CREATURES.map((c) => (
          <div key={c.id} className="text-center">
            <div className={`w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br ${c.bgGradient} border ${c.borderColor} overflow-hidden flex items-center justify-center shadow-sm`}>
              {c.imageUrl ? (
                <img
                  src={c.imageUrl}
                  alt={c.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-2xl">{c.emoji}</span>
              )}
            </div>
            <p className="text-xs font-heading font-bold mt-1 text-[#10261F]">{c.name}</p>
            <p className="text-[11px] text-[#586D65] truncate">{c.rpgClass}</p>
          </div>
        ))}
      </div>
    );
  }

  return null;
}

export default function CreatureStoryModal({ open, onClose }) {
  const [page, setPage] = useState(0);

  const handleNext = () => {
    if (page < STORY_PAGES.length - 1) {
      setPage(page + 1);
    } else {
      handleReset();
      onClose();
    }
  };

  const handlePrev = () => {
    if (page > 0) setPage(page - 1);
  };

  const handleReset = () => setPage(0);

  const current = STORY_PAGES[page];
  const isLastPage = page === STORY_PAGES.length - 1;

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) handleReset(); onClose(); }}>
      <DialogContent className="max-w-lg p-0 overflow-hidden rounded-2xl border-[#DEE3D8] bg-white">
        <div className={`relative bg-gradient-to-b ${current.bgGradient} min-h-[460px] flex flex-col`}>
          {/* Page indicator bars */}
          <div className="flex justify-center gap-1.5 pt-4">
            {STORY_PAGES.map((_, i) => (
              <div
                key={i}
                className={`h-1.5 rounded-full transition-all ${
                  i === page ? "w-6 bg-[#133E30]" : "w-1.5 bg-[#DEE3D8]"
                }`}
              />
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={page}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.25 }}
              className="flex-1 flex flex-col items-center justify-center px-6 py-4 text-center"
            >
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.08, type: "spring" }}
                className="text-4xl mb-3"
              >
                {current.icon}
              </motion.div>

              <h2 className="font-heading text-lg font-bold text-[#10261F] mb-2 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#133E30]" />
                {current.title}
              </h2>

              <p className="text-sm text-[#3C544B] leading-relaxed max-w-sm mb-5">
                {current.text}
              </p>

              <div className="w-full flex justify-center">
                <StoryIllustration page={current} />
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex items-center justify-between px-6 pb-5 pt-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handlePrev}
              disabled={page === 0}
              className="text-[#586D65] hover:bg-white rounded-xl text-xs font-semibold h-9 disabled:opacity-30 whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4 mr-1" /> Undur
            </Button>

            <span className="text-xs font-semibold text-[#586D65] tabular-metric">
              {page + 1} / {STORY_PAGES.length}
            </span>

            <Button
              size="sm"
              onClick={handleNext}
              className="bg-[#133E30] hover:bg-[#1A5240] text-white rounded-xl text-xs font-semibold h-9 px-5 whitespace-nowrap"
            >
              {isLastPage ? (
                <>
                  <Heart className="w-4 h-4 mr-1" /> Selesai
                </>
              ) : (
                <>
                  Seterusnya <ChevronRight className="w-4 h-4 ml-1" />
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}