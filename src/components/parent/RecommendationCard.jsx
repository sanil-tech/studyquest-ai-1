import React from 'react';
import { Lightbulb, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function RecommendationCard({ recommendations }) {
  const navigate = useNavigate();

  if (!recommendations || recommendations.length === 0) return null;

  return (
    <div className="bg-[#133E30] border border-[#1E5845] rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.06)] p-5 mt-4 text-white">
      <h3 className="font-heading font-bold flex items-center gap-2 mb-4 text-white">
        <Lightbulb className="text-amber-300" size={18} />
        Cadangan AI Minggu Ini
      </h3>
      
      <ul className="space-y-3">
        {recommendations.map((rec, idx) => (
          <li key={idx} className="bg-white/10 border border-white/10 rounded-xl p-4 flex flex-col gap-3">
            <p className="text-sm text-[#D6E5DD] leading-relaxed">
              {rec.message}
            </p>
            <button 
              type="button"
              onClick={() => navigate('/home')}
              className="bg-amber-500 hover:bg-amber-400 text-[#10261F] px-4 py-2 rounded-xl text-xs font-semibold self-start flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              {rec.action}
              <ArrowRight size={14} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
