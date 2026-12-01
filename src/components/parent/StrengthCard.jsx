import React from 'react';
import { Star } from 'lucide-react';

export default function StrengthCard({ strengths }) {
  if (!strengths || strengths.length === 0) return null;

  return (
    <div className="bg-[#EDF4F0] rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)] border border-[#D4E2DA] p-5">
      <h3 className="font-heading text-[#10261F] font-bold flex items-center gap-2 mb-3">
        <Star className="text-[#133E30] fill-[#133E30]" size={18} />
        Kekuatan Utama
      </h3>
      <ul className="space-y-2">
        {strengths.map((strength, idx) => (
          <li key={idx} className="flex items-start gap-2 text-sm text-[#3C544B] font-medium leading-relaxed">
            <span className="text-[#133E30] font-bold mt-0.5">•</span>
            {strength}
          </li>
        ))}
      </ul>
    </div>
  );
}
