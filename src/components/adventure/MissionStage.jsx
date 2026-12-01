import React, { useState } from "react";
import BlockRenderer from "../lesson/BlockRenderer";
import { MascotGuide } from "./MascotGuide";
import { MissionComplete } from "./MissionComplete";
import { getOtanTip, getOtanDialogue, calculateAdventureReward } from "../../lib/adventureEngine";
import { replaceStudentVariables } from "@/lib/personalize";
import { ArrowLeft, CheckCircle } from "lucide-react";

/**
 * MissionStage Component
 * 
 * Manages the execution loop for a single adventure mission.
 * Reuses BlockRenderer for rendering content blocks.
 * 
 * @param {Object} props
 * @param {Object} props.mission - Current mission object
 * @param {Function} props.onComplete - Callback when mission is cleared
 * @param {Function} props.onBackToMap - Callback to return to quest map
 * @param {string} props.studentName - Student name for personalization
 * @param {React.ReactNode} props.quizComponent - Optional quiz component for CHALLENGE stage
 */
export function MissionStage({
  mission,
  onComplete,
  onBackToMap,
  studentName = "Pengembara",
  completedBlockIds = [],
  onBlockComplete,
  isSpeaking = false,
  onSpeak,
  quizComponent
}) {
  const [showRewardModal, setShowRewardModal] = useState(false);
  const [earnedRewards, setEarnedRewards] = useState({ xp: 0, coins: 0 });
  const [counsel, setCounsel] = useState(() => {
    const startDialogue = getOtanDialogue("MISSION_START", studentName);
    return {
      message: startDialogue.message || getOtanTip(mission?.stage, "start"),
      emotion: startDialogue.emotion || "excited"
    };
  });

  if (!mission) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-[#DEE3D8] text-[#586D65]">
        Pilih misi daripada Peta Kembara untuk memulakan.
      </div>
    );
  }

  const stageName = mission.stage || "DISCOVER";
  const blocks = mission.blocks || [];
  const isChallenge = stageName === "CHALLENGE";

  const handleStageSuccess = () => {
    const rewards = calculateAdventureReward(mission, true);
    setEarnedRewards(rewards);
    const completeDialogue = getOtanDialogue("MISSION_COMPLETE", studentName);
    setCounsel({
      message: completeDialogue.message,
      emotion: completeDialogue.emotion
    });
    setShowRewardModal(true);

    if (onComplete) {
      onComplete(mission, rewards);
    }
  };

  const handleHintRequest = () => {
    const hintDialogue = getOtanDialogue("HINT_REQUEST", studentName);
    setCounsel({
      message: hintDialogue.message,
      emotion: hintDialogue.emotion
    });
  };

  return (
    <div className="w-full space-y-6 text-[#10261F]">
      {/* Stage Header Navigation */}
      <div className="flex items-center justify-between bg-white border border-[#DEE3D8] px-4 py-3 rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)] gap-4">
        <button
          onClick={onBackToMap}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F7F8F4] hover:bg-[#EFF4F0] text-[#133E30] text-xs font-semibold rounded-xl border border-[#DEE3D8] transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Peta Kembara</span>
        </button>

        <div className="flex items-center gap-2 text-xs min-w-0">
          <span className="font-semibold text-[#B45309] whitespace-nowrap">
            {stageName}
          </span>
          <span className="text-[#586D65] hidden sm:inline" aria-hidden="true">·</span>
          <span className="font-medium text-[#3C544B] hidden sm:inline truncate">
            {replaceStudentVariables(mission.title || "", studentName)}
          </span>
        </div>
      </div>

      {/* Otan Guidance Callout */}
      <MascotGuide
        message={counsel.message}
        emotion={counsel.emotion}
        studentName={studentName}
        onRequestHint={handleHintRequest}
      />

      {/* Main Content Area */}
      <div className="bg-white border border-[#DEE3D8] rounded-2xl p-4 sm:p-6 shadow-[0_1px_2px_rgba(16,38,31,0.04)] relative min-h-[400px]">
        {isChallenge ? (
          /* Boss Challenge Quiz View */
          <div className="space-y-6">
            <div className="border-b border-[#DEE3D8] pb-4 flex items-center justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-[#B45309] block">
                  Misi Kejuaraan Boss
                </span>
                <h2 className="font-heading text-lg font-bold text-[#10261F]">
                  {replaceStudentVariables(mission.title || "", studentName)}
                </h2>
              </div>
              <span className="text-xs font-semibold text-[#133E30] tabular-metric shrink-0">
                +{mission.reward?.xp || 150} XP
              </span>
            </div>

            {quizComponent || (
              <div className="p-6 bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl text-center space-y-4">
                <p className="text-sm font-medium text-[#3C544B]">
                  Misi Kejuaraan sedia ditewaskan. Selesaikan soalan kuiz untuk memperoleh lencana kejuaraan.
                </p>
                <button
                  onClick={handleStageSuccess}
                  className="px-6 py-3 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-sm rounded-xl transition-colors whitespace-nowrap"
                >
                  Selesaikan Cabaran Boss
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Normal Blocks View (Reusing BlockRenderer) */
          <div className="space-y-6">
            {blocks.map((block) => (
              <div key={block.id || block.title} className="space-y-4">
                <BlockRenderer
                  block={block}
                  studentName={studentName}
                  isSpeaking={isSpeaking}
                  onSpeak={onSpeak}
                  isCompleted={completedBlockIds.includes(block.id)}
                  onComplete={() => {
                    if (onBlockComplete) {
                      onBlockComplete(block.id, block.block_type);
                    }
                  }}
                />
              </div>
            ))}

            {/* Action Footer Button */}
            <div className="pt-6 border-t border-[#DEE3D8] flex flex-col sm:flex-row items-center justify-between gap-4">
              <span className="text-xs font-medium text-[#586D65]">
                Tekan selesai setelah membaca atau menyiapkan latihan ini.
              </span>

              <button
                onClick={handleStageSuccess}
                className="w-full sm:w-auto px-6 py-3 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Selesai Misi Ini</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Mission Reward Modal Overlay */}
      {showRewardModal && (
        <MissionComplete
          mission={mission}
          reward={earnedRewards}
          badge={mission.reward?.badge}
          studentName={studentName}
          onContinue={() => {
            setShowRewardModal(false);
            if (onBackToMap) onBackToMap();
          }}
        />
      )}
    </div>
  );
}
