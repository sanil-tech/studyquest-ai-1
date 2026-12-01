// src/components/lesson/Flashcards.jsx
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
// 🌟 PASTIKAN 'Sparkles' ADA DI DALAM SENARAI IMPORT INI:
import { ChevronLeft, ChevronRight, HelpCircle, Sparkles, CheckCircle2, RotateCcw, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatMalaySpeechText } from "@/lib/malaySpeechFormatter";

export default function Flashcards({ flashcards = [], lang = "ms" }) {
  const [current, setCurrent] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [revealedCount, setRevealedCount] = useState(new Set());
  const [availableVoices, setAvailableVoices] = useState([]);

  // Muatkan senarai suara sistem operasi dengan selamat
  useEffect(() => {
    if (!("speechSynthesis" in window)) return;

    const loadVoices = () => {
      setAvailableVoices(window.speechSynthesis.getVoices());
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  // Memburu suara manusia paling berkualiti tinggi mengikut slang subjek
  const dapatkanSuaraTerbaik = (bahasaMisi) => {
    if (availableVoices.length === 0) return null;

    if (bahasaMisi === "en") {
      const enVoices = availableVoices.filter(v => v.lang.includes("en-US") || v.lang.includes("en-GB"));
      return enVoices.find(v => v.name.toLowerCase().includes("natural") || v.name.toLowerCase().includes("neural")) ||
             enVoices.find(v => v.name.toLowerCase().includes("google")) ||
             enVoices[0];
    } else {
      const msVoices = availableVoices.filter(v => v.lang.includes("ms-MY") || v.lang.startsWith("ms"));
      if (msVoices.length === 0) return null;

      return msVoices.find(v => v.name.toLowerCase().includes("natural") || v.name.toLowerCase().includes("neural")) ||
             msVoices.find(v => v.name.toLowerCase().includes("online")) ||
             msVoices.find(v => v.name.toLowerCase().includes("google")) ||
             msVoices.find(v => v.name.toLowerCase().includes("amira")) ||
             msVoices[0];
    }
  };

  const extractEmojis = (text) => {
    if (!text) return "";
    const emojiRegex = /[\u{1F300}-\u{1F9FF}\u{2700}-\u{27BF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{1F1E6}-\u{1F1FF}]/gu;
    const matches = text.match(emojiRegex);
    return matches ? matches.join("") : "";
  };

  const cleanText = (text) => {
    if (!text) return "";
    const emojiRegex = /[\u{1F300}-\u{1F9FF}\u{2700}-\u{27BF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{1F1E6}-\u{1F1FF}]/gu;
    const stripped = text.replace(emojiRegex, "").trim();
    return lang === "en" ? stripped : formatMalaySpeechText(stripped);
  };

  const sebutTeks = (textToSpeak) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const textBersih = cleanText(textToSpeak);
      if (!textBersih) return;

      const utterance = new SpeechSynthesisUtterance(textBersih);
      const suaraTerbaik = dapatkanSuaraTerbaik(lang);

      if (suaraTerbaik) {
        utterance.voice = suaraTerbaik;
      } else {
        utterance.lang = lang === "en" ? "en-US" : "ms-MY";
      }

      utterance.rate = lang === "en" ? 0.90 : 0.88; 
      utterance.pitch = lang === "en" ? 1.0 : 1.05;

      window.speechSynthesis.speak(utterance);
    }
  };

  const card = flashcards[current];

  useEffect(() => {
    if (flashcards.length > 0 && card) {
      const textToSpeak = flipped ? card.back : card.front;
      const timer = setTimeout(() => sebutTeks(textToSpeak), 350);
      return () => clearTimeout(timer);
    }
  }, [current, flipped, flashcards, availableVoices]);

  useEffect(() => {
    return () => {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  const next = () => { 
    setFlipped(false); 
    setCurrent(p => Math.min(p + 1, flashcards.length - 1)); 
  };
  
  const prev = () => { 
    setFlipped(false); 
    setCurrent(p => Math.max(p - 1, 0)); 
  };

  const handleFlip = () => {
    setFlipped(!flipped);
    if (!flipped) {
      setRevealedCount(prev => new Set([...prev, current]));
    }
  };

  const resetGame = () => {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setFlipped(false);
    setCurrent(0);
    setRevealedCount(new Set());
  };
  
  if (!card || flashcards.length === 0) {
    return (
      <div className="text-center py-12 text-sm text-[#586D65] bg-[#F7F8F4] rounded-2xl border border-dashed border-[#DEE3D8] p-6">
        Belum ada kad imbas yang dimuat. Sila muatkan nota atau bank soalan terlebih dahulu.
      </div>
    );
  }

  const frontEmojis = extractEmojis(card.front);
  const backEmojis = extractEmojis(card.back);

  return (
    <div className="bg-white rounded-2xl p-6 border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)] max-w-xl mx-auto space-y-6 text-[#10261F]">
      
      {/* HEADER GAME BAR */}
      <div className="flex items-center justify-between bg-[#F7F8F4] px-4 py-3 rounded-xl border border-[#DEE3D8]">
        <div className="flex items-center gap-2.5">
          <div className="bg-[#EDF4F0] border border-[#D4E2DA] p-2 rounded-xl text-[#133E30]">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-[#10261F] text-sm sm:text-base">
              Cabaran Kad Imbas
            </h3>
            <p className="text-xs text-[#586D65] tabular-metric">
              Kad {current + 1} daripada {flashcards.length}
            </p>
          </div>
        </div>
        
        {/* PROGRES BAR */}
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#133E30] tabular-metric">
          <CheckCircle2 className="w-4 h-4 text-[#133E30]" />
          <span>{revealedCount.size}/{flashcards.length} Selesai</span>
        </div>
      </div>

      {/* MAIN 3D FLIP CONTAINER */}
      <div className="relative h-72 w-full cursor-pointer select-none" style={{ perspective: "1200px" }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            className="absolute inset-0 w-full h-full"
            style={{ transformStyle: "preserve-3d" }}
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ duration: 0.45, ease: "easeInOut" }}
            onClick={handleFlip}
          >
            {/* FRONT OF CARD */}
            <div
              className="absolute inset-0 flex flex-col items-center justify-between bg-[#F7F8F4] rounded-2xl border border-[#DEE3D8] p-6 text-center shadow-sm"
              style={{ backfaceVisibility: "hidden" }}
            >
              <button
                onClick={(e) => { e.stopPropagation(); sebutTeks(card.front); }}
                className="absolute top-4 right-4 p-2 bg-white hover:bg-[#EFF4F0] text-[#133E30] border border-[#DEE3D8] rounded-xl transition-colors z-20"
                title="Dengar semula"
              >
                <Volume2 className="w-4 h-4" />
              </button>

              <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
                <span className="text-lg">❓</span>
              </div>

              <div className="space-y-3 px-2 flex-1 flex flex-col justify-center items-center overflow-hidden">
                <span className="text-xs font-semibold text-[#B45309] shrink-0">
                  Teka Jawapan
                </span>

                {frontEmojis && (
                  <div className="text-4xl sm:text-5xl tracking-widest py-1 shrink-0">
                    {frontEmojis}
                  </div>
                )}

                <p className="text-base sm:text-lg font-heading font-bold text-[#10261F] leading-snug max-h-24 overflow-y-auto no-scrollbar">
                  {cleanText(card.front)}
                </p>
              </div>

              <div className="text-xs font-medium text-[#586D65] shrink-0">
                Sentuh kad untuk semak jawapan
              </div>
            </div>

            {/* BACK OF CARD */}
            <div
              className="absolute inset-0 flex flex-col items-center justify-between bg-[#133E30] rounded-2xl border border-[#1E5845] p-5 text-center shadow-sm text-white"
              style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
            >
              <button
                onClick={(e) => { e.stopPropagation(); sebutTeks(card.back); }}
                className="absolute top-4 right-4 p-2 bg-white/15 hover:bg-white/25 text-white rounded-xl transition-colors z-20 border border-white/15"
                title="Dengar semula"
              >
                <Volume2 className="w-4 h-4" />
              </button>

              <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center border border-white/20 shrink-0">
                <span className="text-lg">🎉</span>
              </div>

              <div className="w-full flex-1 flex flex-col justify-center items-center px-2 my-auto overflow-hidden">
                <span className="text-xs font-semibold text-[#FBBF24] mb-2 shrink-0">
                  Jawapan Tepat
                </span>
                
                {backEmojis && (
                  <div className="text-4xl sm:text-5xl tracking-widest mb-2 shrink-0">
                    {backEmojis}
                  </div>
                )}
                
                <div className="w-full bg-white/10 p-3 sm:p-4 rounded-xl border border-white/15 max-h-28 overflow-y-auto no-scrollbar">
                  <p className="text-xs sm:text-sm font-heading font-semibold text-white text-center leading-relaxed whitespace-pre-line">
                    {cleanText(card.back)}
                  </p>
                </div>
              </div>

              <div className="text-xs font-medium text-[#D6E5DD] shrink-0">
                Sentuh untuk kembali ke soalan
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* CONTROLS BAR */}
      <div className="flex items-center justify-between gap-3 pt-2">
        <Button 
          variant="outline" 
          onClick={prev} 
          disabled={current === 0} 
          className="rounded-xl h-10 px-4 text-xs font-semibold border border-[#DEE3D8] bg-white text-[#133E30] hover:bg-[#EFF4F0] disabled:opacity-50 whitespace-nowrap"
        >
          <ChevronLeft className="w-4 h-4 mr-1" /> Sebelum
        </Button>

        <div className="flex items-center gap-1.5 max-w-[140px] overflow-x-auto no-scrollbar py-1 px-2">
          {flashcards.map((_, i) => (
            <span
              key={i}
              className={`h-2 rounded-full transition-all duration-300 shrink-0 ${
                i === current 
                  ? "bg-[#133E30] w-5" 
                  : revealedCount.has(i) 
                    ? "bg-[#1E5845]/50 w-2" 
                    : "bg-[#DEE3D8] w-2"
              }`}
            />
          ))}
        </div>

        {current === flashcards.length - 1 ? (
          <Button 
            onClick={resetGame} 
            className="rounded-xl h-10 px-4 text-xs font-semibold bg-[#133E30] hover:bg-[#1A5240] text-white whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4 mr-1" /> Main Semula
          </Button>
        ) : (
          <Button 
            variant="outline" 
            onClick={next} 
            disabled={current === flashcards.length - 1} 
            className="rounded-xl h-10 px-4 text-xs font-semibold border border-[#DEE3D8] bg-white text-[#133E30] hover:bg-[#EFF4F0] whitespace-nowrap"
          >
            Seterusnya <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        )}
      </div>

      <p className="text-center text-xs text-[#586D65] flex items-center justify-center gap-1.5 pt-1">
        <HelpCircle className="w-3.5 h-3.5 text-[#133E30]" />
        <span>Menjana audio bacaan bahasa tempatan secara automatik</span>
      </p>
      
    </div>
  );
}