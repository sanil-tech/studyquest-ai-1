import React, { useState, useEffect } from 'react';
import { getMissingSps, triggerGeneration } from '../../services/contentFactoryService';
import { Bot, Zap, Loader2 } from 'lucide-react';

const LessonGenerationQueue = ({ onGenerateComplete }) => {
  const [missingSps, setMissingSps] = useState([]);
  const [generatingCode, setGeneratingCode] = useState(null);

  const fetchQueue = async () => {
    const data = await getMissingSps();
    setMissingSps(data);
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  const handleGenerate = async (spCode) => {
    setGeneratingCode(spCode);
    try {
      await triggerGeneration(spCode);
      await fetchQueue();
      if (onGenerateComplete) {
        onGenerateComplete();
      }
    } catch (e) {
      console.error(e);
    }
    setGeneratingCode(null);
  };

  return (
    <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <h3 className="text-lg font-heading font-bold text-[#10261F] flex items-center gap-2 mb-6">
        <Bot className="w-5 h-5 text-[#133E30]" /> AI Generation Queue
      </h3>

      <div className="space-y-3">
        {missingSps.length === 0 ? (
          <p className="text-[#586D65] text-sm">No missing SPs detected. Curriculum fully covered.</p>
        ) : (
          missingSps.map(sp => (
            <div key={sp.sp_code} className="bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl p-4 flex justify-between items-center gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1 text-xs">
                  <span className="font-semibold text-rose-700">
                    Missing: {sp.sp_code}
                  </span>
                  <span aria-hidden="true" className="text-[#8C9E96]">·</span>
                  <span className="text-[#586D65] font-medium">{sp.subject} - {sp.year}</span>
                </div>
                <div className="text-sm font-bold text-[#10261F]">{sp.topic}</div>
              </div>
              
              <button
                onClick={() => handleGenerate(sp.sp_code)}
                disabled={generatingCode !== null}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  generatingCode === sp.sp_code
                    ? 'bg-[#133E30]/80 text-white cursor-wait'
                    : generatingCode !== null
                    ? 'bg-[#EAEFE7] text-[#637870] cursor-not-allowed'
                    : 'bg-[#133E30] hover:bg-[#1A5240] text-white'
                }`}
              >
                {generatingCode === sp.sp_code ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Generating...</>
                ) : (
                  <><Zap className="w-4 h-4" /> Auto-Generate</>
                )}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default LessonGenerationQueue;
