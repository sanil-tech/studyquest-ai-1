import React, { useState } from 'react';
import { pilotReadinessRules as rules } from '../../data/domainRules.js';
import { Eye, CheckSquare, Square, ThumbsUp } from 'lucide-react';

const LessonPreviewTester = () => {
  const [activeChecks, setActiveChecks] = useState({});

  const toggleCheck = (item) => {
    setActiveChecks(prev => ({ ...prev, [item]: !prev[item] }));
  };

  const allPassed = rules.qa_checklist.every(item => activeChecks[item]);

  return (
    <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <h3 className="text-lg font-heading font-bold text-[#10261F] flex items-center gap-2 mb-2">
        <Eye className="w-5 h-5 text-[#133E30]" /> Human QA Tester
      </h3>
      <p className="text-xs text-[#586D65] mb-6">Verify human-readable quality and flow before version approval.</p>

      <div className="space-y-3">
        {rules.qa_checklist.map((item, idx) => (
          <button
            key={idx}
            onClick={() => toggleCheck(item)}
            className="w-full flex items-center gap-3 p-3 bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl hover:border-[#C2CBC0] transition-colors text-left group"
          >
            {activeChecks[item] ? (
              <CheckSquare className="w-5 h-5 text-[#133E30] shrink-0" />
            ) : (
              <Square className="w-5 h-5 text-[#8C9E96] group-hover:text-[#586D65] shrink-0 transition-colors" />
            )}
            <span className={`text-sm font-medium transition-colors ${activeChecks[item] ? 'text-[#586D65] line-through' : 'text-[#10261F]'}`}>
              {item}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-6 pt-6 border-t border-[#DEE3D8]">
        <button
          disabled={!allPassed}
          className={`w-full py-3 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
            allPassed 
              ? 'bg-[#133E30] hover:bg-[#1A5240] text-white' 
              : 'bg-[#EAEFE7] text-[#637870] cursor-not-allowed'
          }`}
        >
          <ThumbsUp className="w-4 h-4" />
          {allPassed ? "Sign Off QA" : "Complete Manual QA"}
        </button>
      </div>
    </div>
  );
};

export default LessonPreviewTester;
