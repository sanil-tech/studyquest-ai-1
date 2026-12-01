import React, { useState, useEffect } from 'react';
import { getRepairQueue, generateRepairInstruction } from '../../services/lessonAuditService';
import { Wrench, Terminal, Bot } from 'lucide-react';

const LessonRepairQueue = () => {
  const [queue, setQueue] = useState([]);
  const [selectedLesson, setSelectedLesson] = useState(null);

  useEffect(() => {
    getRepairQueue().then(setQueue);
  }, []);

  return (
    <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <h3 className="text-lg font-heading font-bold text-[#10261F] flex items-center gap-2 mb-6">
        <Wrench className="w-5 h-5 text-amber-600" /> AI Repair Queue
      </h3>
      
      <div className="space-y-3">
        {queue.length === 0 ? (
          <p className="text-[#586D65] text-sm">No lessons currently in repair queue.</p>
        ) : (
          queue.map(lesson => (
            <div key={lesson.id} className="bg-[#F7F8F4] border border-[#DEE3D8] p-4 rounded-xl">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-semibold text-amber-800">
                  SP {lesson.sp_code}
                </span>
                <button 
                  onClick={() => setSelectedLesson(selectedLesson?.id === lesson.id ? null : lesson)}
                  className="text-xs font-semibold text-[#133E30] hover:underline whitespace-nowrap"
                >
                  {selectedLesson?.id === lesson.id ? 'Close Prompt' : 'View AI Prompt'}
                </button>
              </div>
              <p className="text-sm font-medium text-[#10261F]">{lesson.title}</p>
              
              {selectedLesson?.id === lesson.id && (
                <div className="mt-4 bg-white border border-[#D4E2DA] rounded-xl p-3 relative overflow-hidden">
                  <div className="flex items-center gap-1.5 mb-2">
                    <Terminal className="w-3.5 h-3.5 text-[#133E30]" />
                    <span className="text-xs font-semibold text-[#133E30]">AI Content Engine Instructions</span>
                  </div>
                  <pre className="text-xs text-[#3C544B] font-mono whitespace-pre-wrap">
                    {generateRepairInstruction(lesson)}
                  </pre>
                  <button className="mt-3 w-full bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold py-2 px-4 rounded-xl text-xs transition-colors whitespace-nowrap flex items-center justify-center gap-1.5">
                    <Bot className="w-3.5 h-3.5" /> Send to Engine
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default LessonRepairQueue;
