import React, { useState } from 'react';
import { getBenchmarkMetrics, evaluateLesson } from '../../services/lessonReviewService';
import { ClipboardCheck, Loader2 } from 'lucide-react';

const LessonQualityScoreCard = ({ lesson, onScoreComplete }) => {
  const metrics = getBenchmarkMetrics();
  const [scores, setScores] = useState(
    metrics.reduce((acc, m) => ({ ...acc, [m.id]: 85 }), {})
  );
  const [isScoring, setIsScoring] = useState(false);

  const handleScoreChange = (id, value) => {
    setScores(prev => ({ ...prev, [id]: parseInt(value) || 0 }));
  };

  const handleSubmit = async () => {
    setIsScoring(true);
    try {
      const evaluated = await evaluateLesson(lesson.id, scores);
      if (onScoreComplete) onScoreComplete(evaluated);
    } catch (e) {
      console.error(e);
    }
    setIsScoring(false);
  };

  if (!lesson) return null;

  return (
    <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 h-full flex flex-col shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <div className="mb-6">
        <h3 className="text-lg font-heading font-bold text-[#10261F] flex items-center gap-2">
          <ClipboardCheck className="w-5 h-5 text-[#133E30]" /> Quality Scorecard
        </h3>
        <p className="text-sm text-[#586D65] mt-1">Evaluating: <span className="font-mono text-[#10261F] tabular-metric">{lesson.id}</span></p>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-2">
        {metrics.map(m => (
          <div key={m.id} className="bg-[#F7F8F4] p-3.5 rounded-xl border border-[#DEE3D8]">
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-semibold text-[#10261F]">{m.label}</label>
              <span className="text-xs text-[#586D65] font-mono tabular-metric">wt: {m.weight}</span>
            </div>
            <div className="flex items-center gap-4">
              <input 
                type="range" 
                min="0" max="100" 
                value={scores[m.id]} 
                onChange={(e) => handleScoreChange(m.id, e.target.value)}
                className="flex-1 accent-[#133E30]"
              />
              <span className="text-lg font-heading font-bold w-12 text-right text-[#133E30] tabular-metric">{scores[m.id]}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-6 border-t border-[#DEE3D8] shrink-0">
        <button
          onClick={handleSubmit}
          disabled={isScoring}
          className="w-full bg-[#133E30] hover:bg-[#1A5240] text-white py-3 px-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 whitespace-nowrap"
        >
          {isScoring ? <Loader2 className="w-5 h-5 animate-spin" /> : "Submit Final Score"}
        </button>
      </div>
    </div>
  );
};

export default LessonQualityScoreCard;
