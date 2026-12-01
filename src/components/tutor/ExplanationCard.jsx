import React from 'react';
import { Lightbulb } from 'lucide-react';

const ExplanationCard = ({ title, content, visual = null }) => {
  return (
    <div className="bg-white p-5 rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)] border border-[#DEE3D8] mt-4 text-[#10261F]">
      <div className="flex items-center gap-2.5 mb-3 text-[#133E30]">
        <div className="w-8 h-8 rounded-lg bg-[#EDF4F0] border border-[#D4E2DA] flex items-center justify-center shrink-0">
          <Lightbulb size={18} className="text-[#133E30]" />
        </div>
        <h3 className="font-heading text-lg font-bold text-[#10261F]">{title || 'Mari Belajar'}</h3>
      </div>
      
      {visual && (
        <div className="bg-[#EDF4F0] border border-[#D4E2DA] rounded-xl p-4 mb-4 flex justify-center text-4xl">
          {visual}
        </div>
      )}
      
      <p className="text-[#3C544B] text-base leading-relaxed">{content}</p>
    </div>
  );
};

export default ExplanationCard;
