import React, { useState, useEffect } from 'react';
import { getPilotFeedbackMetrics } from '../../services/feedbackService';
import { Users, Smile, Heart, MessageSquare, AlertTriangle } from 'lucide-react';

const PilotFeedbackDashboard = () => {
  const [metrics, setMetrics] = useState(null);

  useEffect(() => {
    getPilotFeedbackMetrics().then(setMetrics);
  }, []);

  if (!metrics) return null;

  return (
    <div className="bg-white p-6 rounded-2xl border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <div className="mb-8">
        <h2 className="text-2xl font-heading font-bold text-[#10261F] flex items-center gap-2">
          <MessageSquare className="w-6 h-6 text-[#133E30]" />
          Pilot Feedback & Trust Metrics
        </h2>
        <p className="text-[#586D65] text-sm mt-1">
          Monitoring parent satisfaction and student enjoyment during the 30-day MVP.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="p-4 rounded-2xl border border-[#DEE3D8] bg-[#F7F8F4]">
          <Users className="w-5 h-5 text-[#133E30] mb-2" />
          <div className="text-2xl font-heading font-bold text-[#10261F] tabular-metric">{metrics.familyCount}</div>
          <div className="text-xs font-semibold text-[#586D65] mt-1">Keluarga Berdaftar</div>
        </div>
        
        <div className="p-4 rounded-2xl border border-[#D4E2DA] bg-[#EDF4F0]">
          <Users className="w-5 h-5 text-[#133E30] mb-2" />
          <div className="text-2xl font-heading font-bold text-[#133E30] tabular-metric">{metrics.activeStudents}</div>
          <div className="text-xs font-semibold text-[#3C544B] mt-1">Pelajar Aktif</div>
        </div>

        <div className="p-4 rounded-2xl border border-amber-200 bg-amber-50">
          <Heart className="w-5 h-5 text-amber-700 mb-2" />
          <div className="text-2xl font-heading font-bold text-amber-900 tabular-metric">{metrics.parentSatisfactionScore}/5</div>
          <div className="text-xs font-semibold text-amber-800 mt-1">Kepuasan Ibu Bapa</div>
        </div>

        <div className="p-4 rounded-2xl border border-[#D4E2DA] bg-[#EDF4F0]">
          <Smile className="w-5 h-5 text-[#133E30] mb-2" />
          <div className="text-2xl font-heading font-bold text-[#133E30] tabular-metric">{metrics.studentEnjoymentScore}%</div>
          <div className="text-xs font-semibold text-[#3C544B] mt-1">Skor Keseronokan</div>
        </div>
      </div>

      {metrics.commonComplaints.length > 0 && (
        <div className="bg-[#F7F8F4] border border-[#DEE3D8] rounded-2xl p-5">
          <h3 className="text-sm font-heading font-bold text-[#10261F] flex items-center gap-2 mb-4">
            <AlertTriangle className="w-4 h-4 text-amber-600" /> Isu Berbangkit (Ibu Bapa)
          </h3>
          <ul className="space-y-2">
            {metrics.commonComplaints.map((complaint, idx) => (
              <li key={idx} className="text-xs text-[#3C544B] flex items-start gap-2">
                <span className="text-[#8C9E96]">·</span> {complaint}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default PilotFeedbackDashboard;
