import React from 'react';
import { passAcceptanceTest } from '../../services/alphaOperationsService';
import { ShieldCheck, CheckCircle2, Circle } from 'lucide-react';

const FounderAcceptanceRunner = ({ tests, onUpdate }) => {
  if (!tests) return null;

  const handlePass = async (id) => {
    const updated = await passAcceptanceTest(id);
    onUpdate(updated);
  };

  const isReady = tests.every(t => t.passed);

  return (
    <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 h-full flex flex-col shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <div className="mb-6">
        <h3 className="text-lg font-heading font-bold text-[#10261F] flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#133E30]" /> Founder Acceptance
        </h3>
        <p className="text-sm text-[#586D65] mt-1">Manual E2E verification required before Alpha Launch.</p>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pr-2">
        {tests.map(test => (
          <div key={test.id} className={`p-4 rounded-xl border transition-colors ${
            test.passed ? 'bg-[#EDF4F0] border-[#D4E2DA]' : 'bg-[#F7F8F4] border-[#DEE3D8]'
          }`}>
            <div className="flex justify-between items-start gap-4">
              <div>
                <h4 className={`font-semibold mb-1 text-sm ${test.passed ? 'text-[#133E30]' : 'text-[#10261F]'}`}>{test.name}</h4>
                <p className="text-xs text-[#586D65]">{test.description}</p>
              </div>
              <button
                onClick={() => handlePass(test.id)}
                disabled={test.passed}
                className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                  test.passed 
                    ? 'bg-white text-[#133E30] border border-[#D4E2DA] cursor-default'
                    : 'bg-[#133E30] hover:bg-[#1A5240] text-white'
                }`}
              >
                {test.passed ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
                {test.passed ? 'Verified' : 'Sign Off'}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-5 border-t border-[#DEE3D8] shrink-0">
        {isReady ? (
          <div className="bg-[#EDF4F0] border border-[#D4E2DA] text-[#133E30] p-4 rounded-xl text-center font-semibold flex items-center justify-center gap-2 text-sm">
            <CheckCircle2 className="w-5 h-5" /> Cleared for Alpha Launch
          </div>
        ) : (
          <div className="bg-[#F7F8F4] border border-[#DEE3D8] text-[#586D65] p-4 rounded-xl text-center font-semibold text-sm">
            Complete all tests to unlock Alpha
          </div>
        )}
      </div>
    </div>
  );
};

export default FounderAcceptanceRunner;
