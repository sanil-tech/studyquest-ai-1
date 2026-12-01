import React, { useState } from 'react';
import { systemHealthRules as rules } from '../../data/domainRules.js';
import { CheckSquare, Square, Rocket } from 'lucide-react';

const PilotReadinessChecklist = () => {
  const [checkedItems, setCheckedItems] = useState({});

  const toggleCheck = (id) => {
    setCheckedItems(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const allChecked = rules.readiness_checklist.every(item => checkedItems[item.id]);

  return (
    <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <h3 className="text-lg font-heading font-bold text-[#10261F] flex items-center gap-2 mb-2">
        <CheckSquare className="w-5 h-5 text-[#133E30]" /> Pilot Readiness
      </h3>
      <p className="text-xs text-[#586D65] mb-6">Manual QA verification required before greenlighting launch.</p>

      <div className="space-y-3">
        {rules.readiness_checklist.map((item) => (
          <button
            key={item.id}
            onClick={() => toggleCheck(item.id)}
            className="w-full flex items-center gap-3 p-3 rounded-xl bg-[#F7F8F4] border border-[#DEE3D8] hover:border-[#C2CBC0] transition-colors text-left group"
          >
            {checkedItems[item.id] ? (
              <CheckSquare className="w-5 h-5 text-[#133E30] shrink-0" />
            ) : (
              <Square className="w-5 h-5 text-[#8C9E96] group-hover:text-[#586D65] shrink-0 transition-colors" />
            )}
            <span className={`text-sm font-medium transition-colors ${checkedItems[item.id] ? 'text-[#586D65] line-through' : 'text-[#10261F]'}`}>
              {item.label}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-8 pt-6 border-t border-[#DEE3D8]">
        <button
          disabled={!allChecked}
          className={`w-full py-3.5 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
            allChecked 
              ? 'bg-[#133E30] hover:bg-[#1A5240] text-white' 
              : 'bg-[#EAEFE7] text-[#637870] cursor-not-allowed'
          }`}
        >
          <Rocket className="w-5 h-5" />
          {allChecked ? "Greenlight Pilot Launch" : "Complete Checklist to Launch"}
        </button>
      </div>
    </div>
  );
};

export default PilotReadinessChecklist;
