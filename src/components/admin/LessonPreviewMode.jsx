import React from 'react';
import { Eye, ArrowRight, FileQuestion, HelpCircle, Gamepad2 } from 'lucide-react';

const LessonPreviewMode = ({ lesson }) => {
  if (!lesson) return null;

  return (
    <div className="bg-white border border-[#DEE3D8] rounded-2xl overflow-hidden flex flex-col h-full shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <div className="p-4 bg-[#F7F8F4] border-b border-[#DEE3D8] flex justify-between items-center shrink-0">
        <h3 className="text-[#10261F] font-heading font-bold flex items-center gap-2">
          <Eye className="w-5 h-5 text-[#133E30]" /> Student View Simulation
        </h3>
        <span className="text-xs text-[#133E30] font-semibold">
          Preview Mode
        </span>
      </div>

      <div className="p-6 flex-1 flex flex-col bg-white overflow-y-auto">
        <div className="max-w-2xl mx-auto w-full space-y-8">
          
          {/* Mock Header */}
          <div className="text-center">
            <div className="text-xs font-semibold text-[#586D65] mb-3">
              SP {lesson.sp_code} · {lesson.topic}
            </div>
            <h2 className="text-3xl font-heading font-bold text-[#10261F] leading-tight">
              Mari Belajar {lesson.topic}!
            </h2>
          </div>

          {/* Mock Widget Area */}
          <div className="aspect-video bg-[#F7F8F4] border border-[#DEE3D8] rounded-2xl flex flex-col items-center justify-center text-[#586D65]">
            <Gamepad2 className="w-16 h-16 mb-4 text-[#8C9E96]" />
            <p className="font-semibold text-[#10261F]">Interactive Widget Placeholder</p>
            <p className="text-xs mt-2">Test animations, drag/drop, and responsiveness here.</p>
          </div>

          {/* Mock Concept Box */}
          <div className="bg-[#EDF4F0] border border-[#D4E2DA] p-6 rounded-2xl">
            <h4 className="text-[#133E30] font-heading font-bold flex items-center gap-2 mb-3">
              <FileQuestion className="w-4 h-4" /> Konsep Utama
            </h4>
            <div className="h-3.5 bg-[#D4E2DA] rounded w-full mb-3" />
            <div className="h-3.5 bg-[#D4E2DA] rounded w-5/6 mb-3" />
            <div className="h-3.5 bg-[#D4E2DA] rounded w-4/6" />
          </div>

          {/* AI Tutor Simulation */}
          <div className="flex gap-4 p-4 border border-[#DEE3D8] bg-[#F7F8F4] rounded-2xl relative">
            <div className="w-10 h-10 bg-[#133E30] rounded-full flex items-center justify-center shrink-0">
              <HelpCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="font-bold text-[#133E30] mb-1">Cikgu AI</div>
              <p className="text-sm text-[#3C544B]">Simulate making a mistake to see if Cikgu AI provides a conceptual hint or a direct answer. (Hint should be conceptual!)</p>
            </div>
          </div>

        </div>
      </div>

      <div className="p-4 bg-[#F7F8F4] border-t border-[#DEE3D8] flex justify-between items-center shrink-0">
        <button className="text-[#586D65] hover:text-[#10261F] text-sm font-semibold transition-colors whitespace-nowrap">
          Exit Preview
        </button>
        <button className="bg-[#133E30] hover:bg-[#1A5240] text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap">
          Next Section <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default LessonPreviewMode;
