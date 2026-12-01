import React from 'react';
import { generateWeeklyReport } from '../../services/learningEvidenceService';
import { Calendar, Target, TrendingUp, Lightbulb } from 'lucide-react';

const WeeklyReport = ({ studentId }) => {
  let report = null;
  try {
    report = generateWeeklyReport(studentId);
  } catch (e) {
    return null;
  }

  return (
    <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <h3 className="font-heading text-lg font-bold text-[#10261F] flex items-center gap-2 mb-5">
        <Calendar className="w-5 h-5 text-[#133E30]" /> Ringkasan Mingguan
      </h3>

      <div className="space-y-5">
        <div>
          <h4 className="text-sm font-bold text-[#10261F] mb-1">{report.greeting}</h4>
          <p className="text-xs text-[#586D65] leading-relaxed">{report.summary}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-[#EDF4F0] border border-[#D4E2DA] rounded-xl p-4">
            <h5 className="text-xs font-bold text-[#133E30] flex items-center gap-1.5 mb-2">
              <Target className="w-3.5 h-3.5" /> Kemahiran Dikuasai
            </h5>
            <ul className="space-y-1.5">
              {report.mastered.map((item, idx) => (
                <li key={idx} className="text-xs text-[#3C544B] flex items-start gap-2">
                  <span className="text-[#133E30] font-bold">•</span> {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <h5 className="text-xs font-bold text-amber-900 flex items-center gap-1.5 mb-2">
              <TrendingUp className="w-3.5 h-3.5 text-amber-700" /> Sedang Berkembang
            </h5>
            <ul className="space-y-1.5">
              {report.improving.map((item, idx) => (
                <li key={idx} className="text-xs text-amber-950 flex items-start gap-2">
                  <span className="text-amber-700 font-bold">•</span> {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="bg-[#F7F8F4] rounded-xl p-4 border border-[#DEE3D8] flex items-start gap-3">
          <Lightbulb className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <h5 className="text-xs font-bold text-[#10261F] mb-1">Tip Minggu Ini</h5>
            <p className="text-xs text-[#3C544B] leading-relaxed">{report.recommendation}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeeklyReport;
