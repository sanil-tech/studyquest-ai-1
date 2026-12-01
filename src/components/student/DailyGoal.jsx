import React from 'react';
import { Target, CheckCircle2 } from 'lucide-react';
import { getDailyGoalStatus } from '../../services/retentionService';

const DailyGoal = ({ questsCompletedToday }) => {
  const goalStatus = getDailyGoalStatus(questsCompletedToday);

  return (
    <div className={`p-4 rounded-2xl border transition-colors ${
      goalStatus.isCompleted
        ? 'bg-[#EDF4F0] border-[#D4E2DA]'
        : 'bg-white border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)]'
    }`}>
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-xl ${
          goalStatus.isCompleted ? 'bg-[#133E30] text-white' : 'bg-[#F7F8F4] text-[#586D65] border border-[#DEE3D8]'
        }`}>
          {goalStatus.isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <Target className="w-5 h-5" />}
        </div>
        <div className="flex-1">
          <div className="text-[11px] font-semibold text-[#586D65]">Sasaran Harian</div>
          <div className={`font-bold text-sm ${goalStatus.isCompleted ? 'text-[#133E30]' : 'text-[#10261F]'}`}>
            {goalStatus.title}
          </div>
        </div>
        <div className="text-right">
          <div className="text-sm font-bold text-[#10261F] tabular-metric">
            {goalStatus.current} / {goalStatus.target}
          </div>
        </div>
      </div>

      <div className="mt-3 h-2 bg-[#EAEFE7] rounded-full overflow-hidden">
        <div
          className="h-full transition-all duration-500 bg-[#133E30]"
          style={{ width: `${(goalStatus.current / goalStatus.target) * 100}%` }}
        />
      </div>
    </div>
  );
};

export default DailyGoal;
