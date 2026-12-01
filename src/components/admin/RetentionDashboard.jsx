import React, { useState, useEffect } from 'react';
import { Users, Activity, Flame, ShieldCheck, Target, TrendingUp } from 'lucide-react';
import { calculateCohortRetention } from '../../services/retentionService';
import demoStudents from '../../data/demoStudents.json';

const RetentionDashboard = () => {
  const [metrics, setMetrics] = useState(null);

  useEffect(() => {
    // In MVP, we simulate cohort data based on demoStudents.
    // We add simulated retention fields for the sake of the dashboard.
    const simulatedCohort = demoStudents.map((s, i) => ({
      ...s,
      currentStreak: s.status === 'ADVANCED' ? 14 : s.status === 'ON_TRACK' ? 3 : 0,
      daysActive: s.status === 'ADVANCED' ? 30 : s.status === 'ON_TRACK' ? 10 : 2
    }));

    setMetrics(calculateCohortRetention(simulatedCohort));
  }, []);

  if (!metrics) return null;

  const KPI_CARDS = [
    { label: "Daily Active Students", value: metrics.dailyActiveStudents, icon: Users, color: "bg-[#F7F8F4] border-[#DEE3D8] text-[#133E30]" },
    { label: "Returning Students", value: metrics.returningStudents, icon: Activity, color: "bg-[#EDF4F0] border-[#D4E2DA] text-[#133E30]" },
    { label: "Average Streak", value: `${metrics.averageStreak} Days`, icon: Flame, color: "bg-amber-50 border-amber-200 text-amber-800" },
    { label: "7-Day Retention", value: `${metrics.retention7Day}%`, icon: ShieldCheck, color: "bg-[#EDF4F0] border-[#D4E2DA] text-[#133E30]" },
    { label: "30-Day Retention", value: `${metrics.retention30Day}%`, icon: TrendingUp, color: "bg-[#F7F8F4] border-[#DEE3D8] text-[#133E30]" },
    { label: "Mission Completion Rate", value: `${metrics.missionCompletionRate}%`, icon: Target, color: "bg-amber-50 border-amber-200 text-amber-800" }
  ];

  return (
    <div className="bg-white p-6 rounded-2xl border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <div className="mb-6">
        <h2 className="text-2xl font-heading font-bold text-[#10261F] flex items-center gap-2">
          <Activity className="w-6 h-6 text-[#133E30]" />
          Pilot Retention Analytics
        </h2>
        <p className="text-[#586D65] text-sm mt-1">
          Monitoring 30-day cohort stickiness and habit formation.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {KPI_CARDS.map((card, idx) => (
          <div key={idx} className={`p-4 rounded-2xl border flex flex-col gap-3 ${card.color}`}>
            <div className="flex items-center justify-between">
              <card.icon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-heading font-bold text-[#10261F] tabular-metric">{card.value}</div>
              <div className="text-xs font-semibold text-[#586D65] mt-1">{card.label}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RetentionDashboard;
