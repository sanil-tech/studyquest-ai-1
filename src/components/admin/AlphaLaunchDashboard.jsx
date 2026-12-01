import React, { useState, useEffect } from 'react';
import FounderAcceptanceRunner from './FounderAcceptanceRunner';
import AlphaUserTracker from './AlphaUserTracker';
import BugTriageDashboard from './BugTriageDashboard';
import { getAcceptanceTests, getAlphaUsers, getBugBacklog } from '../../services/alphaOperationsService';
import { Rocket, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { getVersionString } from '../../config/version';

const AlphaLaunchDashboard = () => {
  const [tests, setTests] = useState(null);
  const [users, setUsers] = useState(null);
  const [bugs, setBugs] = useState(null);
  const [readiness, setReadiness] = useState(0);

  useEffect(() => {
    const loadData = async () => {
      const t = await getAcceptanceTests();
      const u = await getAlphaUsers();
      const b = await getBugBacklog();
      setTests(t);
      setUsers(u);
      setBugs(b);
      setReadiness(Math.round((t.filter(x => x.passed).length / t.length) * 100));
    };
    loadData();
  }, []);

  const handleTestUpdate = (updatedTests) => {
    setTests(updatedTests);
    setReadiness(Math.round((updatedTests.filter(x => x.passed).length / updatedTests.length) * 100));
  };

  const isReady = readiness === 100;

  return (
    <div className="min-h-screen bg-[#F7F8F4] text-[#10261F] p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 mb-6 pb-4 border-b border-[#DEE3D8]">
          <div>
            <h1 className="text-3xl font-heading font-bold text-[#10261F] flex items-center gap-3">
              <Rocket className="w-7 h-7 text-[#133E30]" /> Alpha Operations Command
            </h1>
            <p className="text-[#586D65] mt-1 font-mono text-xs tabular-metric">{getVersionString()}</p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-xs text-[#586D65] font-semibold">Launch Readiness</div>
              <div className={`text-2xl font-heading font-bold tabular-metric ${isReady ? 'text-[#133E30]' : 'text-amber-800'}`}>
                {readiness}%
              </div>
            </div>
            {isReady ? (
              <div className="w-11 h-11 rounded-xl bg-[#EDF4F0] flex items-center justify-center border border-[#D4E2DA]">
                <CheckCircle2 className="w-5 h-5 text-[#133E30]" />
              </div>
            ) : (
              <div className="w-11 h-11 rounded-xl bg-amber-50 flex items-center justify-center border border-amber-200">
                <ShieldAlert className="w-5 h-5 text-amber-800" />
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:h-[600px]">
          {/* Left Column: Acceptance */}
          <div className="lg:col-span-1">
            <FounderAcceptanceRunner tests={tests} onUpdate={handleTestUpdate} />
          </div>

          {/* Middle Column: Telemetry */}
          <div className="lg:col-span-1">
            <AlphaUserTracker users={users} />
          </div>

          {/* Right Column: Triage */}
          <div className="lg:col-span-1">
            <BugTriageDashboard bugs={bugs} />
          </div>
        </div>

      </div>
    </div>
  );
};

export default AlphaLaunchDashboard;
