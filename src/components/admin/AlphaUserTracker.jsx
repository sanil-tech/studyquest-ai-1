import React from 'react';
import { Users, Activity, HelpCircle, BrainCircuit } from 'lucide-react';

const AlphaUserTracker = ({ users }) => {
  if (!users) return null;

  const getStatusColor = (status) => {
    switch(status) {
      case 'ACTIVE': return 'text-[#133E30]';
      case 'STRUGGLING': return 'text-amber-800';
      case 'AT_RISK': return 'text-rose-700';
      default: return 'text-[#586D65]';
    }
  };

  return (
    <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 h-full flex flex-col shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <div className="mb-6">
        <h3 className="text-lg font-heading font-bold text-[#10261F] flex items-center gap-2">
          <Users className="w-5 h-5 text-[#133E30]" /> Alpha Cohort Telemetry
        </h3>
        <p className="text-sm text-[#586D65] mt-1">Live tracking of the 5 closed-alpha families.</p>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pr-2">
        {users.map(user => (
          <div key={user.id} className="bg-[#F7F8F4] border border-[#DEE3D8] p-4 rounded-xl">
            <div className="flex justify-between items-start gap-2 mb-3">
              <div>
                <h4 className="font-semibold text-[#10261F] text-sm">{user.child}</h4>
                <p className="text-xs text-[#586D65]">{user.family}</p>
              </div>
              <span className={`text-xs font-semibold whitespace-nowrap ${getStatusColor(user.status)}`}>
                {user.status.replace('_', ' ')}
              </span>
            </div>
            
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-white border border-[#DEE3D8] rounded-lg p-2 text-center">
                <Activity className="w-3.5 h-3.5 text-[#133E30] mx-auto mb-1" />
                <div className="text-lg font-heading font-bold text-[#10261F] leading-none tabular-metric">{user.logins}</div>
                <div className="text-xs text-[#637870] mt-1">Logins</div>
              </div>
              <div className="bg-white border border-[#DEE3D8] rounded-lg p-2 text-center">
                <BrainCircuit className="w-3.5 h-3.5 text-[#133E30] mx-auto mb-1" />
                <div className="text-lg font-heading font-bold text-[#10261F] leading-none tabular-metric">{user.lessonsCompleted}</div>
                <div className="text-xs text-[#637870] mt-1">Lessons</div>
              </div>
              <div className="bg-white border border-[#DEE3D8] rounded-lg p-2 text-center">
                <HelpCircle className="w-3.5 h-3.5 text-amber-700 mx-auto mb-1" />
                <div className="text-lg font-heading font-bold text-[#10261F] leading-none tabular-metric">{user.tutorInvocations}</div>
                <div className="text-xs text-[#637870] mt-1">AI Hints</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AlphaUserTracker;
