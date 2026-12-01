import React from "react";
import { motion } from "framer-motion";
import { getMasteryEmoji, getMasteryLabel, DIAGNOSTIC_MODULES_META } from "@/lib/diagnosticQuestionBank";
import { Rocket } from "lucide-react";

export default function FoundationProfile({ session, skillResults = [], learningPath = null }) {
  const modules = [
    {
      id: "membaca",
      title: "Membaca",
      emoji: "📖",
      level: session.reading_level,
      mastery: session.reading_mastery,
      tone: "bg-white border-[#DEE3D8] text-[#10261F]",
      accent: "text-[#133E30]",
      startingPoint: learningPath?.reading_starting_point || "",
    },
    {
      id: "menulis",
      title: "Menulis",
      emoji: "✏️",
      level: session.writing_level,
      mastery: session.writing_mastery,
      tone: "bg-white border-[#DEE3D8] text-[#10261F]",
      accent: "text-[#133E30]",
      startingPoint: learningPath?.writing_starting_point || "",
    },
    {
      id: "mengira",
      title: "Mengira",
      emoji: "🔢",
      level: session.numeracy_level,
      mastery: session.numeracy_mastery,
      tone: "bg-white border-[#DEE3D8] text-[#10261F]",
      accent: "text-[#B45309]",
      startingPoint: learningPath?.numeracy_starting_point || "",
    },
  ];

  return (
    <div className="space-y-4">
      <div className="text-center mb-4">
        <h2 className="font-heading text-xl font-bold text-[#10261F]">Profil Asas 3M</h2>
        <p className="text-xs text-[#586D65] mt-1">Keputusan Misi Penemuan StudyQuest</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {modules.map((mod, i) => {
          const moduleMeta = DIAGNOSTIC_MODULES_META.find((m) => m.id === mod.id);
          const skills = skillResults.filter((s) => s.subject === mod.id || s.skill_category === mod.id);
          const maxLevel = moduleMeta?.levelMax || 6;

          return (
            <motion.div
              key={mod.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`rounded-2xl p-4 border shadow-[0_1px_2px_rgba(16,38,31,0.04)] ${mod.tone}`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="text-2xl">{mod.emoji}</div>
                <span className="text-xl">{getMasteryEmoji(mod.mastery)}</span>
              </div>
              <h3 className="font-heading text-base font-bold text-[#10261F]">{mod.title}</h3>
              <div className="mt-1.5 space-y-0.5">
                <p className={`text-xs font-bold tabular-metric ${mod.accent}`}>Tahap {mod.level}/{maxLevel}</p>
                <p className="text-xs text-[#586D65]">{getMasteryLabel(mod.mastery)}</p>
              </div>

              {skills.length > 0 && (
                <div className="mt-3 pt-2.5 border-t border-[#DEE3D8] space-y-1">
                  {skills.map((skill, j) => (
                    <div key={j} className="flex items-center justify-between text-xs">
                      <span className="text-[#3C544B] truncate pr-1">
                        {skill.skill_display_name || moduleMeta?.skillDisplayNames[skill.skill] || skill.skill}
                      </span>
                      <span className="text-[#133E30] font-semibold tabular-metric shrink-0">{skill.score}%</span>
                    </div>
                  ))}
                </div>
              )}

              {mod.startingPoint && (
                <div className="mt-3 pt-2.5 border-t border-[#DEE3D8]">
                  <div className="flex items-start gap-1.5">
                    <Rocket className="w-3.5 h-3.5 text-[#133E30] shrink-0 mt-0.5" />
                    <p className="text-xs text-[#586D65] leading-tight">{mod.startingPoint}</p>
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Total Score */}
      <div className="bg-[#133E30] border border-[#1E5845] rounded-2xl p-4 flex items-center justify-between text-white">
        <span className="text-sm font-semibold text-[#D6E5DD]">Skor Keseluruhan</span>
        <span className="font-heading text-2xl font-bold text-[#FBBF24] tabular-metric">{session.total_score}%</span>
      </div>
    </div>
  );
}