import React, { useState, useEffect } from 'react';
import { analyzeCurriculumGaps } from '../../services/contentFactoryService';
import { Target, Layers, FileX, Clock } from 'lucide-react';

const CurriculumGapReport = ({ onUpdate }) => {
  const [metrics, setMetrics] = useState(null);

  const fetchMetrics = async () => {
    const data = await analyzeCurriculumGaps();
    setMetrics(data);
  };

  useEffect(() => {
    fetchMetrics();
    
    // Auto-refresh hook to allow parent to trigger updates
    if (onUpdate) {
      onUpdate(fetchMetrics);
    }
  }, [onUpdate]);

  if (!metrics) return null;

  return (
    <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <div className="flex justify-between items-center mb-6 gap-4">
        <h3 className="text-lg font-heading font-bold text-[#10261F] flex items-center gap-2">
          <Target className="w-5 h-5 text-[#133E30]" /> Curriculum Gap Analysis
        </h3>
        <div className="text-xl font-heading font-bold text-[#133E30] tabular-metric">
          {metrics.completionPercentage}% <span className="text-xs text-[#586D65] font-semibold">Complete</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-3 bg-[#EAEFE7] rounded-full overflow-hidden mb-6 flex">
        <div 
          className="h-full bg-[#133E30]" 
          style={{ width: `${(metrics.coveredSps / metrics.totalSps) * 100}%` }}
        />
        <div 
          className="h-full bg-amber-500" 
          style={{ width: `${(metrics.pendingApprovalSps / metrics.totalSps) * 100}%` }}
        />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-[#F7F8F4] border border-[#DEE3D8] p-4 rounded-xl">
          <Layers className="w-4 h-4 text-[#586D65] mb-2" />
          <div className="text-2xl font-heading font-bold text-[#10261F] tabular-metric">{metrics.totalSps}</div>
          <div className="text-xs text-[#586D65] font-semibold mt-1">Total Taxonomy SPs</div>
        </div>
        <div className="bg-[#EDF4F0] border border-[#D4E2DA] p-4 rounded-xl">
          <Layers className="w-4 h-4 text-[#133E30] mb-2" />
          <div className="text-2xl font-heading font-bold text-[#133E30] tabular-metric">{metrics.coveredSps}</div>
          <div className="text-xs text-[#3C544B] font-semibold mt-1">Covered in Library</div>
        </div>
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl">
          <Clock className="w-4 h-4 text-amber-700 mb-2" />
          <div className="text-2xl font-heading font-bold text-amber-900 tabular-metric">{metrics.pendingApprovalSps}</div>
          <div className="text-xs text-amber-800 font-semibold mt-1">Pending QA Approval</div>
        </div>
        <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl">
          <FileX className="w-4 h-4 text-rose-700 mb-2" />
          <div className="text-2xl font-heading font-bold text-rose-800 tabular-metric">{metrics.missingSps}</div>
          <div className="text-xs text-rose-700 font-semibold mt-1">Missing Gaps</div>
        </div>
      </div>
    </div>
  );
};

export default CurriculumGapReport;
