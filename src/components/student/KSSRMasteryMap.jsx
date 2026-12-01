// src/components/student/KSSRMasteryMap.jsx
// Phase 4A RPG-Style KSSR/KSSM Mastery Map Visualizer
// Renders TP1-TP6 mastery badges, EWMA score bars, and subject progress maps.

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Target,
  Trophy,
} from "lucide-react";

// KSSR / KSSM Tahap Penguasaan (TP1 - TP6) Metadata Definitions
export const TP_LEVELS = {
  1: {
    title: "TP 1: Tahu",
    sub: "Asas Permulaan",
    badge: "🥉",
    bg: "bg-amber-100 text-amber-900 border-amber-300",
    ring: "border-amber-400",
    desc: "Mengingat kembali pengetahuan asas dan kemahiran.",
  },
  2: {
    title: "TP 2: Tahu & Faham",
    sub: "Kefahaman Terbina",
    badge: "🥈",
    bg: "bg-amber-50 text-amber-900 border-amber-200",
    ring: "border-amber-400",
    desc: "Memahami dan menjelaskan fakta serta konsep.",
  },
  3: {
    title: "TP 3: Boleh Buat",
    sub: "Aplikasi Asas",
    badge: "🥇",
    bg: "bg-yellow-100 text-yellow-900 border-yellow-400",
    ring: "border-yellow-500",
    desc: "Mengaplikasikan pengetahuan untuk melaksanakan tugas.",
  },
  4: {
    title: "TP 4: Buat Beradab",
    sub: "Kemahiran Konsisten",
    badge: "💎",
    bg: "bg-emerald-100 text-emerald-900 border-emerald-300",
    ring: "border-emerald-400",
    desc: "Melaksanakan kemahiran secara sistematik dan bersikap positif.",
  },
  5: {
    title: "TP 5: Terpuji",
    sub: "Aplikasi Cemerlang",
    badge: "👑",
    bg: "bg-[#EDF4F0] text-[#133E30] border-[#D4E2DA]",
    ring: "border-[#133E30]",
    desc: "Mengaplikasikan kemahiran dalam situasi baharu secara tekun.",
  },
  6: {
    title: "TP 6: Exemplari",
    sub: "Pakar & Suri Teladan",
    badge: "🔥",
    bg: "bg-amber-50 text-amber-900 border-amber-300",
    ring: "border-amber-500",
    desc: "Berfikir secara kreatif dan menjadi contoh teladan cemerlang.",
  },
};

const DEFAULT_SUBJECTS = [
  { id: "bm", name: "Bahasa Melayu", icon: "📖" },
  { id: "bi", name: "Bahasa Inggeris", icon: "🔤" },
  { id: "mt", name: "Matematik", icon: "🔢" },
  { id: "sn", name: "Sains", icon: "🔬" },
  { id: "sj", name: "Sejarah", icon: "🏛️" },
];

export default function KSSRMasteryMap({ skillProfiles = [], summary = {}, onSelectStandard }) {
  const [selectedSubject, setSelectedSubject] = useState("all");
  const [expandedSubject, setExpandedSubject] = useState(null);

  // Group Skill Profiles by Subject
  const groupedProfiles = React.useMemo(() => {
    const map = {};
    skillProfiles.forEach((profile) => {
      const subj = profile.subject || "Matematik";
      if (!map[subj]) map[subj] = [];
      map[subj].push(profile);
    });
    return map;
  }, [skillProfiles]);

  const subjectNames = Object.keys(groupedProfiles).length > 0
    ? Object.keys(groupedProfiles)
    : DEFAULT_SUBJECTS.map((s) => s.name);

  const activeSubjects = selectedSubject === "all"
    ? subjectNames
    : [selectedSubject];

  return (
    <div className="bg-white rounded-2xl p-6 border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)] space-y-6 font-body">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#DEE3D8]">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#EDF4F0] border border-[#D4E2DA] flex items-center justify-center text-[#133E30] shrink-0">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-semibold text-[#133E30] block">
              Peta Kemahiran KSSR / KSSM
            </span>
            <h2 className="font-heading text-xl font-bold text-[#10261F] leading-tight">
              Peta Penguasaan DSKP Pelajar
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-[#F7F8F4] px-4 py-2.5 rounded-xl border border-[#DEE3D8] self-start sm:self-auto tabular-metric">
          <div>
            <p className="text-[11px] font-semibold text-[#586D65]">Purata EWMA</p>
            <p className="text-base font-bold text-[#133E30]">
              {summary.average_ewma || 0}%
            </p>
          </div>
          <div className="h-7 w-px bg-[#DEE3D8]" />
          <div>
            <p className="text-[11px] font-semibold text-[#586D65]">Kemahiran</p>
            <p className="text-base font-bold text-[#10261F]">
              {summary.total_skills || skillProfiles.length || 0}
            </p>
          </div>
        </div>
      </div>

      {/* Subject Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={() => setSelectedSubject("all")}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap border ${
            selectedSubject === "all"
              ? "bg-[#133E30] text-white border-[#133E30]"
              : "bg-[#F7F8F4] text-[#3C544B] border-[#DEE3D8] hover:bg-[#EFF4F0]"
          }`}
        >
          Semua Subjek ({skillProfiles.length})
        </button>
        {subjectNames.map((subj) => (
          <button
            key={subj}
            onClick={() => setSelectedSubject(subj)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap border ${
              selectedSubject === subj
                ? "bg-[#133E30] text-white border-[#133E30]"
                : "bg-[#F7F8F4] text-[#3C544B] border-[#DEE3D8] hover:bg-[#EFF4F0]"
            }`}
          >
            {subj} ({groupedProfiles[subj]?.length || 0})
          </button>
        ))}
      </div>

      {/* Subject Cards List */}
      <div className="space-y-4">
        {activeSubjects.length === 0 || skillProfiles.length === 0 ? (
          <div className="text-center py-10 bg-[#F7F8F4] rounded-2xl border border-dashed border-[#D4E2DA]">
            <BookOpen className="w-9 h-9 text-[#637870] mx-auto mb-2" />
            <p className="font-bold text-[#10261F] text-sm">
              Belum ada rekod penilaian DSKP.
            </p>
            <p className="text-xs text-[#586D65] mt-1">
              Selesaikan kuiz atau latihan untuk mengemaskini peta penguasaan KSSR anda.
            </p>
          </div>
        ) : (
          activeSubjects.map((subjectName) => {
            const profiles = groupedProfiles[subjectName] || [];
            const isExpanded = expandedSubject === subjectName || activeSubjects.length === 1;

            const subjAvg = profiles.length > 0
              ? Math.round(profiles.reduce((acc, p) => acc + (p.ewma_score ?? p.score ?? 0), 0) / profiles.length)
              : 0;

            const maxTp = profiles.length > 0
              ? Math.max(...profiles.map((p) => p.tp_level || 1))
              : 1;

            const tpMeta = TP_LEVELS[maxTp] || TP_LEVELS[1];

            return (
              <div
                key={subjectName}
                className="bg-[#F7F8F4] rounded-2xl border border-[#DEE3D8] overflow-hidden"
              >
                <div
                  onClick={() => setExpandedSubject(isExpanded ? null : subjectName)}
                  className="p-4 bg-white flex items-center justify-between gap-4 cursor-pointer hover:bg-[#F7F8F4]/70 transition-colors border-b border-[#DEE3D8]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#EDF4F0] border border-[#D4E2DA] flex items-center justify-center text-lg shrink-0">
                      {subjectName.includes("Matematik") ? "🔢" : subjectName.includes("Sains") ? "🔬" : subjectName.includes("Inggeris") ? "🔤" : "📖"}
                    </div>
                    <div>
                      <h3 className="font-heading font-bold text-[#10261F] text-base flex flex-wrap items-center gap-2">
                        <span>{subjectName}</span>
                        <span className="text-[#DEE3D8]" aria-hidden="true">·</span>
                        <span className="text-xs font-semibold text-[#133E30]">
                          {tpMeta.badge} {tpMeta.title}
                        </span>
                      </h3>
                      <p className="text-xs font-medium text-[#586D65] mt-0.5 tabular-metric">
                        {profiles.length} Standard Pembelajaran DSKP Dinilai
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="hidden sm:block text-right">
                      <p className="text-xs font-bold text-[#10261F] tabular-metric">{subjAvg}% Skor EWMA</p>
                      <div className="w-28 h-2 bg-[#EAEFE7] rounded-full overflow-hidden mt-1">
                        <div
                          className="h-full bg-[#133E30] rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(subjAvg, 100)}%` }}
                        />
                      </div>
                    </div>

                    <button className="w-8 h-8 rounded-xl bg-[#F7F8F4] border border-[#DEE3D8] flex items-center justify-center text-[#3C544B] hover:bg-[#EFF4F0] transition-colors">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="p-4 space-y-2.5"
                    >
                      {profiles.map((profile) => {
                        const score = profile.ewma_score ?? profile.score ?? 50;
                        const tp = profile.tp_level || (score >= 85 ? 5 : score >= 70 ? 4 : score >= 50 ? 3 : 2);
                        const tpInfo = TP_LEVELS[tp] || TP_LEVELS[1];
                        const standardCode = profile.standard_pembelajaran || profile.skill || "SK_1.1";

                        return (
                          <div
                            key={profile.id || standardCode}
                            className="bg-white rounded-xl p-3.5 border border-[#DEE3D8] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="flex items-start gap-3 flex-1 min-w-0">
                              <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-base shrink-0 border ${tpInfo.bg}`}>
                                {tpInfo.badge}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap text-xs">
                                  <span className="font-bold text-[#133E30] font-mono">
                                    {standardCode}
                                  </span>
                                  <span aria-hidden="true" className="text-[#DEE3D8]">·</span>
                                  <span className="font-semibold text-[#586D65]">
                                    {tpInfo.title}
                                  </span>
                                </div>
                                <p className="text-xs font-semibold text-[#10261F] mt-1 line-clamp-1">
                                  {profile.skill_description || profile.skill_name || `Kemahiran ${standardCode}`}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 pt-2 sm:pt-0 border-[#DEE3D8]">
                              <div className="text-left sm:text-right">
                                <span className="text-xs font-bold text-[#10261F] tabular-metric">{score}% EWMA</span>
                                <div className="w-24 h-2 bg-[#EAEFE7] rounded-full overflow-hidden mt-0.5">
                                  <div
                                    className={`h-full rounded-full ${
                                      score >= 85
                                        ? "bg-[#133E30]"
                                        : score >= 70
                                        ? "bg-amber-500"
                                        : "bg-rose-600"
                                    }`}
                                    style={{ width: `${Math.min(score, 100)}%` }}
                                  />
                                </div>
                              </div>

                              {onSelectStandard && (
                                <button
                                  onClick={() => onSelectStandard(standardCode, subjectName)}
                                  className="text-xs font-semibold text-white bg-[#133E30] hover:bg-[#1A5240] px-3 py-1.5 rounded-xl transition-colors shrink-0 flex items-center gap-1 whitespace-nowrap"
                                >
                                  <Target className="w-3.5 h-3.5" /> Misi
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })
        )}
      </div>

      {/* KSSR TP Level Guide Legend */}
      <div className="bg-[#F7F8F4] rounded-2xl p-4 border border-[#DEE3D8]">
        <p className="text-xs font-bold text-[#10261F] mb-3 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Panduan Tahap Penguasaan (TP1 - TP6)
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {Object.entries(TP_LEVELS).map(([levelNum, meta]) => (
            <div key={levelNum} className={`p-2.5 rounded-xl border text-center ${meta.bg}`}>
              <div className="text-base">{meta.badge}</div>
              <p className="text-[11px] font-bold leading-tight mt-1">{meta.title}</p>
              <p className="text-[10px] font-medium opacity-80 mt-0.5">{meta.sub}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
