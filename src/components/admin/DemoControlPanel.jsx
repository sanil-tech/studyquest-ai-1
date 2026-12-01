import React, { useState, useEffect } from 'react';
import { 
  getDemoProfiles, 
  loadDemoProfile,
  runDiagnosticSimulation,
  generateMissionSimulation,
  completeLessonSimulation,
  triggerMistakeSimulation,
  generateParentReportSimulation,
  generateAnalyticsSimulation,
  resetDemoStudent
} from '@/services/demoStudentService';
import { Play, RotateCcw, Activity, User, Brain, Heart, FileText, CheckCircle2, AlertCircle } from 'lucide-react';

const DemoControlPanel = () => {
  const [profiles, setProfiles] = useState([]);
  const [activeProfile, setActiveProfile] = useState(null);
  const [simulationLog, setSimulationLog] = useState([]);
  const [isSimulating, setIsSimulating] = useState(false);

  useEffect(() => {
    setProfiles(getDemoProfiles());
  }, []);

  const handleSelectProfile = (profileId) => {
    const profile = loadDemoProfile(profileId);
    setActiveProfile(profile);
    setSimulationLog([{ 
      time: new Date().toLocaleTimeString(), 
      action: "Profile Loaded", 
      result: profile 
    }]);
  };

  const addLog = (data) => {
    setSimulationLog(prev => [{ time: new Date().toLocaleTimeString(), ...data }, ...prev]);
  };

  const runAction = async (actionFn) => {
    if (!activeProfile) return;
    setIsSimulating(true);
    try {
      const res = await actionFn();
      addLog(res);
      // Refresh profile view if it was a mutation
      if (res.action.includes("Completed") || res.action.includes("Reset")) {
        setActiveProfile(loadDemoProfile(activeProfile.id));
      }
    } catch (err) {
      addLog({ action: "Error", result: err.message });
    } finally {
      setIsSimulating(false);
    }
  };

  const SIMULATION_ACTIONS = [
    { label: "Run Diagnostic", icon: Activity, action: runDiagnosticSimulation, color: "text-[#133E30] border-[#D4E2DA] bg-[#EDF4F0] hover:bg-[#E1ECE6]" },
    { label: "Generate Mission", icon: Play, action: generateMissionSimulation, color: "text-amber-900 border-amber-200 bg-amber-50 hover:bg-amber-100" },
    { label: "Complete Lesson", icon: CheckCircle2, action: completeLessonSimulation, color: "text-[#133E30] border-[#D4E2DA] bg-[#EDF4F0] hover:bg-[#E1ECE6]" },
    { label: "Simulate Mistake (AI Tutor)", icon: AlertCircle, action: triggerMistakeSimulation, color: "text-rose-800 border-rose-200 bg-rose-50 hover:bg-rose-100" },
    { label: "Generate Parent Report", icon: Heart, action: generateParentReportSimulation, color: "text-[#133E30] border-[#DEE3D8] bg-[#F7F8F4] hover:bg-[#EFF4F0]" },
    { label: "Run Cohort Analytics", icon: Brain, action: generateAnalyticsSimulation, color: "text-[#133E30] border-[#DEE3D8] bg-[#F7F8F4] hover:bg-[#EFF4F0]" },
  ];

  return (
    <div className="min-h-screen bg-[#F7F8F4] font-sans text-[#10261F] p-6 max-w-7xl mx-auto flex flex-col lg:flex-row gap-6">
      
      {/* Left Sidebar: Profiles & Actions */}
      <div className="w-full lg:w-1/3 flex flex-col gap-6">
        
        {/* Profile Selection */}
        <div className="bg-white border border-[#DEE3D8] rounded-2xl p-5 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
          <h2 className="text-lg font-heading font-bold text-[#10261F] flex items-center gap-2 mb-4">
            <User className="w-5 h-5 text-[#133E30]" /> Select Demo Profile
          </h2>
          <div className="flex flex-col gap-3">
            {profiles.map(p => (
              <button
                key={p.id}
                onClick={() => handleSelectProfile(p.id)}
                className={`p-3.5 rounded-xl border text-left flex items-center justify-between transition-colors ${
                  activeProfile?.id === p.id 
                    ? "bg-[#EDF4F0] border-[#133E30]" 
                    : "bg-[#F7F8F4] border-[#DEE3D8] hover:border-[#C2CCC0]"
                }`}
              >
                <div>
                  <div className="font-semibold text-sm text-[#10261F]">{p.name}</div>
                  <div className="text-xs text-[#586D65] mt-0.5">Status: {p.status}</div>
                </div>
                <div className="text-xs font-semibold text-[#133E30] tabular-metric whitespace-nowrap">{p.mastery_state.overall}% Mastery</div>
              </button>
            ))}
          </div>
        </div>

        {/* Simulation Actions */}
        <div className={`bg-white border border-[#DEE3D8] rounded-2xl p-5 shadow-[0_1px_2px_rgba(16,38,31,0.04)] transition-opacity ${!activeProfile ? 'opacity-50 pointer-events-none' : ''}`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-heading font-bold text-[#10261F] flex items-center gap-2">
              <Play className="w-5 h-5 text-[#133E30]" /> Trigger Actions
            </h2>
            <button 
              onClick={() => runAction(resetDemoStudent)}
              className="text-xs font-semibold text-rose-700 hover:text-rose-800 flex items-center gap-1 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            {SIMULATION_ACTIONS.map((action, idx) => (
              <button
                key={idx}
                onClick={() => runAction(action.action)}
                disabled={isSimulating}
                className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 text-center transition-colors ${action.color}`}
              >
                <action.icon className="w-5 h-5" />
                <span className="text-xs font-semibold leading-tight">{action.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Content: Telemetry Log */}
      <div className="w-full lg:w-2/3 flex flex-col h-full max-h-[85vh]">
        <div className="bg-white border border-[#DEE3D8] rounded-2xl p-5 shadow-[0_1px_2px_rgba(16,38,31,0.04)] flex-1 flex flex-col overflow-hidden">
          <h2 className="text-lg font-heading font-bold text-[#10261F] flex items-center gap-2 mb-4">
            <FileText className="w-5 h-5 text-[#133E30]" /> Telemetry Log
          </h2>
          
          <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
            {simulationLog.length === 0 ? (
              <div className="h-full flex items-center justify-center text-[#586D65] font-medium text-sm">
                Select a profile and trigger an action to view the telemetry matrix.
              </div>
            ) : (
              simulationLog.map((log, idx) => (
                <div key={idx} className="bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-[#133E30]">{log.action}</span>
                    <span className="text-xs text-[#637870] font-mono tabular-metric">{log.time}</span>
                  </div>
                  <pre className="text-xs font-mono text-[#10261F] bg-white border border-[#DEE3D8] p-3 rounded-lg overflow-x-auto whitespace-pre-wrap">
                    {JSON.stringify(log.result, null, 2)}
                  </pre>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

    </div>
  );
};

export default DemoControlPanel;
