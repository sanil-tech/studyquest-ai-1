import React from 'react';
import LessonReviewCard from './LessonReviewCard';
import DSKPAlignmentCheck from './DSKPAlignmentCheck';
import AssessmentCoverageCheck from './AssessmentCoverageCheck';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { AlertTriangle } from 'lucide-react';

export default function ContentQualityPanel({ report, onApprove, onReject }) {
  if (!report) return null;

  return (
    <div className="space-y-6">
      <LessonReviewCard report={report} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <DSKPAlignmentCheck 
          passed={report.checks.alignment.passed} 
          score={report.checks.alignment.score}
          notes={report.checks.alignment.notes} 
        />
        <AssessmentCoverageCheck 
          passed={report.checks.assessment.passed} 
          score={report.checks.assessment.score}
          notes={report.checks.assessment.notes} 
        />
      </div>

      <Card className="border-[#DEE3D8] rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)] overflow-hidden">
        <CardHeader className="bg-[#F7F8F4] border-b border-[#DEE3D8]">
          <CardTitle className="text-base font-heading font-bold text-[#10261F]">Pedagogical Review</CardTitle>
        </CardHeader>
        <CardContent className="pt-4 space-y-4">
          {!report.checks.pedagogy.passed && (
            <div className="flex gap-3 text-rose-800 bg-rose-50 p-3.5 rounded-xl border border-rose-200">
              <AlertTriangle className="w-5 h-5 flex-shrink-0 text-rose-700" />
              <div>
                <p className="font-semibold">Learning Objective Issues</p>
                <ul className="list-disc ml-5 mt-1 text-sm">
                  {report.checks.pedagogy.notes.map((n, i) => <li key={i}>{n}</li>)}
                </ul>
              </div>
            </div>
          )}
          
          {!report.checks.engagement.passed && (
            <div className="flex gap-3 text-amber-900 bg-amber-50 p-3.5 rounded-xl border border-amber-200">
              <AlertTriangle className="w-5 h-5 flex-shrink-0 text-amber-700" />
              <div>
                <p className="font-semibold">Engagement Issues</p>
                <ul className="list-disc ml-5 mt-1 text-sm">
                  {report.checks.engagement.notes.map((n, i) => <li key={i}>{n}</li>)}
                </ul>
              </div>
            </div>
          )}

          {report.checks.pedagogy.passed && report.checks.engagement.passed && (
            <p className="text-[#133E30] font-semibold text-sm">All pedagogical and engagement checks passed successfully.</p>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3 mt-6">
        <button
          onClick={onReject}
          className="px-5 py-2.5 bg-white border border-[#DEE3D8] text-[#133E30] rounded-xl hover:bg-[#EFF4F0] font-semibold whitespace-nowrap transition-colors"
        >
          Reject & Edit Manually
        </button>
        <button
          onClick={onApprove}
          disabled={!report.overall.approved}
          className={`px-5 py-2.5 rounded-xl font-semibold whitespace-nowrap transition-colors ${
            report.overall.approved 
              ? 'bg-[#133E30] hover:bg-[#1A5240] text-white' 
              : 'bg-[#EAEFE7] text-[#637870] cursor-not-allowed'
          }`}
        >
          Approve AI Quality
        </button>
      </div>
    </div>
  );
}
