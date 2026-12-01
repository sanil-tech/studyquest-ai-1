import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DiagnosticIntro() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F7F8F4] font-body text-[#10261F] flex flex-col items-center justify-center px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-lg w-full space-y-5 text-center"
      >
        {/* Mascot */}
        <motion.div
          initial={{ scale: 0.7, rotate: -10 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="w-24 h-24 mx-auto rounded-2xl bg-[#133E30] border border-[#1A5240] flex items-center justify-center text-5xl shadow-[0_2px_8px_rgba(19,62,48,0.16)]"
        >
          🐢
        </motion.div>

        {/* Title */}
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B45309]">
            Misi Penemuan StudyQuest
          </p>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#10261F] mt-1.5">
            Selamat Datang, Pengembara!
          </h1>
        </div>

        {/* Suku Dialogue */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white border border-[#DEE3D8] rounded-2xl p-5 text-left space-y-2.5 shadow-[0_1px_2px_rgba(16,38,31,0.04)]"
        >
          <p className="text-sm font-bold text-[#133E30]">🐢 Suku berkata:</p>
          <p className="text-sm text-[#10261F] leading-relaxed">
            &ldquo;Sebelum memulakan perjalanan ilmu, Suku ingin mengenali kemahiran asas kamu.
            Kita akan main satu permainan ringkas untuk kenal huruf, nombor dan menulis.&rdquo;
          </p>
          <p className="text-xs text-[#586D65] leading-relaxed">
            Ini bukan ujian — ia adalah misi penemuan untuk memahami tahap permulaan kamu.
            Jawab dengan jujur ya!
          </p>
        </motion.div>

        {/* Adaptive Flow Info */}
        <div className="bg-white border border-[#DEE3D8] rounded-2xl p-4 space-y-3 text-left shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
          <p className="text-xs font-bold text-[#586D65] uppercase tracking-wider text-center">Bagaimana ia berfungsi:</p>
          <div className="flex items-center gap-3">
            <span className="w-7 h-7 rounded-lg bg-[#EDF4F0] border border-[#D4E2DA] flex items-center justify-center text-xs font-extrabold text-[#133E30] shrink-0">1</span>
            <div>
              <p className="text-xs font-bold text-[#10261F]">Saringan Ringkas</p>
              <p className="text-[11px] text-[#586D65]">Soalan pantas untuk kenal tahap umum kamu</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="w-7 h-7 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-xs font-extrabold text-[#B45309] shrink-0">2</span>
            <div>
              <p className="text-xs font-bold text-[#10261F]">Siasatan Kemahiran</p>
              <p className="text-[11px] text-[#586D65]">Soalan khusus hanya untuk kemahiran yang perlu diterokai</p>
            </div>
          </div>
        </div>

        {/* 3M Modules */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { emoji: "📖", label: "Membaca", color: "text-[#133E30]", border: "border-[#D4E2DA] bg-[#EDF4F0]" },
            { emoji: "✏️", label: "Menulis", color: "text-[#10261F]", border: "border-[#DEE3D8] bg-white" },
            { emoji: "🔢", label: "Mengira", color: "text-[#B45309]", border: "border-amber-200 bg-amber-50" },
          ].map((mod, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + i * 0.1 }}
              className={`border ${mod.border} rounded-2xl p-3 text-center shadow-[0_1px_2px_rgba(16,38,31,0.04)]`}
            >
              <div className="text-2xl mb-1">{mod.emoji}</div>
              <p className={`text-xs font-bold ${mod.color}`}>{mod.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Start Button */}
        <Button
          onClick={() => navigate("/diagnostic/assessment")}
          className="w-full h-12 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-sm rounded-xl transition-colors"
        >
          <Sparkles className="w-4 h-4 mr-2 text-[#FBBF24]" />
          Mula Misi Penemuan!
        </Button>

        <button
          onClick={() => navigate("/dashboard")}
          className="text-xs text-[#586D65] hover:text-[#10261F] font-semibold flex items-center gap-1 mx-auto"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Kembali ke Dashboard
        </button>
      </motion.div>
    </div>
  );
}