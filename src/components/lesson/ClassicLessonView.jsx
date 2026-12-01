import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, BookOpen, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import LessonProgress from "@/components/lesson/LessonProgress";
import BlockRenderer from "@/components/lesson/BlockRenderer";

/**
 * ClassicLessonView
 * 
 * Preserves the traditional tab-based LMS lesson view for StudyQuest.
 */
export default function ClassicLessonView({
  sortedBlocks = [],
  primaryAssessment,
  topicId,
  studentName = "Pengembara",
  completedBlockIds = [],
  onBlockComplete,
  progressState,
  activeTab,
  setActiveTab,
  handleStageComplete,
  handleSpeech,
  isSpeaking,
  navigate
}) {
  return (
    <div className="space-y-6 text-[#10261F]">
      {/* DYNAMIC STAGE NAVIGATION BAR */}
      <div className="bg-white border border-[#DEE3D8] rounded-2xl p-1.5 flex items-center gap-1 overflow-x-auto shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
        <button
          onClick={() => setActiveTab("map")}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
            activeTab === "map" ? "bg-[#133E30] text-white" : "text-[#586D65] hover:bg-[#EFF4F0] hover:text-[#10261F]"
          }`}
        >
          <MapPin className="w-3.5 h-3.5" />
          <span>Peta</span>
        </button>

        {sortedBlocks.map((block) => (
          <button
            key={block.id}
            onClick={() => setActiveTab(block.id)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === block.id ? "bg-[#133E30] text-white" : "text-[#586D65] hover:bg-[#EFF4F0] hover:text-[#10261F]"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{block.title || block.block_type}</span>
          </button>
        ))}

        <button
          onClick={() => setActiveTab("quiz")}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
            activeTab === "quiz" ? "bg-[#133E30] text-white" : "text-[#586D65] hover:bg-[#EFF4F0] hover:text-[#10261F]"
          }`}
        >
          <Trophy className="w-3.5 h-3.5" />
          <span>Ujian</span>
        </button>
      </div>

      {/* CONTENT DYNAMIC STAGES */}
      <AnimatePresence mode="wait">
        {/* MAP ROADMAP STAGE */}
        {activeTab === "map" && (
          <motion.div key="map" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <LessonProgress
              steps={{
                video: progressState.video_completed,
                lesson: progressState.lesson_completed,
                flashcard: progressState.flashcard_completed,
                mindmap: progressState.mindmap_completed,
                games: progressState.games_completed,
                quiz: progressState.quiz_completed
              }}
              onStepClick={(key) => {
                const targetBlock = sortedBlocks.find(b => (b.block_type || "").toLowerCase().replace(/_/g, "").includes(key.replace(/_/g, "")));
                if (targetBlock) setActiveTab(targetBlock.id);
                else if (key === "quiz") setActiveTab("quiz");
              }}
            />
          </motion.div>
        )}

        {/* DYNAMIC CONTENT BLOCK STAGES VIA BLOCKRENDERER */}
        {sortedBlocks.map((block) => {
          if (activeTab !== block.id) return null;
          return (
            <motion.div key={block.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-2xl p-6 border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)] space-y-4">
              <BlockRenderer
                block={block}
                studentName={studentName}
                isSpeaking={isSpeaking}
                onSpeak={handleSpeech}
                isCompleted={completedBlockIds.includes(block.id)}
                onComplete={() => {
                  if (onBlockComplete) {
                    onBlockComplete(block.id, block.block_type);
                  } else if (handleStageComplete) {
                    handleStageComplete((block.block_type || "").toLowerCase(), 15);
                  }
                }}
              />
            </motion.div>
          );
        })}

        {/* QUIZ ASSESSMENT STAGE */}
        {activeTab === "quiz" && (
          <motion.div key="quiz" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-[#133E30] border border-[#1E5845] rounded-2xl p-8 text-white shadow-sm text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center mx-auto">
              <Trophy className="w-7 h-7 text-[#FBBF24]" />
            </div>
            <h3 className="font-heading text-xl font-bold text-white">Ujian Kemahiran Boss</h3>
            <p className="text-sm text-[#D6E5DD]">Jawab soalan penilaian untuk melengkapkan modul ini.</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md mx-auto pt-2">
              <Button
                onClick={() => navigate(`/quiz/${topicId || primaryAssessment?.id}?topic=${topicId || ''}&limit=10&mode=practice`)}
                className="bg-white hover:bg-[#EFF4F0] text-[#133E30] font-semibold text-xs py-3 rounded-xl whitespace-nowrap"
              >
                Latihan (10 Soalan)
              </Button>
              <Button
                onClick={() => navigate(`/quiz/${topicId || primaryAssessment?.id}?topic=${topicId || ''}&limit=20&mode=mastery`)}
                className="bg-[#F59E0B] hover:bg-[#D97706] text-[#10261F] font-semibold text-xs py-3 rounded-xl whitespace-nowrap"
              >
                Ujian Mahir (20 Soalan)
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
