import React from 'react';
import { CheckCircle2, Archive, Wrench } from 'lucide-react';

const LessonHealthCard = ({ lesson, onRepair, onArchive }) => {
  const isHealthy = lesson.status === "Healthy";
  
  return (
    <div className={`p-5 rounded-2xl border ${isHealthy ? 'bg-[#EDF4F0] border-[#D4E2DA]' : 'bg-rose-50 border-rose-200'}`}>
      <div className="flex justify-between items-start gap-2 mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1 text-xs">
            <span className={`font-semibold ${isHealthy ? 'text-[#133E30]' : 'text-rose-800'}`}>
              SP {lesson.sp_code}
            </span>
            <span aria-hidden="true" className="text-[#8C9E96]">·</span>
            <span className="font-mono text-[#586D65] tabular-metric">{lesson.id}</span>
          </div>
          <h4 className="font-bold text-[#10261F] text-sm">{lesson.title}</h4>
        </div>
        
        <div className={`text-xl font-heading font-bold tabular-metric ${isHealthy ? 'text-[#133E30]' : 'text-rose-800'}`}>
          {lesson.score}
        </div>
      </div>

      {!isHealthy && lesson.missing_elements.length > 0 && (
        <div className="mb-4">
          <p className="text-xs font-semibold text-rose-800 mb-1">Missing Elements</p>
          <p className="text-xs text-rose-900 font-mono">
            {lesson.missing_elements.join(' · ')}
          </p>
        </div>
      )}

      <div className={`flex items-center gap-2 mt-4 pt-4 border-t ${isHealthy ? 'border-[#D4E2DA]' : 'border-rose-200'}`}>
        {isHealthy ? (
          <div className="flex items-center gap-2 text-[#133E30] text-xs font-semibold w-full justify-center py-1.5">
            <CheckCircle2 className="w-4 h-4" /> Ready for Pilot
          </div>
        ) : (
          <>
            <button 
              onClick={() => onRepair(lesson)}
              className="flex-1 bg-[#133E30] hover:bg-[#1A5240] text-white py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Wrench className="w-3.5 h-3.5" /> AI Repair
            </button>
            <button 
              onClick={() => onArchive(lesson)}
              className="px-3 bg-white hover:bg-[#EFF4F0] border border-[#DEE3D8] text-[#3C544B] py-2 rounded-xl text-xs font-semibold transition-colors"
              title="Archive Lesson"
            >
              <Archive className="w-3.5 h-3.5" />
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default LessonHealthCard;
