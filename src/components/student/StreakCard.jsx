import React from 'react';
import { Flame } from 'lucide-react';

const StreakCard = ({ streakDays }) => {
  const isActive = streakDays > 0;

  return (
    <div className={`flex items-center gap-3 px-4 py-2.5 rounded-2xl border transition-colors ${
      isActive
        ? 'bg-amber-50 border-amber-200'
        : 'bg-white border-[#DEE3D8]'
    }`}>
      <div className={`p-2 rounded-xl ${isActive ? 'bg-amber-500 text-white' : 'bg-[#F7F8F4] text-[#637870]'}`}>
        <Flame className={`w-5 h-5 ${isActive ? 'text-white fill-white' : 'text-[#637870]'}`} />
      </div>
      <div>
        <div className="text-[11px] font-semibold text-[#586D65]">Streak Semasa</div>
        <div className={`font-bold text-sm tabular-metric ${isActive ? 'text-amber-800' : 'text-[#586D65]'}`}>
          {streakDays} Hari
        </div>
      </div>
    </div>
  );
};

export default StreakCard;
