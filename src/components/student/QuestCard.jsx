import React from 'react';
import { Play, Star, Trophy } from 'lucide-react';

const QuestCard = ({ questData, onStart }) => {
  if (!questData) return null;

  return (
    <div className="bg-[#133E30] border border-[#1E5845] rounded-2xl p-6 sm:p-8 shadow-sm text-white font-body">
      <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
        <div className="flex-1 space-y-3">
          <div className="inline-flex items-center gap-1.5 text-amber-300 text-xs font-semibold">
            <Trophy className="w-3.5 h-3.5" /> Cabaran Hari Ini
          </div>

          <div>
            <h3 className="font-heading text-2xl sm:text-3xl font-extrabold text-white leading-tight">
              {questData.narrative.title}
            </h3>
            <p className="text-sm sm:text-base text-[#D6E5DD] mt-2 font-medium leading-relaxed">
              {questData.narrative.desc}
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs font-semibold text-[#D6E5DD] pt-1 tabular-metric">
            <span>Ganjaran: <strong className="text-amber-300">{questData.rewards.xp} XP</strong></span>
            <span aria-hidden="true">·</span>
            <span className="flex items-center gap-1 text-amber-300">
              {questData.rewards.stars} <Star className="w-3.5 h-3.5 fill-amber-300" />
            </span>
          </div>
        </div>

        <button
          onClick={onStart}
          className="w-full md:w-auto px-6 py-3.5 bg-amber-500 hover:bg-amber-400 text-[#10261F] font-bold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
        >
          Mula Pengembaraan <Play className="w-4 h-4 fill-current" />
        </button>
      </div>
    </div>
  );
};

export default QuestCard;
