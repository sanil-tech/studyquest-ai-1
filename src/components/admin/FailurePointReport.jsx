import React from 'react';
import { ShieldAlert, Wrench, CheckCircle } from 'lucide-react';

const FailurePointReport = ({ error, drillRan, isSuccess }) => {
  
  if (!drillRan) return null;

  if (isSuccess && !error) {
    return (
      <div className="bg-[#EDF4F0] border border-[#D4E2DA] rounded-2xl p-6 mt-6 flex items-center gap-4">
        <div className="w-11 h-11 bg-white border border-[#D4E2DA] rounded-xl flex items-center justify-center shrink-0">
          <CheckCircle className="w-5 h-5 text-[#133E30]" />
        </div>
        <div>
          <h4 className="text-[#133E30] font-heading font-bold">Pipeline Verified</h4>
          <p className="text-sm text-[#3C544B]">All system handoffs completed successfully. No data dropped.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 mt-6">
      <div className="flex items-start gap-4 mb-4">
        <div className="w-11 h-11 bg-white border border-rose-200 rounded-xl flex items-center justify-center shrink-0">
          <ShieldAlert className="w-5 h-5 text-rose-700" />
        </div>
        <div>
          <h4 className="text-rose-900 font-heading font-bold text-lg">E2E Pipeline Failure Detected</h4>
          <p className="text-sm text-rose-800 mt-1">The end-to-end validation service caught an unhandled exception during the simulated handoff between services.</p>
        </div>
      </div>
      
      <div className="bg-white border border-rose-200 p-4 rounded-xl font-mono text-sm text-rose-800">
        {error}
      </div>

      <div className="mt-4 flex gap-3">
        <button className="bg-white hover:bg-[#EFF4F0] text-[#133E30] px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 border border-[#DEE3D8] transition-colors whitespace-nowrap">
          <Wrench className="w-4 h-4" /> Create Bug Ticket
        </button>
      </div>
    </div>
  );
};

export default FailurePointReport;