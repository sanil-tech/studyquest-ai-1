import React from 'react';

export default function MasteryProgress({ subjectName, progressPercentage }) {
  // Clamp progress between 0 and 100 for safety
  const safeProgress = Math.min(Math.max(progressPercentage || 0, 0), 100);

  return (
    <div className="bg-white rounded-2xl p-5 shadow-[0_1px_2px_rgba(16,38,31,0.04)] border border-[#DEE3D8] flex flex-col gap-3">
      <div className="flex justify-between items-center">
        <h3 className="font-heading font-bold text-[#10261F] text-base">{subjectName || "Matematik"}</h3>
        <span className="font-semibold text-[#133E30] text-xs tabular-metric">
          {safeProgress}% Dikuasai
        </span>
      </div>

      <div className="h-3 w-full bg-[#EAEFE7] rounded-full overflow-hidden">
        <div
          className="h-full bg-[#133E30] rounded-full transition-all duration-1000 ease-out"
          style={{ width: `${safeProgress}%` }}
        />
      </div>

      <p className="text-xs text-[#586D65] font-medium">
        {safeProgress === 100
          ? "Hebat! Anda menguasai semua topik."
          : safeProgress > 50
            ? "Teruskan usaha! Anda hampir di puncak."
            : "Satu langkah pada satu masa."}
      </p>
    </div>
  );
}
