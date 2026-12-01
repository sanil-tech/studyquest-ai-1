import React from 'react';
import { Calendar, Clock } from 'lucide-react';

export default function WeeklyReportCard({ summaryText, timeString, totalMissions }) {
  return (
    <div className="bg-white rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)] border border-[#DEE3D8] p-5 mt-4">
      <h3 className="font-heading text-[#10261F] font-bold flex items-center gap-2 mb-3">
        <Calendar className="text-[#133E30]" size={18} />
        Laporan Mingguan
      </h3>
      
      <p className="text-[#3C544B] text-sm mb-4 leading-relaxed">
        {summaryText}
      </p>

      <div className="flex items-center gap-3 text-xs font-semibold text-[#586D65] tabular-metric">
        <span className="inline-flex items-center gap-1.5 text-[#133E30]">
          <TargetIcon size={14} className="text-[#133E30]" />
          {totalMissions} Misi
        </span>
        <span aria-hidden="true">·</span>
        <span className="inline-flex items-center gap-1.5">
          <Clock size={14} className="text-[#586D65]" />
          {timeString}
        </span>
      </div>
    </div>
  );
}

function TargetIcon({ size, className }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="10"/>
      <circle cx="12" cy="12" r="6"/>
      <circle cx="12" cy="12" r="2"/>
    </svg>
  );
}
