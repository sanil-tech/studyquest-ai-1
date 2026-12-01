import React, { useState, useEffect } from 'react';
import { getBatchConfig, getBatchStatus, processSp } from '../../services/contentProductionService';
import { PlayCircle, Loader2, CheckCircle2, AlertCircle, Clock, Save, FileText } from 'lucide-react';

const BatchGenerationRunner = ({ onBatchUpdate }) => {
  const [config, setConfig] = useState(null);
  const [batchItems, setBatchItems] = useState([]);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    setConfig(getBatchConfig());
    getBatchStatus().then(setBatchItems);
  }, []);

  const getStatusStyle = (status) => {
    switch (status) {
      case 'RESOURCE_LIBRARY': return { color: 'text-[#133E30]', icon: <Save className="w-4 h-4" /> };
      case 'APPROVED': return { color: 'text-[#133E30]', icon: <CheckCircle2 className="w-4 h-4" /> };
      case 'QUALITY_CHECK': return { color: 'text-amber-800', icon: <Clock className="w-4 h-4" /> };
      case 'GENERATING': return { color: 'text-amber-800', icon: <Loader2 className="w-4 h-4 animate-spin" /> };
      case 'REJECTED': return { color: 'text-rose-700', icon: <AlertCircle className="w-4 h-4" /> };
      default: return { color: 'text-[#637870]', icon: <FileText className="w-4 h-4" /> };
    }
  };

  const handleRunBatch = async () => {
    if (isRunning) return;
    setIsRunning(true);
    
    // Simple recursive runner to push items through the pipeline
    const runCycle = async () => {
      let currentItems = await getBatchStatus();
      setBatchItems(currentItems);
      onBatchUpdate();
      
      const pendingItems = currentItems.filter(item => 
        ['MISSING', 'GENERATING', 'QUALITY_CHECK', 'APPROVED'].includes(item.status)
      );

      if (pendingItems.length > 0) {
        // Process one step for the first pending item
        await processSp(pendingItems[0].sp_code);
        setTimeout(runCycle, 1000); // 1s delay for visual effect
      } else {
        setIsRunning(false);
      }
    };
    
    runCycle();
  };

  if (!config) return null;

  const isAllDone = batchItems.every(i => i.status === 'RESOURCE_LIBRARY' || i.status === 'REJECTED');

  return (
    <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
        <div>
          <h3 className="text-lg font-heading font-bold text-[#10261F] flex items-center gap-2">
            <PlayCircle className="w-5 h-5 text-[#133E30]" /> Batch Runner
          </h3>
          <p className="text-sm text-[#586D65]">Executing {config.batch_id} ({config.subject} {config.year})</p>
        </div>
        <button
          onClick={handleRunBatch}
          disabled={isRunning || isAllDone}
          className={`px-5 py-2.5 rounded-xl font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 ${
            isRunning 
              ? 'bg-[#133E30]/70 text-white cursor-wait' 
              : isAllDone
                ? 'bg-[#EAEFE7] text-[#637870] cursor-not-allowed'
                : 'bg-[#133E30] hover:bg-[#1A5240] text-white'
          }`}
        >
          {isRunning ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</> : <><PlayCircle className="w-4 h-4" /> Start Pipeline</>}
        </button>
      </div>

      <div className="space-y-3">
        {batchItems.map(item => {
          const style = getStatusStyle(item.status);
          return (
            <div key={item.sp_code} className="bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl p-4 flex justify-between items-center gap-4 transition-colors hover:border-[#C2CCC0]">
              <div>
                <div className="flex items-center gap-2 mb-1 text-xs text-[#586D65] tabular-metric">
                  <span className="font-semibold text-[#133E30]">
                    SP {item.sp_code}
                  </span>
                  {item.lesson_id && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-[#637870]">{item.lesson_id}</span>
                    </>
                  )}
                </div>
                <div className="text-sm font-semibold text-[#10261F]">{item.topic}</div>
              </div>
              
              <div className={`flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${style.color}`}>
                {style.icon}
                <span>{item.status.replace('_', ' ')}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default BatchGenerationRunner;
