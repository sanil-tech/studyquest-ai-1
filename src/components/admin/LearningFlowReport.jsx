import React from 'react';
import { CheckCircle2, AlertCircle, BrainCircuit } from 'lucide-react';

const LearningFlowReport = ({ result }) => {
  if (!result) return null;

  return (
    <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <div className="flex justify-between items-center mb-6 pb-5 border-b border-[#DEE3D8] gap-4">
        <div>
          <h3 className="text-lg font-heading font-bold text-[#10261F] flex items-center gap-2">
            <BrainCircuit className="w-5 h-5 text-[#133E30]" /> Simulation Results
          </h3>
          <p className="text-sm text-[#586D65] mt-1">Profile: <strong className="text-[#10261F]">{result.profileName}</strong> · SP: <strong className="text-[#10261F] tabular-metric">{result.targetSp}</strong></p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-heading font-bold text-[#133E30] tabular-metric">{result.finalScore}%</div>
          <div className="text-xs font-semibold text-[#586D65]">Final Assessment</div>
        </div>
      </div>

      <div className="relative">
        {/* Connector Line */}
        <div className="absolute left-[15px] top-4 bottom-4 w-0.5 bg-[#DEE3D8]" />

        <div className="space-y-5">
          {result.steps.map((step) => (
            <div key={step.id} className="relative flex gap-4 pl-10 group">
              {/* Node */}
              <div className="absolute left-0 top-1 w-8 h-8 rounded-full bg-white border-2 border-[#DEE3D8] flex items-center justify-center z-10 transition-colors group-hover:border-[#133E30]">
                {step.status === 'PASS' ? (
                  <CheckCircle2 className="w-4 h-4 text-[#133E30]" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-700" />
                )}
              </div>
              
              <div className="bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl p-4 flex-1 transition-colors group-hover:border-[#C2CCC0]">
                <div className="flex justify-between items-start gap-2 mb-1.5">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-[#133E30]">
                      {step.module}
                    </span>
                    <span className="text-[#637870]" aria-hidden="true">·</span>
                    <span className="text-sm font-semibold text-[#10261F]">{step.action}</span>
                  </div>
                  <span className="text-xs font-mono text-[#637870] tabular-metric">{new Date(step.timestamp).toLocaleTimeString()}</span>
                </div>
                <div className="text-sm font-medium text-[#133E30] mb-1">{step.result}</div>
                <p className="text-xs text-[#586D65] leading-relaxed">{step.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <div className="mt-6 pt-5 border-t border-[#DEE3D8] flex justify-between items-center">
        <span className="text-sm font-semibold text-[#586D65]">Final Mastery State:</span>
        <span className={`text-xs font-semibold ${
          result.finalState === 'MASTERED' ? 'text-[#133E30]' :
          result.finalState === 'REVIEW_REQUIRED' ? 'text-rose-700' :
          'text-amber-800'
        }`}>
          {result.finalState}
        </span>
      </div>
    </div>
  );
};

export default LearningFlowReport;
