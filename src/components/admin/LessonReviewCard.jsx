import React from 'react';
import { ShieldCheck, ShieldAlert } from 'lucide-react';

export default function LessonReviewCard({ report }) {
  if (!report) return null;

  const { overall, checks } = report;

  return (
    <div className={`p-6 rounded-2xl border ${overall.approved ? 'border-[#D4E2DA] bg-[#EDF4F0]' : 'border-rose-200 bg-rose-50'}`}>
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-3">
          {overall.approved ? (
            <ShieldCheck className="w-10 h-10 text-[#133E30]" />
          ) : (
            <ShieldAlert className="w-10 h-10 text-rose-700" />
          )}
          <div>
            <h3 className={`text-xl font-heading font-bold ${overall.approved ? 'text-[#10261F]' : 'text-rose-900'}`}>
              {overall.approved ? 'Quality Check Passed' : 'Quality Check Failed'}
            </h3>
            <p className="text-sm font-medium text-[#3C544B] tabular-metric">Overall Score: {overall.score}/100</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-3 bg-white border border-[#DEE3D8] rounded-xl shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
          <p className="text-xs text-[#586D65] font-semibold">Alignment</p>
          <p className={`text-lg font-heading font-bold tabular-metric ${checks.alignment.passed ? 'text-[#133E30]' : 'text-rose-700'}`}>
            {checks.alignment.score}
          </p>
        </div>
        <div className="p-3 bg-white border border-[#DEE3D8] rounded-xl shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
          <p className="text-xs text-[#586D65] font-semibold">Pedagogy</p>
          <p className={`text-lg font-heading font-bold tabular-metric ${checks.pedagogy.passed ? 'text-[#133E30]' : 'text-rose-700'}`}>
            {checks.pedagogy.score}
          </p>
        </div>
        <div className="p-3 bg-white border border-[#DEE3D8] rounded-xl shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
          <p className="text-xs text-[#586D65] font-semibold">Assessment</p>
          <p className={`text-lg font-heading font-bold tabular-metric ${checks.assessment.passed ? 'text-[#133E30]' : 'text-rose-700'}`}>
            {checks.assessment.score}
          </p>
        </div>
        <div className="p-3 bg-white border border-[#DEE3D8] rounded-xl shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
          <p className="text-xs text-[#586D65] font-semibold">Engagement</p>
          <p className={`text-lg font-heading font-bold tabular-metric ${checks.engagement.passed ? 'text-[#133E30]' : 'text-rose-700'}`}>
            {checks.engagement.score}
          </p>
        </div>
      </div>
    </div>
  );
}
