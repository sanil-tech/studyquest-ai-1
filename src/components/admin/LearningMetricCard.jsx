import React from 'react';

const LearningMetricCard = ({ title, value, icon: Icon, trend, trendLabel, colorClass = "text-[#133E30]" }) => {
  return (
    <div className="bg-white border border-[#DEE3D8] rounded-2xl p-5 shadow-[0_1px_2px_rgba(16,38,31,0.04)] flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[#586D65] font-semibold text-xs">{title}</h3>
        {Icon && <Icon className={`w-5 h-5 ${colorClass}`} />}
      </div>
      <div>
        <div className="text-3xl font-heading font-bold text-[#10261F] tabular-metric">{value}</div>
        {trend && (
          <div className="mt-2 flex items-center gap-2">
            <span className={`text-xs font-semibold tabular-metric ${trend.startsWith('+') ? 'text-[#133E30]' : 'text-rose-700'}`}>
              {trend}
            </span>
            <span className="text-xs text-[#586D65]">{trendLabel}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default LearningMetricCard;
