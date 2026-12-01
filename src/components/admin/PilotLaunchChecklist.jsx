import React, { useState, useEffect } from 'react';
import { getLaunchReadiness } from '../../services/pilotReadinessService';
import AICostMonitor from './AICostMonitor';
import DevicePerformanceTest from './DevicePerformanceTest';
import LessonPreviewTester from './LessonPreviewTester';
import LessonVersionManager from './LessonVersionManager';
import { Rocket, Server, BrainCircuit, Activity, BookOpen, Layers } from 'lucide-react';

const PilotLaunchChecklist = () => {
  const [readiness, setReadiness] = useState(null);

  useEffect(() => {
    getLaunchReadiness().then(setReadiness);
  }, []);

  if (!readiness) return null;

  const readinessItems = [
    { key: 'system', icon: <Server />, label: 'System Infrastructure', data: readiness.system },
    { key: 'content', icon: <BookOpen />, label: 'Content Taxonomy', data: readiness.content },
    { key: 'assessment', icon: <Activity />, label: 'Assessment Logic', data: readiness.assessment },
    { key: 'aiTutor', icon: <BrainCircuit />, label: 'AI Tutor Engine', data: readiness.aiTutor },
    { key: 'device', icon: <Layers />, label: 'Cross-Device Perf', data: readiness.device },
  ];

  const canLaunch = Object.values(readiness).every(item => item.status === 'PASS');

  return (
    <div className="min-h-screen bg-[#F7F8F4] text-[#10261F] p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-heading font-bold text-[#10261F] flex items-center gap-3">
              <Rocket className="w-8 h-8 text-[#133E30]" /> Production Readiness
            </h1>
            <p className="text-[#586D65] mt-1">Final validation layer prior to real-world deployment.</p>
          </div>
          
          <div className="flex gap-4">
            {readinessItems.map(item => (
              <div key={item.key} className="flex flex-col items-center group relative cursor-help">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border ${
                  item.data.status === 'PASS' ? 'bg-[#EDF4F0] text-[#133E30] border-[#D4E2DA]' : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}>
                  {React.cloneElement(item.icon, { className: "w-4 h-4" })}
                </div>
                {/* Tooltip */}
                <div className="absolute top-full mt-2 w-48 p-2.5 bg-white border border-[#DEE3D8] rounded-xl shadow-md text-xs text-[#3C544B] opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
                  <div className="font-bold text-[#10261F] mb-1">{item.label}</div>
                  {item.data.detail}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <AICostMonitor />
              <DevicePerformanceTest />
            </div>
            <LessonVersionManager />
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            <LessonPreviewTester />

            <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
              <h3 className="text-lg font-heading font-bold text-[#10261F] mb-4">Go / No-Go Decision</h3>
              <p className="text-sm text-[#586D65] mb-6">
                Pilot launch requires all subsystems to report a PASS state. Warnings must be acknowledged by administration.
              </p>
              
              <button
                disabled={!canLaunch}
                className={`w-full py-3.5 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                  canLaunch
                    ? 'bg-[#133E30] hover:bg-[#1A5240] text-white'
                    : 'bg-[#EAEFE7] text-[#637870] cursor-not-allowed'
                }`}
              >
                <Rocket className="w-5 h-5" />
                {canLaunch ? 'Initiate Pilot Launch' : 'Launch Inhibited'}
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default PilotLaunchChecklist;
