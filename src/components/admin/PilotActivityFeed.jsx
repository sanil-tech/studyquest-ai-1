import React, { useState, useEffect } from 'react';
import { getPilotActivityFeed } from '../../services/pilotOperationsService';
import { Activity, BookOpen, AlertTriangle, MessageSquare, Shield } from 'lucide-react';

const PilotActivityFeed = () => {
  const [feed, setFeed] = useState([]);

  useEffect(() => {
    getPilotActivityFeed().then(setFeed);
  }, []);

  const getTypeStyle = (type) => {
    switch (type) {
      case 'learning': return { icon: <BookOpen className="w-4 h-4" />, color: "text-[#133E30] bg-[#EDF4F0] border-[#D4E2DA]" };
      case 'struggle': return { icon: <AlertTriangle className="w-4 h-4" />, color: "text-amber-800 bg-amber-50 border-amber-200" };
      case 'feedback': return { icon: <MessageSquare className="w-4 h-4" />, color: "text-[#133E30] bg-[#F7F8F4] border-[#DEE3D8]" };
      case 'admin': return { icon: <Shield className="w-4 h-4" />, color: "text-[#133E30] bg-[#EDF4F0] border-[#D4E2DA]" };
      default: return { icon: <Activity className="w-4 h-4" />, color: "text-[#586D65] bg-[#F7F8F4] border-[#DEE3D8]" };
    }
  };

  return (
    <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <h3 className="text-lg font-heading font-bold text-[#10261F] flex items-center gap-2 mb-6">
        <Activity className="w-5 h-5 text-[#133E30]" /> Activity Feed
      </h3>

      <div className="space-y-4">
        {feed.map((event) => {
          const style = getTypeStyle(event.type);
          return (
            <div key={event.id} className="flex gap-4">
              <div className="relative">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border ${style.color}`}>
                  {style.icon}
                </div>
                <div className="absolute top-8 bottom-[-16px] left-1/2 w-px bg-[#DEE3D8] -translate-x-1/2 last:hidden"></div>
              </div>
              <div className="pt-1 pb-2">
                <p className="text-sm text-[#10261F] font-medium">{event.text}</p>
                <p className="text-xs text-[#586D65] mt-1 tabular-metric">{event.time}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PilotActivityFeed;
