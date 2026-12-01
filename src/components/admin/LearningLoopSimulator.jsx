import React, { useState, useEffect } from 'react';
import { getSimulationProfiles, runLearningLoopSimulation } from '../../services/learningSimulationService';
import LearningFlowReport from './LearningFlowReport';
import { PlayCircle, User, Loader2, Network } from 'lucide-react';

const LearningLoopSimulator = () => {
  const [profiles, setProfiles] = useState([]);
  const [selectedProfileId, setSelectedProfileId] = useState('');
  const [isSimulating, setIsSimulating] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const loadedProfiles = getSimulationProfiles();
    setProfiles(loadedProfiles);
    if (loadedProfiles.length > 0) {
      setSelectedProfileId(loadedProfiles[0].id);
    }
  }, []);

  const handleRunSimulation = async () => {
    setIsSimulating(true);
    setResult(null);
    try {
      const res = await runLearningLoopSimulation(selectedProfileId);
      setResult(res);
    } catch (e) {
      console.error(e);
    }
    setIsSimulating(false);
  };

  return (
    <div className="min-h-screen bg-[#F7F8F4] text-[#10261F] p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div>
          <h1 className="text-3xl font-heading font-bold text-[#10261F] flex items-center gap-3">
            <Network className="w-8 h-8 text-[#133E30]" /> Learning Loop Validation
          </h1>
          <p className="text-[#586D65] mt-1">End-to-end mathematical proof of the AI engine pipeline.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Controls */}
          <div className="space-y-6">
            <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
              <h3 className="text-lg font-heading font-bold text-[#10261F] mb-6 flex items-center gap-2">
                <User className="w-5 h-5 text-[#133E30]" /> Select Virtual Learner
              </h3>
              
              <div className="space-y-3 mb-6">
                {profiles.map(p => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedProfileId(p.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors ${
                      selectedProfileId === p.id 
                        ? 'bg-[#EDF4F0] border-[#133E30] text-[#10261F]' 
                        : 'bg-[#F7F8F4] border-[#DEE3D8] hover:border-[#C2CBC0]'
                    }`}
                  >
                    <div className="font-bold text-[#10261F] mb-1">{p.name}</div>
                    <div className="text-xs text-[#586D65] leading-relaxed">{p.description}</div>
                  </button>
                ))}
              </div>

              <button
                onClick={handleRunSimulation}
                disabled={isSimulating}
                className="w-full bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold py-3 px-4 rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-2 whitespace-nowrap"
              >
                {isSimulating ? <Loader2 className="w-5 h-5 animate-spin" /> : <PlayCircle className="w-5 h-5" />}
                {isSimulating ? "Simulating Pipeline..." : "Run E2E Validation"}
              </button>
            </div>
          </div>

          {/* Right Column: Report */}
          <div className="lg:col-span-2">
            {isSimulating ? (
              <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 h-full min-h-[400px] flex flex-col items-center justify-center shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
                <Loader2 className="w-8 h-8 text-[#133E30] animate-spin" />
                <p className="mt-6 text-[#3C544B] text-sm font-medium">Pushing virtual student through AI pipeline...</p>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-[#586D65] font-mono">
                  <span>Recommendation</span>
                  <span aria-hidden="true">→</span>
                  <span>Content</span>
                  <span aria-hidden="true">→</span>
                  <span>Assessment</span>
                  <span aria-hidden="true">→</span>
                  <span>Mastery</span>
                </div>
              </div>
            ) : result ? (
              <LearningFlowReport result={result} />
            ) : (
              <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 h-full min-h-[400px] flex flex-col items-center justify-center text-center shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
                <Network className="w-12 h-12 text-[#8C9E96] mb-4" />
                <h3 className="text-[#10261F] font-heading font-bold mb-2">Awaiting Simulation</h3>
                <p className="text-[#586D65] text-sm max-w-sm">Select a virtual learner profile and run the simulation to validate the engine cascade.</p>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};

export default LearningLoopSimulator;
