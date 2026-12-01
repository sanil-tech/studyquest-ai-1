import React from 'react';
import { Bot } from 'lucide-react';

const TutorMessage = ({ message, type = 'hint' }) => {
  const isError = type === 'misconception';
  const isEncouragement = type === 'encouragement';
  
  let bgClass = 'bg-white border-[#DEE3D8] text-[#10261F]';
  let iconColor = 'text-[#133E30] bg-[#EDF4F0] border-[#D4E2DA]';
  
  if (isError) {
    bgClass = 'bg-amber-50 border-amber-200 text-amber-900';
    iconColor = 'text-amber-700 bg-white border-amber-200';
  } else if (isEncouragement) {
    bgClass = 'bg-[#EDF4F0] border-[#D4E2DA] text-[#10261F]';
    iconColor = 'text-[#133E30] bg-white border-[#D4E2DA]';
  }

  return (
    <div className={`flex items-start gap-3 p-4 rounded-2xl border ${bgClass} animate-fade-in-up shadow-[0_1px_2px_rgba(16,38,31,0.04)]`}>
      <div className={`p-2 rounded-xl border shrink-0 ${iconColor}`}>
        <Bot size={22} />
      </div>
      <div className="flex-1">
        <p className="text-base sm:text-lg font-medium leading-relaxed">{message}</p>
      </div>
    </div>
  );
};

export default TutorMessage;
