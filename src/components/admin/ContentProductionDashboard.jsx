import React, { useState, useEffect } from 'react';
import { getContentInventory } from '../../services/contentProductionService';
import BatchGenerationRunner from './BatchGenerationRunner';
import { Factory, BookOpen, Layers, CheckSquare, AlertTriangle } from 'lucide-react';

const ContentProductionDashboard = () => {
  const [inventory, setInventory] = useState(null);

  const fetchInventory = async () => {
    const data = await getContentInventory();
    setInventory(data);
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  if (!inventory) return null;

  return (
    <div className="min-h-screen bg-[#F7F8F4] text-[#10261F] p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 mb-6 pb-4 border-b border-[#DEE3D8]">
          <div>
            <h1 className="text-3xl font-heading font-bold text-[#10261F] flex items-center gap-3">
              <Factory className="w-7 h-7 text-[#133E30]" /> Content Production
            </h1>
            <p className="text-[#586D65] mt-1">Executing automated generation batches for the Resource Library.</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-heading font-bold text-[#133E30] tabular-metric">{inventory.coveragePercentage}%</div>
            <div className="text-xs font-semibold text-[#586D65]">Curriculum Coverage</div>
          </div>
        </div>

        {/* Global Inventory Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white border border-[#DEE3D8] p-4 rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
            <Layers className="w-4 h-4 text-[#586D65] mb-2" />
            <div className="text-2xl font-heading font-bold text-[#10261F] tabular-metric">{inventory.totalSps}</div>
            <div className="text-xs text-[#586D65] font-semibold mt-1">Total SP</div>
          </div>
          <div className="bg-[#EDF4F0] border border-[#D4E2DA] p-4 rounded-2xl">
            <BookOpen className="w-4 h-4 text-[#133E30] mb-2" />
            <div className="text-2xl font-heading font-bold text-[#133E30] tabular-metric">{inventory.existingLessons}</div>
            <div className="text-xs text-[#3C544B] font-semibold mt-1">Live Lessons</div>
          </div>
          <div className="bg-rose-50 border border-rose-200 p-4 rounded-2xl">
            <AlertTriangle className="w-4 h-4 text-rose-700 mb-2" />
            <div className="text-2xl font-heading font-bold text-rose-800 tabular-metric">{inventory.missingLessons}</div>
            <div className="text-xs text-rose-700 font-semibold mt-1">Missing Lessons</div>
          </div>
          <div className="bg-white border border-[#DEE3D8] p-4 rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
            <CheckSquare className="w-4 h-4 text-[#133E30] mb-2" />
            <div className="text-2xl font-heading font-bold text-[#133E30]">Strict</div>
            <div className="text-xs text-[#586D65] font-semibold mt-1">Assessment Link Check</div>
          </div>
        </div>

        {/* Main Operational Area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <BatchGenerationRunner onBatchUpdate={fetchInventory} />
          </div>
          
          <div className="space-y-6">
            <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
              <h3 className="text-lg font-heading font-bold text-[#10261F] mb-4">Production Rules</h3>
              <ul className="space-y-3 text-sm text-[#3C544B] list-disc list-inside">
                <li>
                  All generated lessons must include a structural mapping to an active <strong className="text-[#10261F]">quiz_id</strong>.
                </li>
                <li>
                  Quizzes must contain a minimum of 5 questions and a predefined <strong className="text-[#10261F]">mastery_threshold</strong>.
                </li>
                <li>
                  Lessons that fail to link assessments during the <span className="font-mono text-xs">QUALITY_CHECK</span> stage will be immediately flagged as <strong className="text-rose-700">REJECTED</strong>.
                </li>
              </ul>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ContentProductionDashboard;
