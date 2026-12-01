import React from 'react';
import { Sparkles, Flame, UserCircle } from 'lucide-react';

export default function XPHeader({ studentName, xp, streak }) {
  return (
    <div className="bg-white/95 backdrop-blur-sm px-6 py-3.5 border-b border-[#DEE3D8] flex items-center justify-between sticky top-0 z-50 font-body">
      <div className="flex items-center gap-3">
        <div className="bg-[#EDF4F0] border border-[#D4E2DA] p-2 rounded-xl text-[#133E30]">
          <UserCircle size={24} strokeWidth={2} />
        </div>
        <div>
          <p className="text-xs text-[#586D65] font-medium">Selamat datang</p>
          <h1 className="font-heading text-base font-bold text-[#10261F] whitespace-nowrap">{studentName || "Pengembara"}</h1>
        </div>
      </div>

      <div className="flex items-center gap-4 text-sm font-semibold tabular-metric">
        <div className="flex items-center gap-1.5 text-amber-800">
          <Flame size={16} className="text-amber-600 fill-amber-500" />
          <span>{streak}</span>
        </div>
        <span aria-hidden="true" className="text-[#DEE3D8]">·</span>
        <div className="flex items-center gap-1.5 text-[#133E30]">
          <Sparkles size={16} className="text-[#133E30]" />
          <span>{xp} XP</span>
        </div>
      </div>
    </div>
  );
}
