import React from 'react';
import { AlertCircle, PlayCircle } from 'lucide-react';

const LearningLoopReport = ({ logs }) => {
  if (!logs || logs.length === 0) {
    return (
      <div className="bg-white border border-[#DEE3D8] rounded-2xl p-8 flex flex-col items-center justify-center h-full text-center shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
        <PlayCircle className="w-12 h-12 text-[#8C9E96] mb-4" />
        <p className="text-[#586D65] font-medium max-w-xs">Select a virtual learner and run the drill to view the end-to-end journey.</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 h-full flex flex-col shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <h3 className="text-lg font-heading font-bold text-[#10261F] mb-6">Simulation Timeline</h3>
      
      <div className="flex-1 overflow-y-auto space-y-4 pr-2 relative">
        <div className="absolute top-4 bottom-4 left-4 w-px bg-[#DEE3D8]" />
        
        {logs.map((log) => (
          <div key={log.id} className="relative pl-10">
            <div className={`absolute left-[11px] top-1 w-2.5 h-2.5 rounded-full border-2 border-white ${
              log.status === 'PASS' ? 'bg-[#133E30]' : 'bg-rose-600'
            }`} />
            
            <div className={`border p-4 rounded-xl transition-colors ${
              log.status === 'PASS' ? 'bg-[#F7F8F4] border-[#DEE3D8] hover:border-[#C2CBC0]' : 'border-rose-200 bg-rose-50'
            }`}>
              <div className="flex justify-between items-center gap-2 mb-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <span className={log.status === 'PASS' ? 'text-[#133E30]' : 'text-rose-800'}>
                    {log.stage.replace('_', ' ')}
                  </span>
                  <span aria-hidden="true" className="text-[#8C9E96]">·</span>
                  <span className={log.status === 'PASS' ? 'text-[#133E30]' : 'text-rose-700'}>
                    {log.status}
                  </span>
                </div>
                <span className="text-xs text-[#586D65] font-mono tabular-metric">{log.time}</span>
              </div>
              <p className={`text-sm ${log.status === 'PASS' ? 'text-[#3C544B]' : 'text-rose-900'}`}>
                {log.detail}
              </p>
              
              {log.status === 'FAIL' && (
                <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-rose-800 bg-white border border-rose-200 px-3 py-2 rounded-lg">
                  <AlertCircle className="w-4 h-4 shrink-0" /> Pipeline Handoff Failed
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LearningLoopReport;
