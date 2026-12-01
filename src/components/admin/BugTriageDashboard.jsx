import React from 'react';
import { Bug, AlertTriangle, AlertCircle, Info } from 'lucide-react';

const BugTriageDashboard = ({ bugs }) => {
  if (!bugs) return null;

  const getPriorityIcon = (priority) => {
    switch(priority) {
      case 'P0': return <AlertTriangle className="w-4 h-4 text-rose-700" />;
      case 'P1': return <AlertCircle className="w-4 h-4 text-amber-700" />;
      case 'P2': return <Info className="w-4 h-4 text-[#133E30]" />;
      default: return <Bug className="w-4 h-4 text-[#637870]" />;
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'OPEN': return 'text-rose-700';
      case 'IN_PROGRESS': return 'text-amber-800';
      case 'BACKLOG': return 'text-[#586D65]';
      default: return 'text-[#586D65]';
    }
  };

  return (
    <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 h-full flex flex-col shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <div className="mb-6 flex justify-between items-start gap-3">
        <div>
          <h3 className="text-lg font-heading font-bold text-[#10261F] flex items-center gap-2">
            <Bug className="w-5 h-5 text-rose-700" /> Triage Backlog
          </h3>
          <p className="text-sm text-[#586D65] mt-1">Incoming telemetry and user reports.</p>
        </div>
        <div className="text-rose-700 text-xs font-semibold tabular-metric whitespace-nowrap">
          {bugs.filter(b => b.priority === 'P0').length} Critical
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pr-2">
        {bugs.map(bug => (
          <div key={bug.id} className="bg-[#F7F8F4] border border-[#DEE3D8] p-4 rounded-xl flex gap-3.5">
            <div className="shrink-0 mt-0.5">
              {getPriorityIcon(bug.priority)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start gap-2 mb-1">
                <span className="text-xs text-[#637870] font-mono tabular-metric">{bug.id} · {bug.reporter}</span>
                <span className={`text-xs font-semibold whitespace-nowrap ${getStatusColor(bug.status)}`}>
                  {bug.status.replace('_', ' ')}
                </span>
              </div>
              <p className="text-sm text-[#3C544B] line-clamp-2">{bug.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BugTriageDashboard;
