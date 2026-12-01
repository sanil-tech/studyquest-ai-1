import React, { useState, useEffect } from 'react';
import { getReviewQueue, markAsGoldTemplate } from '../../services/lessonReviewService';
import LessonPreviewMode from './LessonPreviewMode';
import LessonQualityScoreCard from './LessonQualityScoreCard';
import { Medal, Star, AlertTriangle, ShieldCheck, ArrowRightCircle } from 'lucide-react';

const GoldStandardManager = () => {
  const [queue, setQueue] = useState([]);
  const [activeLesson, setActiveLesson] = useState(null);

  const fetchQueue = async () => {
    const data = await getReviewQueue();
    setQueue(data);
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  const handleScoreComplete = (evaluatedLesson) => {
    setQueue(prev => prev.map(l => l.id === evaluatedLesson.id ? evaluatedLesson : l));
    setActiveLesson(evaluatedLesson); // Keep it active to show the result
  };

  const handlePromoteGold = async (id) => {
    await markAsGoldTemplate(id);
    await fetchQueue();
    setActiveLesson(null); // Clear after promotion
  };

  const renderStatus = (lesson) => {
    switch(lesson.status) {
      case 'GOLD_CANDIDATE': return <span className="text-amber-800 text-xs font-semibold tabular-metric">Gold Candidate ({lesson.finalScore})</span>;
      case 'APPROVED_AS_TEMPLATE': return <span className="text-[#133E30] text-xs font-semibold">Gold Template Active</span>;
      case 'APPROVED': return <span className="text-[#133E30] text-xs font-semibold tabular-metric">Approved ({lesson.finalScore})</span>;
      case 'REPAIR_REQUIRED': return <span className="text-rose-700 text-xs font-semibold tabular-metric">Repair Required ({lesson.finalScore})</span>;
      default: return <span className="text-[#637870] text-xs font-semibold">Unscored</span>;
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8F4] text-[#10261F] p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="pb-4 border-b border-[#DEE3D8]">
          <h1 className="text-3xl font-heading font-bold text-[#10261F] flex items-center gap-3">
            <Medal className="w-7 h-7 text-amber-600" /> Gold Standard Validation
          </h1>
          <p className="text-[#586D65] mt-1">Reviewing Batch 001 to establish structural templates for the AI Content Engine.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:h-[800px]">
          
          {/* Left: Review Queue */}
          <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 flex flex-col h-full shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
            <h3 className="text-lg font-heading font-bold text-[#10261F] flex items-center gap-2 mb-6">
              <ShieldCheck className="w-5 h-5 text-[#133E30]" /> Pending Review
            </h3>
            
            <div className="flex-1 overflow-y-auto space-y-3 pr-2">
              {queue.map(lesson => (
                <button
                  key={lesson.id}
                  onClick={() => setActiveLesson(lesson)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors ${
                    activeLesson?.id === lesson.id 
                      ? 'bg-[#EDF4F0] border-[#133E30]' 
                      : 'bg-[#F7F8F4] border-[#DEE3D8] hover:border-[#C2CCC0]'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2 mb-1.5">
                    <div className="font-semibold text-[#10261F] text-sm">{lesson.topic}</div>
                    <div className="text-xs text-[#637870] font-mono tabular-metric">{lesson.id}</div>
                  </div>
                  <div>
                    {renderStatus(lesson)}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Middle: Preview / Score result */}
          <div className="flex flex-col h-full">
            {activeLesson ? (
              activeLesson.status === 'GOLD_CANDIDATE' ? (
                <div className="bg-[#133E30] border border-[#1E5845] rounded-2xl p-8 flex flex-col items-center justify-center h-full text-center text-white">
                  <Star className="w-16 h-16 text-amber-300 mb-5" />
                  <h2 className="text-3xl font-heading font-bold text-white mb-2 tabular-metric">Score: {activeLesson.finalScore}</h2>
                  <p className="text-[#D6E5DD] mb-8 max-w-sm text-sm">This lesson exhibits exceptional pedagogical structure. Promote it to a Gold Template to train the AI Content Engine for future batches.</p>
                  
                  <button 
                    onClick={() => handlePromoteGold(activeLesson.id)}
                    className="bg-amber-500 hover:bg-amber-400 text-[#10261F] px-6 py-3 rounded-xl font-semibold whitespace-nowrap transition-colors"
                  >
                    Promote to Gold Template
                  </button>
                </div>
              ) : activeLesson.status === 'REPAIR_REQUIRED' ? (
                <div className="bg-rose-50 border border-rose-200 rounded-2xl p-8 flex flex-col items-center justify-center h-full text-center">
                  <AlertTriangle className="w-14 h-14 text-rose-700 mb-4" />
                  <h2 className="text-2xl font-heading font-bold text-rose-900 mb-2 tabular-metric">Score: {activeLesson.finalScore}</h2>
                  <p className="text-rose-800 text-sm">Failed quality gates. Sent back to the Content Factory for automatic repair.</p>
                </div>
              ) : activeLesson.status === 'APPROVED_AS_TEMPLATE' ? (
                <div className="bg-[#EDF4F0] border border-[#D4E2DA] rounded-2xl p-8 flex flex-col items-center justify-center h-full text-center">
                  <Medal className="w-14 h-14 text-[#133E30] mb-4" />
                  <h2 className="text-2xl font-heading font-bold text-[#10261F] mb-2">Template Active</h2>
                  <p className="text-[#3C544B] text-sm">The AI Content Engine is now using this structure for future generation.</p>
                </div>
              ) : (
                <LessonPreviewMode lesson={activeLesson} />
              )
            ) : (
              <div className="bg-white border border-[#DEE3D8] rounded-2xl p-8 flex flex-col items-center justify-center h-full text-center">
                <ArrowRightCircle className="w-10 h-10 text-[#637870] mb-3" />
                <p className="text-[#586D65] font-medium text-sm">Select a lesson from the queue to review and score.</p>
              </div>
            )}
          </div>

          {/* Right: Score Card */}
          <div className="h-full">
             {activeLesson && activeLesson.status === 'PENDING_REVIEW' ? (
               <LessonQualityScoreCard lesson={activeLesson} onScoreComplete={handleScoreComplete} />
             ) : (
               <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 h-full flex items-center justify-center">
                 <p className="text-[#586D65] text-sm text-center">Scorecard locked.<br/>Select an unscored lesson.</p>
               </div>
             )}
          </div>

        </div>

      </div>
    </div>
  );
};

export default GoldStandardManager;
