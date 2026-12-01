import React, { useState, useEffect } from 'react';
import { getApprovalQueue, approveLesson } from '../../services/contentFactoryService';
import { CheckSquare, ShieldCheck, Loader2 } from 'lucide-react';

const LessonApprovalQueue = ({ onApproveComplete, triggerRefresh }) => {
  const [approvalQueue, setApprovalQueue] = useState([]);
  const [approvingId, setApprovingId] = useState(null);

  const fetchQueue = async () => {
    const data = await getApprovalQueue();
    setApprovalQueue(data);
  };

  useEffect(() => {
    fetchQueue();
  }, [triggerRefresh]);

  const handleApprove = async (id) => {
    setApprovingId(id);
    try {
      await approveLesson(id);
      await fetchQueue();
      if (onApproveComplete) {
        onApproveComplete();
      }
    } catch (e) {
      console.error(e);
    }
    setApprovingId(null);
  };

  return (
    <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <h3 className="text-lg font-heading font-bold text-[#10261F] flex items-center gap-2 mb-6">
        <CheckSquare className="w-5 h-5 text-[#133E30]" /> QA Approval Queue
      </h3>

      <div className="space-y-3">
        {approvalQueue.length === 0 ? (
          <p className="text-[#586D65] text-sm">No generated lessons pending review.</p>
        ) : (
          approvalQueue.map(lesson => (
            <div key={lesson.id} className="bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl p-4">
              <div className="flex justify-between items-start gap-4 mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1 text-xs">
                    <span className="font-semibold text-[#133E30]">
                      SP {lesson.sp_code}
                    </span>
                    <span aria-hidden="true" className="text-[#8C9E96]">·</span>
                    <span className="text-[#586D65] font-mono tabular-metric">{lesson.id}</span>
                  </div>
                  <div className="text-sm font-bold text-[#10261F]">{lesson.title}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xs font-semibold text-[#586D65]">Quality Scores</div>
                  <div className="flex items-center justify-end gap-2 mt-1 text-xs text-[#3C544B] tabular-metric">
                    <span>Align: {lesson.scores.alignment}</span>
                    <span aria-hidden="true" className="text-[#8C9E96]">·</span>
                    <span>Ped: {lesson.scores.pedagogy}</span>
                  </div>
                </div>
              </div>
              
              <button
                onClick={() => handleApprove(lesson.id)}
                disabled={approvingId !== null}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center gap-2 whitespace-nowrap ${
                  approvingId === lesson.id
                    ? 'bg-[#133E30]/80 text-white cursor-wait'
                    : approvingId !== null
                    ? 'bg-[#EAEFE7] text-[#637870] cursor-not-allowed'
                    : 'bg-[#133E30] hover:bg-[#1A5240] text-white'
                }`}
              >
                {approvingId === lesson.id ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Approving...</>
                ) : (
                  <><ShieldCheck className="w-4 h-4" /> Approve to Library</>
                )}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default LessonApprovalQueue;
