import React from 'react';
import { Zap, Shield } from 'lucide-react';
import { calculateLevel } from '../../services/gamificationService';

const LevelProgress = ({ totalXp }) => {
  const { level, progressPercentage } = calculateLevel(totalXp);

  return (
    <div className="flex items-center gap-4 bg-white px-4 py-2.5 rounded-2xl border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)] font-body">
      <div className="relative">
        <Shield className="w-9 h-9 text-[#133E30] fill-[#EDF4F0]" />
        <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-[#133E30] tabular-metric">
          {level}
        </span>
      </div>

      <div className="flex-1 min-w-[120px]">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-bold text-[#10261F] tabular-metric">Tahap {level}</span>
          <span className="text-xs font-semibold text-[#586D65] flex items-center gap-1 tabular-metric">
            <Zap className="w-3 h-3 text-amber-600" /> {totalXp} XP
          </span>
        </div>

        <div className="h-2 bg-[#EAEFE7] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#133E30] transition-all duration-1000 ease-out"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export default LevelProgress;
