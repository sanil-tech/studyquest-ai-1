import React, { useState, useEffect } from 'react';
import { runDataIntegrityCheck } from '../../services/healthCheckService';
import { Database, CheckCircle2, XCircle, AlertCircle, RefreshCw } from 'lucide-react';

const DataIntegrityCheck = () => {
  const [result, setResult] = useState(null);
  const [isChecking, setIsChecking] = useState(true);

  const runCheck = async () => {
    setIsChecking(true);
    const res = await runDataIntegrityCheck();
    setResult(res);
    setIsChecking(false);
  };

  useEffect(() => {
    runCheck();
  }, []);

  return (
    <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-heading font-bold text-[#10261F] flex items-center gap-2">
          <Database className="w-5 h-5 text-[#133E30]" /> Data Integrity
        </h3>
        <button 
          onClick={runCheck}
          disabled={isChecking}
          className="p-2 hover:bg-[#EFF4F0] rounded-xl transition-colors text-[#586D65] disabled:opacity-50"
          aria-label="Run integrity check"
        >
          <RefreshCw className={`w-4 h-4 ${isChecking ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {isChecking ? (
        <div className="flex flex-col items-center justify-center py-8">
          <RefreshCw className="w-7 h-7 text-[#133E30] animate-spin mb-3" />
          <p className="text-[#586D65] text-sm">Validating records...</p>
        </div>
      ) : result ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#F7F8F4] p-4 rounded-xl border border-[#DEE3D8] text-center">
              <div className="text-2xl font-heading font-bold text-[#10261F] tabular-metric">{result.totalScanned}</div>
              <div className="text-xs text-[#586D65] font-semibold mt-1">Records Scanned</div>
            </div>
            <div className={`p-4 rounded-xl border text-center ${result.issuesFound > 0 ? 'bg-rose-50 border-rose-200' : 'bg-[#EDF4F0] border-[#D4E2DA]'}`}>
              <div className={`text-2xl font-heading font-bold tabular-metric ${result.issuesFound > 0 ? 'text-rose-800' : 'text-[#133E30]'}`}>
                {result.issuesFound}
              </div>
              <div className={`text-xs font-semibold mt-1 ${result.issuesFound > 0 ? 'text-rose-700' : 'text-[#3C544B]'}`}>
                Issues Found
              </div>
            </div>
          </div>

          {result.issuesFound === 0 ? (
            <div className="bg-[#EDF4F0] border border-[#D4E2DA] rounded-xl p-4 flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#133E30] shrink-0" />
              <p className="text-sm text-[#10261F]">All data structures verified successfully. No missing fields or broken relationships detected.</p>
            </div>
          ) : (
            <div className="bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl p-4">
              <h4 className="text-sm font-heading font-bold text-rose-800 flex items-center gap-2 mb-3">
                <AlertCircle className="w-4 h-4 text-rose-700" /> Validation Errors
              </h4>
              <ul className="space-y-2 max-h-[200px] overflow-y-auto">
                {result.issuesList.map((issue, idx) => (
                  <li key={idx} className="text-xs text-[#3C544B] flex items-start gap-2">
                    <XCircle className="w-3.5 h-3.5 text-rose-700 shrink-0 mt-0.5" /> {issue}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};

export default DataIntegrityCheck;
