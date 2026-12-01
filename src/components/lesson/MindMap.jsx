// src/components/lesson/MindMap.jsx
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Volume2, HelpCircle } from "lucide-react";
import { formatMalaySpeechText } from "@/lib/malaySpeechFormatter";

const branchColors = [
  { bg: "bg-[#EDF4F0]", border: "border-[#D4E2DA]", text: "text-[#133E30]", dot: "bg-[#133E30]", hover: "hover:bg-[#E1EDE6]" },
  { bg: "bg-amber-50", border: "border-amber-200", text: "text-[#B45309]", dot: "bg-[#D97706]", hover: "hover:bg-amber-100/70" },
  { bg: "bg-[#F7F8F4]", border: "border-[#DEE3D8]", text: "text-[#10261F]", dot: "bg-[#3C544B]", hover: "hover:bg-[#EFF4F0]" },
  { bg: "bg-rose-50", border: "border-rose-200", text: "text-rose-800", dot: "bg-rose-600", hover: "hover:bg-rose-100/60" },
];

export default function MindMap({ mindMap, lang = "ms" }) {
  const [availableVoices, setAvailableVoices] = useState([]);

  // Muatkan senarai suara neural sistem peranti pelajar secara asinkronus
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

  // Memburu slang manusia Bahasa Melayu (ms-MY) atau Inggeris (en-US) gred premium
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

  // Enjin sebutan text-to-speech neuron
  const sebutTeks = (textToSpeak) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel(); // Hentikan sebutan lama jika bertindih
      if (!textToSpeak) return;

      const prepared = lang === "en" ? textToSpeak : formatMalaySpeechText(textToSpeak);
      if (!prepared) return;

      const utterance = new SpeechSynthesisUtterance(prepared);
      const suaraTerbaik = dapatkanSuaraTerbaik(lang);

      if (suaraTerbaik) {
        utterance.voice = suaraTerbaik;
      } else {
        utterance.lang = lang === "en" ? "en-US" : "ms-MY";
      }

      utterance.rate = lang === "en" ? 0.90 : 0.88; // Kelajuan mesra kanak-kanak
      utterance.pitch = lang === "en" ? 1.0 : 1.05;

      window.speechSynthesis.speak(utterance);
    }
  };

  // Membacakan keseluruhan dahan kecil di bawah dahan utama
  const sebutDahan = (label, children = []) => {
    let teksPenuh = label;
    if (children.length > 0) {
      // Ditambah jeda titik (.) supaya intonasi robot berhenti seketika sebelum membaca isi kandungan
      teksPenuh += lang === "en" ? ". It includes: " : ". Di bawahnya terdapat: ";
      teksPenuh += children.join(", ");
    }
    sebutTeks(teksPenuh);
  };

  if (!mindMap) return null;
  const { central_topic, branches = [] } = mindMap;

  return (
    <div className="bg-white rounded-2xl p-5 border border-[#DEE3D8] space-y-4 text-[#10261F]">
      
      {/* HEADER BAR */}
      <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-3">
        <div className="flex items-center gap-2">
          <span className="text-lg">🧠</span>
          <h3 className="font-heading font-bold text-[#10261F] text-sm sm:text-base">Gambarajah Minda</h3>
        </div>
      </div>

      {/* CENTRAL TOPIC BLOCK */}
      <div className="flex flex-col items-center justify-center pt-2">
        <button
          type="button"
          onClick={() => sebutTeks(central_topic)}
          className="px-6 py-3 bg-[#133E30] hover:bg-[#1A5240] text-white rounded-xl font-bold text-center cursor-pointer flex items-center gap-2 transition-colors select-none group"
        >
          <span>{central_topic}</span>
          <Volume2 className="w-4 h-4 text-[#D6E5DD] group-hover:text-white transition-colors shrink-0" />
        </button>
        
        {/* Tali Penghubung Akar Visual */}
        <div className="w-px h-5 bg-[#DEE3D8] mt-2" />
      </div>

      {/* GRID DAHAN MINDA INTERAKTIF */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1 select-none">
        {branches.map((branch, i) => {
          const color = branchColors[i % branchColors.length];
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              onClick={() => sebutDahan(branch.label, branch.children)}
              className={`${color.bg} ${color.border} ${color.hover} border rounded-xl p-3.5 cursor-pointer transition-colors flex flex-col justify-between group relative`}
            >
              <div>
                <div className="absolute top-2.5 right-2.5 opacity-60 group-hover:opacity-100 transition-opacity">
                  <Volume2 className={`w-3.5 h-3.5 ${color.text}`} />
                </div>

                <div className="flex items-center gap-2 mb-2 pr-5">
                  <span className={`w-2 h-2 rounded-full ${color.dot} shrink-0`} />
                  <p className={`font-bold text-xs sm:text-sm leading-tight ${color.text}`}>{branch.label}</p>
                </div>
                
                {branch.children && branch.children.length > 0 && (
                  <ul className="space-y-1">
                    {branch.children.map((child, ci) => (
                      <li key={ci} className="text-xs text-[#3C544B] flex items-start gap-1.5 leading-snug">
                        <span className={`${color.text} font-bold`}>•</span>
                        <span>{child}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* INFO FOOTER BANNER */}
      <p className="text-center text-xs text-[#586D65] flex items-center justify-center gap-1.5 pt-1">
        <HelpCircle className="w-3.5 h-3.5 text-[#133E30]" />
        <span>Ketik pada tajuk pusat atau kotak dahan untuk mendengarnya dibacakan.</span>
      </p>
    </div>
  );
}