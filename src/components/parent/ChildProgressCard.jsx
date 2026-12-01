import React from 'react';
import { Target, Flame, Sparkles } from 'lucide-react';

export default function ChildProgressCard({ name, xp, streak, progress }) {
  return (
    <div className="bg-white rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)] border border-[#DEE3D8] p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-heading text-xl font-bold text-[#10261F]">Prestasi {name}</h2>
        <div className="text-[#133E30] text-sm font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 tabular-metric">
          <Target size={16} />
          {progress}% Silibus
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-1">
        <div className="bg-[#EDF4F0] border border-[#D4E2DA] rounded-xl p-4 flex items-center gap-3">
          <div className="bg-white border border-[#D4E2DA] p-2 rounded-lg">
            <Flame className="text-[#133E30]" size={22} />
          </div>
          <div>
            <p className="text-xs font-medium text-[#586D65]">Konsistensi</p>
            <p className="font-heading text-xl font-bold text-[#10261F] tabular-metric">{streak} Hari</p>
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-3">
          <div className="bg-white border border-amber-200 p-2 rounded-lg">
            <Sparkles className="text-amber-700" size={22} />
          </div>
          <div>
            <p className="text-xs font-medium text-amber-800">Jumlah XP</p>
            <p className="font-heading text-xl font-bold text-amber-950 tabular-metric">{xp}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
