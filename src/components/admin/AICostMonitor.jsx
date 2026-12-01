import React, { useState, useEffect } from 'react';
import { getCostMetrics } from '../../services/pilotReadinessService';
import { Wallet, Server, Zap, AlertCircle } from 'lucide-react';

const AICostMonitor = () => {
  const [metrics, setMetrics] = useState(null);

  useEffect(() => {
    getCostMetrics().then(setMetrics);
  }, []);

  if (!metrics) return null;

  return (
    <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <div className="flex justify-between items-center mb-6 gap-4">
        <h3 className="text-lg font-heading font-bold text-[#10261F] flex items-center gap-2">
          <Wallet className="w-5 h-5 text-[#133E30]" /> AI Content Cost
        </h3>
        <span className={`text-xs font-semibold ${
          metrics.status === 'Healthy' ? 'text-[#133E30]' : 'text-rose-700'
        }`}>
          {metrics.status}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-[#F7F8F4] border border-[#DEE3D8] p-4 rounded-xl">
          <div className="flex items-center gap-2 text-[#586D65] mb-2">
            <Zap className="w-4 h-4 text-amber-600" />
            <span className="text-xs font-semibold">Generated</span>
          </div>
          <div className="text-2xl font-heading font-bold text-[#10261F] tabular-metric">{metrics.generatedCount}</div>
          <div className="text-xs text-[#637870] mt-1">API Cost Incurred</div>
        </div>
        <div className="bg-[#F7F8F4] border border-[#DEE3D8] p-4 rounded-xl">
          <div className="flex items-center gap-2 text-[#586D65] mb-2">
            <Server className="w-4 h-4 text-[#133E30]" />
            <span className="text-xs font-semibold">Cached</span>
          </div>
          <div className="text-2xl font-heading font-bold text-[#10261F] tabular-metric">{metrics.cachedCount}</div>
          <div className="text-xs text-[#637870] mt-1">Zero Cost Delivery</div>
        </div>
      </div>

      <div className="bg-[#EDF4F0] border border-[#D4E2DA] rounded-xl p-4">
        <div className="flex justify-between items-end gap-4">
          <div>
            <div className="text-xs font-semibold text-[#3C544B] mb-1">Estimated API Cost</div>
            <div className="text-3xl font-heading font-bold text-[#133E30] tabular-metric">RM {metrics.estimatedCostMyr}</div>
          </div>
          <div className="text-right">
            <div className="text-sm font-mono text-[#3C544B] tabular-metric">{metrics.estimatedTokens.toLocaleString()}</div>
            <div className="text-xs text-[#586D65]">Est. Tokens</div>
          </div>
        </div>
      </div>

      {metrics.estimatedCostMyr > 50 && (
        <div className="mt-4 flex items-start gap-2.5 bg-rose-50 border border-rose-200 p-3.5 rounded-xl">
          <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
          <p className="text-xs text-rose-900">
            Consider expanding the caching layer or reducing context window size. Content generation costs are trending high.
          </p>
        </div>
      )}
    </div>
  );
};

export default AICostMonitor;
