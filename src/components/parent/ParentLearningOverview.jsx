// src/components/parent/ParentLearningOverview.jsx
// Displays child profile summary card for Parent Intelligence Dashboard

import React from "react";
import { Trophy, BookOpen } from "lucide-react";

export default function ParentLearningOverview({ childProfile, learningProgress }) {
  if (!childProfile) return null;

  const { nickname, avatar, level, total_xp } = childProfile;
  const { quizzes_completed = 0, average_score = 0 } = learningProgress || {};

  return (
    <div className="p-6 bg-[#133E30] border border-[#1E5845] rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.06)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-left">
      <div className="flex items-center gap-4">
        {/* Avatar */}
        <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/15 shrink-0 flex items-center justify-center text-3xl">
          {avatar || "🐢"}
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium text-[#D6E5DD]">
            <span className="text-amber-300 font-semibold">Profil Anak</span>
            <span aria-hidden="true">·</span>
            <span>Tahap {level} Explorer</span>
          </div>
          <h2 className="font-heading text-xl font-bold text-white">{nickname}</h2>
          <div className="flex items-center gap-3 text-xs font-semibold text-[#D6E5DD] tabular-metric">
            <span className="flex items-center gap-1 text-amber-300">
              <Trophy className="w-3.5 h-3.5" /> {total_xp} XP
            </span>
            <span aria-hidden="true">·</span>
            <span className="flex items-center gap-1 text-[#EDF4F0]">
              <BookOpen className="w-3.5 h-3.5" /> {quizzes_completed} Misi Selesai
            </span>
          </div>
        </div>
      </div>

      <div className="p-3.5 bg-white/10 border border-white/15 rounded-xl text-center self-stretch sm:self-auto flex items-center justify-center px-6">
        <div>
          <span className="text-xs font-medium text-[#D6E5DD] block">Purata Skor</span>
          <span className="font-heading text-2xl font-bold text-amber-300 tabular-metric">{average_score}%</span>
        </div>
      </div>
    </div>
  );
}
