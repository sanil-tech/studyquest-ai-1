import React, { useState, useEffect } from 'react';
import { getPilotOverviewMetrics, getStudentHealthList } from '../../services/pilotOperationsService';
import StudentHealthCard from './StudentHealthCard';
import IssueTracker from './IssueTracker';
import PilotActivityFeed from './PilotActivityFeed';
import { Rocket, Target, Users, TrendingUp, AlertTriangle } from 'lucide-react';

const PilotCommandCenter = () => {
  const [metrics, setMetrics] = useState(null);
  const [students, setStudents] = useState([]);

  useEffect(() => {
    getPilotOverviewMetrics().then(setMetrics);
    getStudentHealthList().then(setStudents);
  }, []);

  if (!metrics) return null;

  return (
    <div className="min-h-screen bg-[#F7F8F4] text-[#10261F] p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-heading font-bold text-[#10261F] flex items-center gap-3">
              <Rocket className="w-8 h-8 text-[#133E30]" /> Pilot Command Center
            </h1>
            <p className="text-[#586D65] mt-1">Real-time operations for Malaysian family MVP pilot.</p>
          </div>
          <span className="text-[#133E30] font-semibold text-sm">
            Live Telemetry Active
          </span>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-white border border-[#DEE3D8] p-4 rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
            <Users className="w-5 h-5 text-[#133E30] mb-2" />
            <div className="text-2xl font-heading font-bold text-[#10261F] tabular-metric">{metrics.totalFamilies}</div>
            <div className="text-xs text-[#586D65] font-semibold mt-1">Families</div>
          </div>
          <div className="bg-white border border-[#DEE3D8] p-4 rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
            <Target className="w-5 h-5 text-[#133E30] mb-2" />
            <div className="text-2xl font-heading font-bold text-[#10261F] tabular-metric">{metrics.activeToday}</div>
            <div className="text-xs text-[#586D65] font-semibold mt-1">DAU</div>
          </div>
          <div className="bg-white border border-[#DEE3D8] p-4 rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
            <TrendingUp className="w-5 h-5 text-amber-600 mb-2" />
            <div className="text-2xl font-heading font-bold text-[#10261F] tabular-metric">{metrics.averageStreak}</div>
            <div className="text-xs text-[#586D65] font-semibold mt-1">Avg Streak (Days)</div>
          </div>
          <div className="bg-white border border-[#DEE3D8] p-4 rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
            <TrendingUp className="w-5 h-5 text-[#133E30] mb-2" />
            <div className="text-2xl font-heading font-bold text-[#10261F] tabular-metric">+{metrics.averageMasteryGain}%</div>
            <div className="text-xs text-[#586D65] font-semibold mt-1">Avg Mastery Gain</div>
          </div>
          <div className="bg-white border border-[#DEE3D8] p-4 rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
            <AlertTriangle className="w-5 h-5 text-amber-600 mb-2" />
            <div className="text-2xl font-heading font-bold text-[#10261F] tabular-metric">{metrics.parentSatisfaction}/5</div>
            <div className="text-xs text-[#586D65] font-semibold mt-1">Satisfaction</div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Health */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
              <h3 className="text-lg font-heading font-bold text-[#10261F] mb-6">Student Health Monitoring</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {students.map(student => (
                  <StudentHealthCard key={student.id} student={student} />
                ))}
              </div>
            </div>

            <IssueTracker />
          </div>

          {/* Right Column: Feed */}
          <div className="space-y-6">
            <PilotActivityFeed />
          </div>

        </div>

      </div>
    </div>
  );
};

export default PilotCommandCenter;
