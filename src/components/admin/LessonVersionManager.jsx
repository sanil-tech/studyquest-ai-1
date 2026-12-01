import React, { useState, useEffect } from 'react';
import { getLessonVersions, updateLessonStatus } from '../../services/pilotReadinessService';
import { GitCommit, Check, Clock, Archive } from 'lucide-react';

const LessonVersionManager = () => {
  const [versions, setVersions] = useState([]);

  useEffect(() => {
    getLessonVersions().then(setVersions);
  }, []);

  const handleStatusChange = async (id, status) => {
    await updateLessonStatus(id, status);
    getLessonVersions().then(setVersions); // Refresh
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'APPROVED': return "text-[#133E30]";
      case 'TESTING': return "text-amber-800";
      case 'DRAFT': return "text-[#586D65]";
      case 'ARCHIVED': return "text-rose-700";
      default: return "text-[#586D65]";
    }
  };

  return (
    <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <h3 className="text-lg font-heading font-bold text-[#10261F] flex items-center gap-2 mb-6">
        <GitCommit className="w-5 h-5 text-[#133E30]" /> Lesson Version Control
      </h3>

      <div className="space-y-4">
        {versions.map(v => (
          <div key={v.id} className="bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl p-4">
            <div className="flex justify-between items-start gap-3 mb-2">
              <div className="flex items-center gap-2 text-sm">
                <span className="font-bold text-[#10261F] tabular-metric">{v.id}</span>
                <span aria-hidden="true" className="text-[#8C9E96]">·</span>
                <span className="text-xs font-mono text-[#586D65] tabular-metric">{v.version}</span>
              </div>
              <span className={`text-xs font-semibold ${getStatusStyle(v.status)}`}>
                {v.status}
              </span>
            </div>
            
            <p className="text-xs text-[#3C544B] mb-4">{v.changes}</p>
            
            <div className="flex justify-between items-center pt-3 border-t border-[#DEE3D8]">
              <div className="text-xs text-[#586D65] tabular-metric">
                {v.generated_date} {v.approved_by && `· App by: ${v.approved_by}`}
              </div>
              <div className="flex gap-1.5">
                {v.status !== 'APPROVED' && (
                  <button 
                    onClick={() => handleStatusChange(v.id, 'APPROVED')}
                    className="p-1.5 hover:bg-[#EDF4F0] text-[#133E30] rounded-lg transition-colors" title="Approve"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                )}
                {v.status === 'DRAFT' && (
                  <button 
                    onClick={() => handleStatusChange(v.id, 'TESTING')}
                    className="p-1.5 hover:bg-amber-50 text-amber-800 rounded-lg transition-colors" title="Send to Testing"
                  >
                    <Clock className="w-4 h-4" />
                  </button>
                )}
                {v.status !== 'ARCHIVED' && (
                  <button 
                    onClick={() => handleStatusChange(v.id, 'ARCHIVED')}
                    className="p-1.5 hover:bg-rose-50 text-rose-700 rounded-lg transition-colors" title="Archive"
                  >
                    <Archive className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LessonVersionManager;
