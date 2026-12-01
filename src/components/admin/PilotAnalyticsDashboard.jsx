import React, { useState, useEffect } from 'react';
import LearningMetricCard from './LearningMetricCard';
import { generatePilotReport } from '@/services/learningAnalyticsService';
import { 
  Users, 
  TrendingUp, 
  BrainCircuit, 
  AlertTriangle,
  Lightbulb,
  Activity,
  FileBarChart
} from 'lucide-react';

const PilotAnalyticsDashboard = () => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const data = await generatePilotReport();
        setReport(data);
      } catch (err) {
        console.error("Failed to load analytics", err);
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F8F4] flex items-center justify-center text-[#133E30] font-semibold">
        Loading Pilot Analytics...
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-[#F7F8F4] flex items-center justify-center text-rose-700 font-semibold">
        Failed to load report.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8F4] font-sans text-[#10261F] p-6 max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-4">
        <div>
          <h1 className="text-2xl font-heading font-bold tracking-tight text-[#10261F] flex items-center gap-2">
            <Activity className="w-6 h-6 text-[#133E30]" />
            Pilot Measurement & Analytics
          </h1>
          <p className="text-[#586D65] text-sm mt-1">
            Real-time telemetry for the first Malaysian student cohort (KSSR Tahun 1 Matematik).
          </p>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <LearningMetricCard
          title="Total Active Students"
          value={report.students}
          icon={Users}
          colorClass="text-[#133E30]"
        />
        <LearningMetricCard
          title="Average Mastery Gain"
          value={report.averageMasteryGain}
          icon={TrendingUp}
          trend="+15% vs target"
          trendLabel="Diagnostic vs Current"
          colorClass="text-[#133E30]"
        />
        <LearningMetricCard
          title="AI Tutor Effectiveness"
          value={report.aiHelpSuccessRate}
          icon={BrainCircuit}
          trendLabel="Mistakes Resolved after Hint"
          colorClass="text-[#133E30]"
        />
        <LearningMetricCard
          title="Avg Missions / Student"
          value={report.averageMissions}
          icon={FileBarChart}
          colorClass="text-amber-600"
        />
      </div>

      {/* Detailed Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
          <h3 className="text-lg font-heading font-bold text-[#10261F] flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-[#133E30]" /> Top Improvement Area
          </h3>
          <p className="text-3xl font-heading font-bold text-[#133E30]">{report.topImprovement}</p>
          <p className="text-[#586D65] text-sm mt-2">
            Students are demonstrating high learning velocity in this topic after using the interactive widgets.
          </p>
        </div>

        <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
          <h3 className="text-lg font-heading font-bold text-[#10261F] flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-rose-700" /> Struggling Topics (SP Codes)
          </h3>
          <p className="text-xl font-heading font-bold text-rose-800">{report.problemAreas}</p>
          <p className="text-[#586D65] text-sm mt-2">
            These SPs have the highest failure rate. Consider reviewing the AI Content Quality for these lessons.
          </p>
        </div>
      </div>

      {/* AI Recommendations */}
      <div className="bg-[#EDF4F0] border border-[#D4E2DA] rounded-2xl p-6">
        <h3 className="text-lg font-heading font-bold text-[#133E30] flex items-center gap-2 mb-2">
          <Lightbulb className="w-5 h-5 text-[#133E30]" /> Analytics Engine Synthesis
        </h3>
        <p className="text-[#3C544B] text-sm leading-relaxed">
          {report.recommendations}
        </p>
      </div>
    </div>
  );
};

export default PilotAnalyticsDashboard;
