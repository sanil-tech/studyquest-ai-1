import React from 'react';
import { Activity, AlertCircle, CheckCircle2, AlertTriangle } from 'lucide-react';
import { pilotOperationsRules as rules } from '../../data/domainRules.js';

const StudentHealthCard = ({ student }) => {
  const config = rules.health_status[student.healthStatus];

  const getIcon = () => {
    switch (student.healthStatus) {
      case 'healthy': return <CheckCircle2 className="w-5 h-5 text-[#133E30]" />;
      case 'needs_attention': return <AlertTriangle className="w-5 h-5 text-amber-700" />;
      case 'critical': return <AlertCircle className="w-5 h-5 text-rose-700" />;
      default: return <Activity className="w-5 h-5 text-[#586D65]" />;
    }
  };

  const colorClasses = {
    emerald: "bg-[#EDF4F0] border-[#D4E2DA] text-[#133E30]",
    amber: "bg-amber-50 border-amber-200 text-amber-800",
    rose: "bg-rose-50 border-rose-200 text-rose-800"
  };

  return (
    <div className={`border rounded-2xl p-4 flex flex-col justify-between ${colorClasses[config.color] || "bg-[#F7F8F4] border-[#DEE3D8] text-[#10261F]"}`}>
      <div className="flex justify-between items-start gap-2 mb-4">
        <div>
          <h4 className="font-bold text-[#10261F] text-sm">{student.name}</h4>
          <p className="text-xs text-[#586D65] mt-0.5">{student.level}</p>
        </div>
        <div className="bg-white p-1.5 rounded-lg border border-inherit shrink-0">
          {getIcon()}
        </div>
      </div>

      <div>
        <div className="text-xs font-semibold mb-1.5 flex items-center gap-1.5">
          <span>Status:</span>
          <span className="text-[#10261F]">{config.label}</span>
        </div>
        
        {student.flags.length > 0 && (
          <p className="mt-2 text-xs font-mono text-[#3C544B]">
            {student.flags.join(' · ')}
          </p>
        )}
      </div>
    </div>
  );
};

export default StudentHealthCard;
