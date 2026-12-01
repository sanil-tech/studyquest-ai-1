// src/components/parent/ai-insights/PremiumGate.jsx
// Premium upsell card shown to free-tier parents.
import React from "react";
import { Crown, Sparkles, Brain, Target, AlertTriangle, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const FEATURES = [
  { icon: Sparkles, text: "Laporan Pertumbuhan AI Mingguan" },
  { icon: Brain, text: "Analisis Corak Pembelajaran" },
  { icon: Target, text: "Cadangan Misi Personal" },
  { icon: AlertTriangle, text: "Sistem Amaran Awal" },
  { icon: MessageCircle, text: "Chat AI dengan Suku" },
];

export default function PremiumGate() {
  return (
    <div className="bg-[#133E30] border border-[#1E5845] rounded-2xl p-6 text-white text-center space-y-4 shadow-[0_1px_2px_rgba(16,38,31,0.08)]">
      <div className="flex justify-center">
        <div className="bg-white/10 p-3 rounded-2xl">
          <Crown className="w-6 h-6 text-amber-300" />
        </div>
      </div>
      <div>
        <h3 className="font-heading text-base font-bold text-white flex items-center justify-center gap-1.5">
          Suku AI Learning Insights
        </h3>
        <p className="text-xs text-[#D6E5DD] mt-1 leading-relaxed">
          Buka analisis pembelajaran diberkuasa AI — fahami kekuatan, kelemahan dan corak pembelajaran anak anda.
        </p>
      </div>
      <div className="bg-white/10 border border-white/10 rounded-xl p-3.5 space-y-2 text-left">
        {FEATURES.map((f, i) => (
          <p key={i} className="text-xs font-semibold flex items-center gap-2 text-[#EDF4F0]">
            <f.icon className="w-3.5 h-3.5 text-amber-300 shrink-0" /> {f.text}
          </p>
        ))}
      </div>
      <Button className="w-full bg-amber-500 hover:bg-amber-400 text-[#10261F] font-semibold text-xs h-10 rounded-xl whitespace-nowrap">
        <Crown className="w-3.5 h-3.5 mr-1.5" /> Naik Taraf ke Premium
      </Button>
    </div>
  );
}