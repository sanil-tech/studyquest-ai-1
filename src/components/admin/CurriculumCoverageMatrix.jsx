import React, { useState, useEffect } from 'react';
import { getCurriculumCoverage } from '../../services/lessonAuditService';
import { Layers, Check, X } from 'lucide-react';

const CurriculumCoverageMatrix = () => {
  const [coverage, setCoverage] = useState([]);

  useEffect(() => {
    getCurriculumCoverage().then(setCoverage);
  }, []);

  return (
    <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <h3 className="text-lg font-heading font-bold text-[#10261F] flex items-center gap-2 mb-6">
        <Layers className="w-5 h-5 text-[#133E30]" /> Curriculum Coverage
      </h3>

      <div className="space-y-5">
        {coverage.map((topic, idx) => (
          <div key={idx} className="bg-[#F7F8F4] rounded-xl p-4 border border-[#DEE3D8]">
            <h4 className="text-sm font-heading font-bold text-[#10261F] mb-3">{topic.topicName}</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {topic.sps.map((sp) => (
                <div key={sp.code} className={`flex items-start gap-3 p-3 rounded-xl border ${
                  sp.status === 'Covered' ? 'bg-[#EDF4F0] border-[#D4E2DA]' : 'bg-rose-50 border-rose-200'
                }`}>
                  <div className="mt-0.5 shrink-0">
                    {sp.status === 'Covered' ? (
                      <Check className="w-4 h-4 text-[#133E30]" />
                    ) : (
                      <X className="w-4 h-4 text-rose-700" />
                    )}
                  </div>
                  <div>
                    <div className={`text-xs font-semibold tabular-metric ${sp.status === 'Covered' ? 'text-[#133E30]' : 'text-rose-800'}`}>
                      {sp.code}
                    </div>
                    <div className="text-xs text-[#586D65] mt-1 line-clamp-2">{sp.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CurriculumCoverageMatrix;
