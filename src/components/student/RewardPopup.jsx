import React, { useEffect, useState } from 'react';
import { Star, ChevronUp } from 'lucide-react';

const RewardPopup = ({ rewards, onClose }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (rewards) {
      setVisible(true);
      const timer = setTimeout(() => {
        setVisible(false);
        setTimeout(onClose, 300); // Wait for fade out
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [rewards, onClose]);

  if (!rewards && !visible) return null;

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#10261F]/50 backdrop-blur-sm transition-opacity duration-300 ${visible ? 'opacity-100' : 'opacity-0'}`}>
      <div className={`bg-white border border-[#DEE3D8] rounded-2xl p-8 max-w-sm w-full text-center shadow-xl transform transition-transform duration-500 ${visible ? 'scale-100 translate-y-0' : 'scale-90 translate-y-10'}`}>

        <div className="w-16 h-16 bg-amber-500 rounded-2xl mx-auto flex items-center justify-center mb-5 shadow-sm">
          <Star className="w-8 h-8 text-white fill-white" />
        </div>

        <h2 className="font-heading text-2xl font-extrabold text-[#10261F] mb-1">Hebat!</h2>
        <p className="text-[#586D65] text-sm font-medium mb-6">Misi berjaya diselesaikan.</p>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-[#EDF4F0] rounded-xl p-4 border border-[#D4E2DA] flex flex-col items-center justify-center gap-1">
            <span className="text-xs font-semibold text-[#586D65]">XP Diperoleh</span>
            <span className="text-2xl font-bold text-[#133E30] flex items-center gap-1 tabular-metric">
              +{rewards?.xp || 0} <ChevronUp className="w-4 h-4" />
            </span>
          </div>

          <div className="bg-amber-50 rounded-xl p-4 border border-amber-200 flex flex-col items-center justify-center gap-1">
            <span className="text-xs font-semibold text-amber-800">Bintang</span>
            <span className="text-2xl font-bold text-amber-700 flex items-center gap-1 tabular-metric">
              +{rewards?.stars || 0} <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
            </span>
          </div>
        </div>

      </div>
    </div>
  );
};

export default RewardPopup;
