import React, { useState, useEffect } from 'react';
import { getDeviceTestResults } from '../../services/pilotReadinessService';
import { Smartphone, Monitor, CheckCircle2, AlertTriangle } from 'lucide-react';

const DevicePerformanceTest = () => {
  const [results, setResults] = useState([]);

  useEffect(() => {
    getDeviceTestResults().then(setResults);
  }, []);

  return (
    <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <h3 className="text-lg font-heading font-bold text-[#10261F] flex items-center gap-2 mb-6">
        <Smartphone className="w-5 h-5 text-[#133E30]" /> Device Compatibility
      </h3>

      <div className="space-y-3">
        {results.map((device, idx) => (
          <div key={idx} className="bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl p-4 flex justify-between items-center gap-3">
            <div className="flex items-center gap-3">
              {device.device.includes("Desktop") ? (
                <Monitor className="w-5 h-5 text-[#586D65]" />
              ) : (
                <Smartphone className="w-5 h-5 text-[#586D65]" />
              )}
              <div>
                <div className="text-sm font-semibold text-[#10261F]">{device.device}</div>
                <div className="text-xs text-[#637870] font-mono tabular-metric mt-0.5">Load: {device.loadTimeMs}ms · FPS: {device.avgFps}</div>
              </div>
            </div>
            
            <div>
              {device.status === 'PASS' ? (
                <div className="flex items-center gap-1.5 text-[#133E30] text-xs font-semibold whitespace-nowrap">
                  <CheckCircle2 className="w-3.5 h-3.5" /> PASS
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-amber-800 text-xs font-semibold whitespace-nowrap">
                  <AlertTriangle className="w-3.5 h-3.5" /> WARN
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      
      <p className="text-xs text-[#637870] mt-4 leading-relaxed">
        * Mobile browser load times exceeding 3000ms may cause high bounce rates during initial pilot onboarding.
      </p>
    </div>
  );
};

export default DevicePerformanceTest;
