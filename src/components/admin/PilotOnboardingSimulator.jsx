import React, { useState, useEffect } from 'react';
import { getSimulationProfiles, runOnboardingDrill } from '../../services/pilotOnboardingService';
import LearningLoopReport from './LearningLoopReport';
import FailurePointReport from './FailurePointReport';
import { Rocket, Users, Play, RotateCcw } from 'lucide-react';

const PilotOnboardingSimulator = () => {
  const [profiles, setProfiles] = useState([]);
  const [activeProfile, setActiveProfile] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [logs, setLogs] = useState([]);
  const [drillRan, setDrillRan] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setProfiles(getSimulationProfiles());
  }, []);

  const handleRunDrill = async (profileId) => {
    setIsRunning(true);
    setLogs([]);
    setError(null);
    setDrillRan(false);
    
    setActiveProfile(profiles.find(p => p.id === profileId));

    const result = await runOnboardingDrill(
      profileId, 
      (log) => setLogs(prev => [...prev, log]),
      (err) => setError(err)
    );

    setDrillRan(true);
    setIsRunning(false);
  };

  const handleReset = () => {
    setLogs([]);
    setActiveProfile(null);
    setDrillRan(false);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#F7F8F4] text-[#10261F] p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex justify-between items-end mb-8">
          <div>
            <h1 className="text-3xl font-heading font-bold text-[#10261F] flex items-center gap-3">
              <Rocket className="w-8 h-8 text-[#133E30]" /> Pilot Onboarding Drill
            </h1>
            <p className="text-[#586D65] mt-1">End-to-End simulation of the student journey to guarantee pipeline integrity.</p>
          </div>
          <button 
            onClick={handleReset}
            disabled={isRunning || !drillRan}
            className="flex items-center gap-2 text-sm font-semibold text-[#586D65] hover:text-[#10261F] transition-colors disabled:opacity-40 whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" /> Reset Simulator
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[750px]">
          
          {/* Left: Learner Profiles */}
          <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 flex flex-col h-full shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
            <h3 className="text-lg font-heading font-bold text-[#10261F] flex items-center gap-2 mb-6">
              <Users className="w-5 h-5 text-[#133E30]" /> Virtual Learners
            </h3>
            
            <div className="space-y-4">
              {profiles.map(profile => (
                <div key={profile.id} className={`bg-[#F7F8F4] border p-4 rounded-xl transition-colors ${
                  activeProfile?.id === profile.id ? 'border-[#133E30] bg-[#EDF4F0]' : 'border-[#DEE3D8]'
                }`}>
                  <div className="font-bold text-[#10261F] mb-1">{profile.name}</div>
                  <p className="text-xs text-[#586D65] mb-4 h-12 leading-relaxed">{profile.description}</p>
                  
                  <button
                    onClick={() => handleRunDrill(profile.id)}
                    disabled={isRunning}
                    className={`w-full py-2.5 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                      isRunning && activeProfile?.id === profile.id
                        ? 'bg-[#133E30]/80 text-white'
                        : isRunning 
                          ? 'bg-[#EAEFE7] text-[#637870]'
                          : 'bg-[#133E30] hover:bg-[#1A5240] text-white'
                    }`}
                  >
                    {isRunning && activeProfile?.id === profile.id ? 'Simulating Journey...' : <><Play className="w-4 h-4" /> Inject Learner</>}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Simulation Output */}
          <div className="lg:col-span-2 flex flex-col h-full gap-4">
            <div className="flex-1 overflow-hidden">
              <LearningLoopReport logs={logs} />
            </div>
            
            <div className="shrink-0">
               <FailurePointReport error={error} drillRan={drillRan} isSuccess={!error} />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default PilotOnboardingSimulator;
