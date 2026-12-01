import React from 'react';
import { generateMotivationMessage } from '../../services/retentionService';
import { MessageCircle } from 'lucide-react';

const MotivationMessage = ({ state = 'success' }) => {
  const message = generateMotivationMessage(state);

  return (
    <div className="flex items-start gap-4 font-body">
      <div className="w-11 h-11 rounded-xl bg-[#133E30] border border-[#1E5845] flex items-center justify-center shrink-0">
        <MessageCircle className="w-5 h-5 text-white" />
      </div>

      <div className="bg-white border border-[#DEE3D8] rounded-2xl rounded-tl-none p-4 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
        <p className="text-sm font-medium text-[#10261F] leading-relaxed">
          "{message}"
        </p>
      </div>
    </div>
  );
};

export default MotivationMessage;
