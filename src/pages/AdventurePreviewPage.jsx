// src/pages/AdventurePreviewPage.jsx
/**
 * StudyQuest Learning Adventure - Development Preview Sandbox
 * 
 * Safe test environment to validate:
 * Base44 package -> transformBlocksToMissions -> LessonAdventure -> AdventureMap -> MissionStage -> BlockRenderer
 */

import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { transformBlocksToMissions, calculateMissionProgress } from "@/lib/adventureEngine";
import { LessonAdventure } from "@/components/adventure/LessonAdventure";
import { ArrowLeft, Bug, Sparkles, RefreshCw, Layers } from "lucide-react";
import { Link } from "react-router-dom";

// Fallback Mock Lesson for offline/demo testing: Mathematics Year 1 - Nombor hingga 100
const MOCK_MATH_PACKAGE = {
  success: true,
  subject_display: "Matematik",
  subject: "math",
  topic: "Nombor hingga 100",
  lesson_title: "Nombor Hingga 100",
  lesson_description: "Bantu Otan menyelamatkan nombor-nombor yang hilang di Dunia Nombor!",
  content_blocks: [
    {
      id: "block-1",
      block_type: "VIDEO_EMBED",
      title: "🔥 Warm Up: Pengenalan Nombor 1-20",
      content_markdown: "Tonton video pengenalan nombor 1 hingga 20.",
      payload: {
        youtube_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        search_query: "nombor 1 hingga 20 matematik tahun 1"
      }
    },
    {
      id: "block-2",
      block_type: "TEXT_MARKDOWN",
      title: "🏗 Rumah Puluh dan Sa",
      content_markdown: "### Memahami Nilai Tempat: Puluh & Sa\n\nDalam nombor 46:\n- **4** ialah nilai **puluh** (40)\n- **6** ialah nilai **sa** (6)\n\n> **Petunjuk Otan:** Sentiasa lihat angka puluh terlebih dahulu apabila membandingkan nombor!",
      payload: {
        markdown: "### Memahami Nilai Tempat: Puluh & Sa\n\nDalam nombor 46:\n- **4** ialah nilai **puluh** (40)\n- **6** ialah nilai **sa** (6)"
      }
    },
    {
      id: "block-3",
      block_type: "MINDMAP",
      title: "🧠 Peta Minda Pengecaman Nombor",
      content_markdown: "Peta minda hubungan nombor dan nilai tempat.",
      payload: {
        branches: [
          { label: "Nombor 1-100", children: [{ label: "Nilai Tempat" }, { label: "Perbandingan" }] }
        ]
      }
    },
    {
      id: "block-4",
      block_type: "WORKSHEET",
      title: "📑 Lembaran Kerja Perbandingan Nombor",
      content_markdown: "Selesaikan latihan berikut:\n1. 46 lawan 64 (Mana lebih besar?)\n2. 85 lawan 58",
      payload: {
        markdown: "### Latihan Perbandingan Nombor\n\nTentukan simbol yang betul ( > , < , = ):\n1. 46 __ 64\n2. 85 __ 58"
      }
    }
  ],
  quiz: [
    {
      id: "q1",
      question: "Apakah nilai tempat bagi angka 7 dalam nombor 72?",
      options: ["Sa", "Puluh", "Ratus", "Ribu"],
      correctIndex: 1,
      explanation: "Angka 7 berada di kedudukan puluh, jadi nilainya ialah 70."
    }
  ]
};

export default function AdventurePreviewPage() {
  const [subjectId, setSubjectId] = useState("math");
  const [topicId, setTopicId] = useState("");
  const [packageData, setPackageData] = useState(MOCK_MATH_PACKAGE);
  const [loading, setLoading] = useState(false);
  const [completedBlockIds, setCompletedBlockIds] = useState([]);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [showDebug, setShowDebug] = useState(true);

  // Fetch package from Base44 backend if topicId is provided
  const fetchLivePackage = async () => {
    if (!topicId) {
      setPackageData(MOCK_MATH_PACKAGE);
      return;
    }

    setLoading(true);
    try {
      const res = await base44.functions.invoke("getLearningPackage", {
        topic_id: topicId,
        subject_id: subjectId
      });
      if (res.data?.success) {
        setPackageData(res.data);
      } else {
        console.warn("Using mock package as fallback.");
        setPackageData(MOCK_MATH_PACKAGE);
      }
    } catch (err) {
      console.error("Error fetching live package:", err);
      setPackageData(MOCK_MATH_PACKAGE);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLivePackage();
  }, [topicId, subjectId]);

  const contentBlocks = packageData?.content_blocks || [];
  const transformedAdventure = transformBlocksToMissions(contentBlocks, packageData);
  const progressStats = calculateMissionProgress(transformedAdventure, completedBlockIds, quizCompleted, 100);

  const handleCompleteBlock = (blockId) => {
    setCompletedBlockIds((prev) => Array.from(new Set([...prev, blockId])));
  };

  return (
    <div className="min-h-screen bg-[#F7F8F4] text-[#10261F] p-4 sm:p-8 space-y-6">
      {/* Top Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#DEE3D8] p-4 rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard"
            className="p-2 bg-[#F7F8F4] hover:bg-[#EFF4F0] text-[#3C544B] border border-[#DEE3D8] rounded-xl transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#B45309]">
              <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
              Sandbox Pratinjau Kembara
            </p>
            <h1 className="font-heading text-lg font-bold text-[#10261F]">
              StudyQuest Learning Adventure Sandbox
            </h1>
          </div>
        </div>

        {/* Action Controls & Debug Switch */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowDebug(!showDebug)}
            className={`px-3 py-2 text-xs font-semibold rounded-xl border flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              showDebug
                ? "bg-[#133E30] text-white border-[#133E30]"
                : "bg-white text-[#3C544B] border-[#DEE3D8] hover:bg-[#EFF4F0]"
            }`}
          >
            <Bug className="w-4 h-4" />
            Debug Mode
          </button>
          <button
            onClick={() => {
              setCompletedBlockIds([]);
              setQuizCompleted(false);
            }}
            className="px-3 py-2 bg-white hover:bg-[#EFF4F0] text-[#3C544B] text-xs font-semibold rounded-xl border border-[#DEE3D8] flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <RefreshCw className="w-4 h-4" />
            Reset Progress
          </button>
        </div>
      </div>

      {/* Debug Inspector Panel */}
      {showDebug && (
        <div className="bg-white border border-[#DEE3D8] rounded-2xl p-4 sm:p-6 space-y-4 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
          <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-3">
            <h2 className="text-sm font-bold text-[#10261F] uppercase tracking-wider flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#133E30]" /> Contract Debug Inspector
            </h2>
            <span className="text-xs font-medium text-[#586D65]">
              {packageData === MOCK_MATH_PACKAGE ? "Data Modul Simulasi (Math Y1)" : "Data Live Backend"}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="bg-[#F7F8F4] p-3 rounded-xl border border-[#DEE3D8]">
              <span className="text-[#586D65] font-semibold block">Raw Blocks Count</span>
              <span className="text-lg font-extrabold text-[#10261F] tabular-metric">{contentBlocks.length}</span>
            </div>
            <div className="bg-[#F7F8F4] p-3 rounded-xl border border-[#DEE3D8]">
              <span className="text-[#586D65] font-semibold block">Missions Generated</span>
              <span className="text-lg font-extrabold text-[#B45309] tabular-metric">{transformedAdventure.missions.length}</span>
            </div>
            <div className="bg-[#F7F8F4] p-3 rounded-xl border border-[#DEE3D8]">
              <span className="text-[#586D65] font-semibold block">Completed Blocks</span>
              <span className="text-lg font-extrabold text-emerald-700 tabular-metric">{completedBlockIds.length}</span>
            </div>
            <div className="bg-[#F7F8F4] p-3 rounded-xl border border-[#DEE3D8]">
              <span className="text-[#586D65] font-semibold block">Progress Mastered</span>
              <span className="text-lg font-extrabold text-[#133E30] tabular-metric">{progressStats.percent}%</span>
            </div>
          </div>

          {/* Quick Backend Live Fetch Selector */}
          <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
            <input
              type="text"
              placeholder="Masukkan Topic ID (cth: topic-math-1)"
              value={topicId}
              onChange={(e) => setTopicId(e.target.value)}
              className="w-full sm:w-64 px-3 py-2 bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl text-xs font-mono text-[#10261F] focus:outline-none focus:border-[#133E30]"
            />
            <button
              onClick={fetchLivePackage}
              disabled={loading}
              className="w-full sm:w-auto px-4 py-2 bg-[#133E30] hover:bg-[#1A5240] text-white text-xs font-semibold rounded-xl transition-colors"
            >
              {loading ? "Memuatkan..." : "Muat Live Backend"}
            </button>
          </div>
        </div>
      )}

      {/* Main Adventure Component Container */}
      <div className="max-w-5xl mx-auto">
        <LessonAdventure
          packageData={packageData}
          contentBlocks={contentBlocks}
          completedBlockIds={completedBlockIds}
          quizCompleted={quizCompleted}
          quizScore={quizCompleted ? 100 : 0}
          onCompleteBlock={handleCompleteBlock}
          studentName="Pengembara Muda"
          quizComponent={
            <div className="p-6 bg-white border border-[#DEE3D8] rounded-2xl text-center space-y-4">
              <h3 className="text-base font-bold text-[#10261F]">
                👑 Quiz Boss Challenge Sandbox
              </h3>
              <p className="text-xs text-[#586D65]">
                {packageData.quiz?.[0]?.question || "Berapakah 50 + 50?"}
              </p>
              <button
                onClick={() => setQuizCompleted(true)}
                className="px-6 py-2.5 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-xs rounded-xl transition-colors"
              >
                Mark Quiz Completed (100%)
              </button>
            </div>
          }
        />
      </div>
    </div>
  );
}
