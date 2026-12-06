// src/pages/LessonPage.jsx
import React, { useState, useEffect, useMemo, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { getActiveStudentId } from "@/lib/rewardSystem";
import { processReward } from "@/lib/rewardEngine";
import { personalize, resolveStudentName } from "@/lib/personalize";
import { useAuth } from "@/lib/AuthContext";
import { getChildSessionToken } from "@/lib/childSessionToken";
import { isExpectedPublishedVersion } from "@/lib/kenaliSifarStudentRoute";
import {
  Leaf,
  Loader2,
  ArrowLeft,
  Volume2,
  Star,
  Trophy
} from "lucide-react";
import confetti from "canvas-confetti";
import { motion, AnimatePresence } from "framer-motion";
import BlockRenderer, { bersihkanTeksUntukSuara } from "@/components/lesson/BlockRenderer";
import LessonShellRenderer from "@/components/lesson/LessonShellRenderer";
import { KENALI_SIFAR_STORY } from "@/lib/kenaliSifarStory";
import kenaliSifarStorybook from "@/assets/images/kenali-sifar-storybook.webp";
import { getSampleKSSRLesson } from "@/services/generateKSSRContent";
import { findCuratedMathYear1Lesson } from "@/data/kssr/matematikTahun1";
import AITutorPanel from "@/components/tutor/AITutorPanel";
import { initializeTutorContext } from "@/services/aiTutorService";
import { logTutorInteraction } from "@/services/database/tutorRepository";
import { speakAsTeacher, stopTeacherVoice } from "@/lib/teacherVoice";

// WORLD THEMES
const WORLD_THEMES = {
  default: {
    name: "Hutan Ilmu",
    mascotName: "Suku Penyu",
    emoji: "🐢",
    bgGradient: "bg-gradient-to-b from-indigo-950 via-blue-950 to-slate-950",
    cardBg: "bg-slate-900/90 border-blue-500/40 text-blue-100",
    accentColor: "bg-blue-500 hover:bg-blue-400 text-slate-950",
    badgeBg: "bg-blue-500/20 text-blue-300 border-blue-500/30"
  }
};

const V2_BLOCK_TYPES = new Set([
  "STORY_HOOK", "LEARNING_OBJECTIVE", "CONCEPT_CPA",
  "WORKED_EXAMPLE", "INTERACTIVE_PRACTICE", "KNOWLEDGE_CHECK",
  "KEY_TAKEAWAY", "MISSION_COMPLETE"
]);

export default function LessonPage() {
  const { subjectId, topicId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const isDraftPreview = searchParams.get("preview") === "true";
  const isPublishedPreview = searchParams.get("published_preview") === "1";
  const isPreviewMode = isDraftPreview || isPublishedPreview;
  const previewVersionId = searchParams.get("lesson_version_id") || searchParams.get("versionId");
  const devSample = searchParams.get("devSample");
  const isKenaliSifarRoute = searchParams.get("module") === "kenali-sifar";

  const [packageData, setPackageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null); // captures API-level errors
  const [retryCount, setRetryCount] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  // New Mission Studio State
  const [currentBlockIndex, setCurrentBlockIndex] = useState(0);
  const [floatingXp, setFloatingXp] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [progressSaveError, setProgressSaveError] = useState(null);
  const savingQAScore = useRef(false);

  // AI Tutor State
  const [tutorContext, setTutorContext] = useState(null);
  const [tutorVisible, setTutorVisible] = useState(false);
  const [currentMistakeType, setCurrentMistakeType] = useState(null);

  const storageKey = useMemo(() => `studyquest_completed_blocks_${topicId || subjectId || 'default'}${isKenaliSifarRoute ? `_${previewVersionId || 'kenali-sifar'}` : ''}`, [topicId, subjectId, isKenaliSifarRoute, previewVersionId]);

  const [completedBlockIds, setCompletedBlockIds] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [progressState, setProgressState] = useState({
    xp_earned: 0
  });

  // Fetch unified Learning Package
  useEffect(() => {
    let isMounted = true;
    const loadPackage = async () => {
      try {
        setLoading(true);

        if (devSample && !isKenaliSifarRoute) {
          const sampleData = getSampleKSSRLesson(devSample);
          if (isMounted) setPackageData(sampleData);
          return;
        }

        setLoadError(null);
        const res = await base44.functions.invoke("getLearningPackage", {
          topic_id: topicId,
          subject_id: subjectId,
          preview: isDraftPreview && !isPublishedPreview,
          lesson_version_id: previewVersionId,
          child_session_token: getChildSessionToken() || undefined,
        });

        if (res.data?.success && isMounted) {
          if (isKenaliSifarRoute && !isExpectedPublishedVersion(res.data, previewVersionId, topicId)) {
            setPackageData(null);
            setLoadError({ message: "Versi Kenali Sifar yang diterbitkan tidak dapat dibuka. Sila kembali ke senarai bab dan cuba semula.", debug: null });
            return;
          }
          setPackageData(res.data);
        } else if (isMounted) {
          const errMsg = res.data?.error || "Gagal memuatkan pakej pelajaran.";
          console.warn("[LessonPage] getLearningPackage gagal:", errMsg, res.data?.debug);
          setLoadError({ message: errMsg, debug: res.data?.debug || null });
        }
      } catch (err) {
        console.error("Gagal memuatkan pakej pelajaran:", err);
        if (isMounted) {
          setLoadError({
            message: err?.message || "Ralat rangkaian semasa memuatkan pelajaran. Sila cuba lagi.",
            debug: null,
          });
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadPackage();
    return () => { isMounted = false; };
  }, [subjectId, topicId, devSample, isDraftPreview, isPublishedPreview, previewVersionId, isKenaliSifarRoute, retryCount]);

  // Extract ordered blocks
  const sortedBlocks = useMemo(() => {
    const rawBlocks = packageData?.content_blocks || [];
    return [...rawBlocks].sort((a, b) => (a.order_number || 0) - (b.order_number || 0));
  }, [packageData]);

  // Curated KSSR Semakan Matematik Tahun 1 fallback when a Tahun 1 Math topic has no published DB version yet
  const curatedMathYear1Fallback = useMemo(() => {
    const subjName = String(packageData?.curriculum_context?.subject_name || "").toLowerCase();
    const formLevel = String(packageData?.curriculum_context?.form_level || "").toLowerCase();
    const topicName = packageData?.curriculum_context?.topic_name || "";
    const isMathYear1 =
      (subjName.includes("matematik") || String(subjectId || "").toLowerCase().includes("math")) &&
      (!formLevel || formLevel.includes("tahun 1") || formLevel === "1");

    if (!isMathYear1) return null;
    return findCuratedMathYear1Lesson({
      topicName,
      subtopic: packageData?.lesson?.topic_name || "",
      spCode: packageData?.lesson?.sp_code || ""
    });
  }, [packageData, subjectId]);

  // V2 detection: based on data structure (block_type names), NOT version string.
  const isV2Lesson = useMemo(() => {
    if (Array.isArray(packageData?.content_blocks) && packageData.content_blocks.some(b => V2_BLOCK_TYPES.has(b.block_type))) {
      return true;
    }
    if ((!packageData?.content_blocks || packageData.content_blocks.length === 0) && curatedMathYear1Fallback) {
      return true;
    }
    return false;
  }, [packageData, curatedMathYear1Fallback]);

  const v2LessonData = useMemo(() => {
    if (!isV2Lesson) return null;
    if (!isKenaliSifarRoute && sortedBlocks.length === 0 && curatedMathYear1Fallback) {
      return curatedMathYear1Fallback;
    }
    if (!packageData) return null;
    // Reconstruct a lesson object compatible with LessonShellRenderer (preserving block_order!)
    return {
      lesson_id: packageData.lesson?.id,
      lesson_version_id: packageData.version?.id,
      meta: {
        subject: packageData.curriculum_context?.subject_name || "",
        grade: packageData.curriculum_context?.form_level || "",
        topic: packageData.curriculum_context?.topic_name || "",
        title: isKenaliSifarRoute ? "Kenali Sifar" : packageData.lesson?.topic_name || packageData.curriculum_context?.topic_name || "",
        sp_code: packageData.lesson?.sp_code || "",
        mascot: "Suku Penyu"
      },
      blocks: sortedBlocks.map((b, idx) => ({
        block_order: Number(b.order_number) || idx + 1,
        block_type: b.block_type,
        title: b.title || b.block_type,
        content: isKenaliSifarRoute && b.block_type === "STORY_HOOK"
          ? {
              ...(b.payload || b.content || {}),
              story_text: KENALI_SIFAR_STORY.text,
              help_continuation: KENALI_SIFAR_STORY.question,
              mascot_dialogue: KENALI_SIFAR_STORY.narration,
              image_url: kenaliSifarStorybook,
              image_alt: KENALI_SIFAR_STORY.alt,
              preserve_story_framing: true,
            }
          : b.payload || b.content || {},
        xp_reward: b.xp_reward || 50,
        coin_reward: b.coin_reward || 10
      }))
    };
  }, [isV2Lesson, packageData, sortedBlocks, curatedMathYear1Fallback, isKenaliSifarRoute]);

  const totalBlocks = sortedBlocks.length || 1;
  const currentBlock = sortedBlocks[currentBlockIndex] || null;
  const isCurrentBlockCompleted = currentBlock && completedBlockIds.includes(currentBlock.id);

  // Resolve student context
  const { user: currentUser } = useAuth();
  const studentData = useMemo(() => {
    let cachedChild = null;
    try {
      const cachedStr = localStorage.getItem("active_child");
      if (cachedStr) cachedChild = JSON.parse(cachedStr);
    } catch {}
    return cachedChild || packageData?.student_context || currentUser;
  }, [packageData, currentUser]);

  const studentName = useMemo(() => {
    return resolveStudentName(studentData, currentUser) || "Pengembara";
  }, [studentData, currentUser]);

  const triggerConfetti = () => confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } });

  const handleBlockComplete = async (blockId, blockType) => {
    if (!blockId || completedBlockIds.includes(blockId)) return;

    const nextCompleted = Array.from(new Set([...completedBlockIds, blockId]));
    setCompletedBlockIds(nextCompleted);
    
    if (!isPreviewMode) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(nextCompleted));
      } catch {}

      setProgressState((prev) => ({
        ...prev,
        xp_earned: prev.xp_earned + 50
      }));

      const studentId = await getActiveStudentId();
      if (studentId) {
        await processReward(studentId, {
          activityType: "lesson_complete",
          referenceId: `${topicId}_${blockId}`,
          referenceName: `Mission Block ${blockId}`,
          subjectName: packageData?.curriculum_context?.subject_name || "DSKP",
          reason: "Misi Kembara Selesai"
        }).catch(() => {});

        const lessonId = packageData?.lesson?.id || topicId;
        const isAllComplete = nextCompleted.length >= sortedBlocks.length && sortedBlocks.length > 0;
        if (lessonId) {
          const existingProg = await base44.entities.LessonProgress.filter({
            student_id: studentId,
            lesson_id: lessonId,
          }).catch(() => []);
          const nowIso = new Date().toISOString();
          if (existingProg && existingProg.length > 0) {
            await base44.entities.LessonProgress.update(existingProg[0].id, {
              completion_status: isAllComplete ? "completed" : "in_progress",
              ...(isAllComplete ? { completed_at: nowIso } : {}),
            }).catch(() => {});
          } else {
            await base44.entities.LessonProgress.create({
              student_id: studentId,
              lesson_id: lessonId,
              sp_code: currentBlock?.sp_code || packageData?.lesson?.sp_code || "",
              completion_status: isAllComplete ? "completed" : "in_progress",
              ...(isAllComplete ? { completed_at: nowIso } : {}),
            }).catch(() => {});
          }
        }
      }
    }

    setFloatingXp(true);
    setTimeout(() => setFloatingXp(false), 2000);
    triggerConfetti();
  };

  const handleMistake = async (mistakeType) => {
    setCurrentMistakeType(mistakeType);
    setTutorVisible(true);
    
    if (!tutorContext) {
      const studentId = await getActiveStudentId();
      const spCode = currentBlock?.sp_code || "SP_MOCK";
      const ctx = await initializeTutorContext(studentId, spCode);
      setTutorContext(ctx);
    }

    try {
      const studentId = await getActiveStudentId();
      if (studentId) {
        await logTutorInteraction({
          studentId,
          spCode: currentBlock?.sp_code || "SP_MOCK",
          questionId: currentBlock?.id,
          mistakeType,
          timestamp: new Date().toISOString()
        });
      }
    } catch (err) {
      console.error("Failed to log tutor interaction", err);
    }
  };

  const handleNextCard = () => {
    if (currentBlockIndex < totalBlocks - 1) {
      setCurrentBlockIndex(prev => prev + 1);
    } else {
      // Trigger Victory Modal on last block
      setShowCelebration(true);
      confetti({ particleCount: 300, spread: 120, origin: { y: 0.5 } });
    }
  };

  const handleSpeech = async (text) => {
    if (isSpeaking) {
      stopTeacherVoice();
      setIsSpeaking(false);
      return;
    }
    const cleanText = bersihkanTeksUntukSuara(personalize(text, studentName, currentUser));
    setIsSpeaking(true);
    try {
      await speakAsTeacher({
        id: `lesson-page-card-${currentBlockIndex}`,
        text: cleanText,
        studentName,
        ageTierId: "early_primary",
        mode: "note",
      });
    } finally {
      setIsSpeaking(false);
    }
  };

  const renderStars = () => {
    // Determine milestone thresholds (3 stars)
    const progress = (currentBlockIndex) / totalBlocks;
    const stars = [false, false, false];
    if (progress >= 0.33 || currentBlockIndex > 0) stars[0] = true;
    if (progress >= 0.66) stars[1] = true;
    if (currentBlockIndex === totalBlocks - 1 && isCurrentBlockCompleted) {
      stars[2] = true;
    }
    return (
      <div className="flex gap-1.5">
        {stars.map((filled, i) => (
          <Star 
            key={i} 
            className={`w-8 h-8 sm:w-10 sm:h-10 transition-colors duration-500 ${filled ? "fill-amber-400 text-amber-500" : "fill-stone-800 text-stone-700"}`} 
          />
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 text-white">
        <Loader2 className="w-14 h-14 text-blue-400 animate-spin" />
        <p className="mt-6 font-black text-blue-200 text-lg">Membuka Studio Misi...</p>
      </div>
    );
  }

  const worldTheme = WORLD_THEMES.default;

  // ──────────────────────────────────────────────────────────────
  // ERROR STATE: API returned success:false
  // ──────────────────────────────────────────────────────────────
  if (loadError) {
    return (
      <div className={`min-h-screen ${worldTheme.bgGradient} font-sans text-stone-100 flex flex-col items-center justify-center p-6`}>
        <div className="max-w-md w-full bg-stone-900 border-2 border-rose-500/40 rounded-3xl p-8 text-center space-y-5">
          <div className="text-5xl">🚧</div>
          <h2 className="text-xl font-black text-rose-300">Kandungan Tidak Dapat Dimuatkan</h2>
          <p className="text-sm text-stone-400 font-semibold">{loadError.message}</p>
          {loadError.debug && (
            <details className="text-left">
              <summary className="text-xs text-stone-600 cursor-pointer">Debug info</summary>
              <pre className="text-[10px] text-stone-600 mt-2 overflow-auto max-h-40">
                {JSON.stringify(loadError.debug, null, 2)}
              </pre>
            </details>
          )}
          <div className="flex gap-3">
            <button
              onClick={() => setRetryCount((c) => c + 1)}
              className="flex-1 h-12 bg-blue-500 hover:bg-blue-400 text-white font-black text-sm rounded-2xl transition-all"
            >
              Cuba Semula
            </button>
            <button
              onClick={() => navigate(`/study/${subjectId || ''}`)}
              className="flex-1 h-12 bg-stone-800 hover:bg-stone-700 text-stone-300 font-black text-sm rounded-2xl border border-stone-700 transition-all"
            >
              Kembali
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ──────────────────────────────────────────────────────────────
  // V2.0 LESSON SHELL — structure-based detection (not version string)
  // isV2Lesson & v2LessonData are computed via useMemo above.
  // ──────────────────────────────────────────────────────────────
  if (isV2Lesson && v2LessonData?.blocks?.length > 0) {
    return (
      <div className="min-h-screen bg-[#F7F5EE] text-[#14261D] pb-16">
        {isPreviewMode && (
          <div className="bg-[#FDF6EA] border-b border-[#ECCFA0] text-[#8F5312] px-4 py-2.5 font-semibold text-xs text-center w-full">
            {isPublishedPreview ? "Versi terbitan · Paparan murid (baca sahaja)" : "Mod Pratonton Admin — Draf. Simpanan & XP dinyahaktifkan."}
          </div>
        )}
        <div className="max-w-3xl mx-auto px-4 pt-5 pb-2">
          {progressSaveError && <p role="alert" className="mb-3 rounded-lg border border-rose-300 bg-rose-50 p-3 text-sm text-rose-900">{progressSaveError}</p>}
          <button
            type="button"
            onClick={() => navigate(`/study/${subjectId || ""}`)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B5F53] hover:text-[#0F5132] mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Kembali ke Senarai Topik
          </button>
          <LessonShellRenderer
            lessonShell={v2LessonData}
            preferPublishedContent={isKenaliSifarRoute}
            studentName={studentName}
          onLessonComplete={async (result) => {
            if (isKenaliSifarRoute && !isPreviewMode) {
              setProgressSaveError(null);
              if (currentUser?.app_role !== "student" || !currentUser?.id) {
                setProgressSaveError("Log masuk sebagai murid untuk menyimpan keputusan kuiz.");
                return;
              }
              const score = result?.score;
              if (!Number.isInteger(score) || score < 0 || score > 100) {
                setProgressSaveError("Jawab dan hantar kuiz dahulu sebelum menamatkan pelajaran.");
                return;
              }
              if (savingQAScore.current) return;
              savingQAScore.current = true;
              try {
                const lessonId = v2LessonData.lesson_id;
                if (!lessonId) throw new Error("Lesson ID missing");
                if (lessonId === "6b151e9049bd8e176fb53bb2") {
                  const token = getChildSessionToken();
                  if (!token) {
                    setProgressSaveError("Sesi PIN tamat. Log masuk semula sebagai murid.");
                    return;
                  }
                  if (!Array.isArray(result?.answers)) throw new Error("Quiz answers missing");
                  const res = await base44.functions.invoke("saveKenaliSifarProgressQA", {
                    lesson_id: lessonId, lesson_version_id: packageData.version.id,
                    child_session_token: token, answers: result.answers,
                  });
                  if (!res?.data?.success || res.data.score !== score) throw new Error("Verified score mismatch");
                } else {
                  const studentId = currentUser.id;
                  const existing = await base44.entities.LessonProgress.filter({
                    student_id: studentId, lesson_id: lessonId,
                  });
                  const data = { completion_status: "completed", score, completed_at: new Date().toISOString() };
                  if (existing?.[0]?.id) {
                    await base44.entities.LessonProgress.update(existing[0].id, data);
                  } else {
                    await base44.entities.LessonProgress.create({
                      student_id: studentId, lesson_id: lessonId, sp_code: "1.2.1", ...data,
                    });
                  }
                }
              } catch {
                setProgressSaveError("Keputusan belum disimpan. Cuba tekan Tamat sekali lagi. Jika masih gagal, maklumkan kepada guru.");
                return;
              } finally {
                savingQAScore.current = false;
              }
              if (v2LessonData.lesson_id !== "6b151e9049bd8e176fb53bb2") await processReward(currentUser.id, {
                activityType: "lesson_complete",
                referenceId: `${topicId}_v2_${v2LessonData.lesson_id}`,
                referenceName: "Misi Kenali Sifar",
                subjectName: "Matematik",
                reason: "Misi Kembara v2.0 Selesai",
              }).catch(() => {});
              setShowCelebration(true);
              confetti({ particleCount: 300, spread: 120, origin: { y: 0.5 } });
              return;
            }
            if (!isPreviewMode) {
              const studentId = await getActiveStudentId();
              if (studentId) {
                await processReward(studentId, {
                  activityType: "lesson_complete",
                  referenceId: `${topicId}_v2_${v2LessonData.lesson_id || v2LessonData.id || "kssr"}`,
                  referenceName: `Misi ${(v2LessonData.meta || v2LessonData.metadata)?.topic || "KSSR"}`,
                  subjectName: (v2LessonData.meta || v2LessonData.metadata)?.subject || "DSKP",
                  reason: "Misi Kembara v2.0 Selesai"
                }).catch(() => {});

                const lessonId = v2LessonData.lesson_id || topicId;
                if (lessonId) {
                  const existingProg = await base44.entities.LessonProgress.filter({
                    student_id: studentId,
                    lesson_id: lessonId,
                  }).catch(() => []);
                  const nowIso = new Date().toISOString();
                  if (existingProg && existingProg.length > 0) {
                    await base44.entities.LessonProgress.update(existingProg[0].id, {
                      completion_status: "completed",
                      ...(result?.activityType === "lesson_reinforcement" ? {} : { score: result?.score ?? existingProg[0].score ?? 100 }),
                      completed_at: nowIso,
                    }).catch(() => {});
                  } else {
                    await base44.entities.LessonProgress.create({
                      student_id: studentId,
                      lesson_id: lessonId,
                      sp_code: packageData?.lesson?.sp_code || "",
                      completion_status: "completed",
                      ...(result?.activityType === "lesson_reinforcement" ? {} : { score: result?.score ?? 100 }),
                      completed_at: nowIso,
                    }).catch(() => {});
                  }
                }
              }
            }
            setShowCelebration(true);
            confetti({ particleCount: 300, spread: 120, origin: { y: 0.5 } });
          }}
          onNavigateBack={() => navigate(`/study/${subjectId || ''}`)}
          onMistake={handleMistake}
        />
        </div>
        <AITutorPanel
          context={tutorContext}
          mistakeType={currentMistakeType}
          isVisible={tutorVisible}
          onClose={() => setTutorVisible(false)}
        />
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${worldTheme.bgGradient} font-sans text-stone-100 pb-8 px-2 sm:px-4 flex flex-col`}>
      
      {isPreviewMode && (
        <div className="bg-amber-500 text-stone-950 px-4 py-3 font-black text-sm flex items-center justify-center shadow-lg w-full">
          <span>👁 <strong>MOD PRATONTON ADMIN:</strong> Pelajaran belum diterbitkan. Simpanan & XP dinyahaktifkan.</span>
        </div>
      )}

      {/* GAMIFIED HUD */}
      <div className="max-w-3xl w-full mx-auto mt-6 bg-stone-900/90 border-4 border-stone-800 rounded-[2rem] p-4 sm:p-6 shadow-2xl flex items-center justify-between backdrop-blur-xl relative z-10">
        <button
          onClick={() => navigate(`/study/${subjectId || ''}`)}
          className="bg-stone-800 hover:bg-red-500 hover:text-white text-stone-300 font-black px-4 py-3 rounded-2xl flex items-center gap-2 transition-all min-h-[48px]"
        >
          <ArrowLeft className="w-6 h-6" />
          <span className="hidden sm:inline text-lg">Keluar</span>
        </button>

        <div className="flex-1 flex justify-center">
          {renderStars()}
        </div>

        <div className="relative">
          <div className="bg-gradient-to-b from-amber-300 to-amber-500 px-4 py-3 rounded-2xl text-amber-950 font-black text-lg shadow-xl shadow-amber-500/20 border-b-4 border-amber-600 flex items-center gap-2 min-h-[48px]">
            <Leaf className="w-6 h-6 fill-amber-950" /> {progressState.xp_earned} XP
          </div>
          <AnimatePresence>
            {floatingXp && (
              <motion.div
                initial={{ opacity: 0, y: 0, scale: 0.5 }}
                animate={{ opacity: 1, y: -40, scale: 1.2 }}
                exit={{ opacity: 0, y: -60 }}
                className="absolute top-0 right-0 font-black text-amber-300 text-2xl drop-shadow-md z-50 pointer-events-none"
              >
                +50
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* GLOBAL AUDIO BUTTON */}
      <div className="max-w-3xl w-full mx-auto mt-6 flex justify-end px-2">
        <button
          onClick={() => handleSpeech(currentBlock?.payload?.text || currentBlock?.title || "Sila selesaikan cabaran ini.")}
          className={`flex items-center gap-3 px-6 py-3 rounded-[2rem] font-black text-lg border-b-4 active:border-b-0 active:translate-y-1 transition-all min-h-[48px] ${
            isSpeaking 
              ? "bg-blue-500 border-blue-700 text-white shadow-blue-500/50" 
              : "bg-stone-800 border-stone-900 text-blue-300 hover:bg-stone-700 hover:text-white"
          }`}
        >
          <Volume2 className={`w-7 h-7 ${isSpeaking ? "animate-pulse" : ""}`} />
          {isSpeaking ? "Membaca..." : "Baca Teks"}
        </button>
      </div>

      {/* CARD CONTENT RENDERER */}
      <div className="max-w-3xl w-full mx-auto mt-6 flex-1 relative flex flex-col">
        <AnimatePresence mode="wait">
          {currentBlock ? (
            <motion.div
              key={currentBlock.id || currentBlockIndex}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="bg-white text-stone-900 rounded-[2.5rem] p-6 sm:p-10 shadow-2xl border-b-8 border-stone-200 flex-1 flex flex-col"
            >
              <div className="flex-1">
                <BlockRenderer
                  block={currentBlock}
                  studentName={studentName}
                  isSpeaking={isSpeaking}
                  onSpeak={handleSpeech}
                  isCompleted={isCurrentBlockCompleted}
                  onComplete={() => handleBlockComplete(currentBlock.id, currentBlock.block_type)}
                  onMistake={handleMistake}
                />
              </div>
            </motion.div>
          ) : (
            // EMPTY STATE: lesson loaded but no content blocks exist
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-stone-900/80 border-2 border-stone-800 rounded-[2.5rem] p-8 sm:p-12 text-center space-y-5 flex-1 flex flex-col items-center justify-center"
            >
              <div className="text-6xl">🚧</div>
              <h3 className="text-xl font-black text-stone-200">
                Kandungan Pembelajaran Belum Tersedia
              </h3>
              <p className="text-sm text-stone-400 max-w-sm">
                Pelajaran ini belum mempunyai blok kandungan yang boleh dipaparkan.
                Sila hubungi pentadbir untuk menerbitkan kandungan.
              </p>
              <div className="p-4 bg-stone-950 rounded-2xl border border-stone-800 text-left w-full max-w-sm space-y-1">
                <p className="text-xs text-stone-500 font-bold">
                  📚 {packageData?.curriculum_context?.subject_name || "Subjek"} &nbsp;|&nbsp;
                  🏫 {packageData?.curriculum_context?.form_level || "Tahun"} &nbsp;|&nbsp;
                  📖 {packageData?.lesson?.title || "Pelajaran"}
                </p>
                <p className="text-[10px] text-stone-600">
                  Blok kandungan dijumpai: {sortedBlocks.length}
                </p>
              </div>
              <button
                onClick={() => navigate(`/study/${subjectId || ''}`)}
                className="h-12 px-8 bg-blue-500 hover:bg-blue-400 text-white font-black text-sm rounded-2xl transition-all"
              >
                ← Kembali ke Peta Pembelajaran
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <AITutorPanel 
          context={tutorContext}
          mistakeType={currentMistakeType}
          isVisible={tutorVisible}
          onClose={() => setTutorVisible(false)}
        />
      </div>

      {/* BOTTOM ACTION BAR */}
      <div className="max-w-3xl w-full mx-auto mt-8 flex justify-center">
        <button
          onClick={handleNextCard}
          disabled={!isCurrentBlockCompleted && currentBlock?.block_type !== 'TEXT_MARKDOWN'}
          className={`w-full max-w-sm py-5 rounded-[2rem] font-black text-2xl flex items-center justify-center gap-3 transition-all min-h-[64px] border-b-8 active:border-b-0 active:translate-y-2 ${
            isCurrentBlockCompleted || currentBlock?.block_type === 'TEXT_MARKDOWN'
              ? "bg-gradient-to-r from-lime-400 to-emerald-500 hover:from-emerald-400 hover:to-emerald-600 border-emerald-700 text-stone-950 shadow-xl shadow-emerald-500/30"
              : "bg-stone-800 text-stone-500 border-stone-900 opacity-50 cursor-not-allowed"
          }`}
        >
          {currentBlockIndex < totalBlocks - 1 ? (
            <>Seterusnya ➡️</>
          ) : (
            <>Selesaikan Misi <Trophy className="w-8 h-8 fill-stone-950" /></>
          )}
        </button>
      </div>

      {/* VICTORY CELEBRATION MODAL */}
      <AnimatePresence>
        {showCelebration && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: "spring", bounce: 0.6 }}
              className="bg-white border-8 border-amber-400 rounded-[3rem] p-8 sm:p-12 max-w-lg w-full text-center space-y-8 shadow-2xl relative overflow-hidden"
            >
              <div className="absolute -top-10 -left-10 w-40 h-40 bg-amber-200 rounded-full mix-blend-multiply filter blur-2xl opacity-70 animate-blob" />
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-pink-200 rounded-full mix-blend-multiply filter blur-2xl opacity-70 animate-blob animation-delay-2000" />
              <div className="absolute -bottom-10 left-20 w-40 h-40 bg-emerald-200 rounded-full mix-blend-multiply filter blur-2xl opacity-70 animate-blob animation-delay-4000" />
              
              <div className="relative z-10 space-y-6">
                <div className="flex justify-center gap-2">
                  <Star className="w-16 h-16 fill-amber-400 text-amber-500 animate-bounce" style={{ animationDelay: "0ms" }} />
                  <Star className="w-20 h-20 fill-amber-400 text-amber-500 animate-bounce" style={{ animationDelay: "150ms" }} />
                  <Star className="w-16 h-16 fill-amber-400 text-amber-500 animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>

                <div>
                  <h2 className="text-4xl sm:text-5xl font-black text-slate-800 drop-shadow-sm leading-tight">
                    Tahniah<br/>{studentName}!
                  </h2>
                  <p className="text-xl text-slate-600 font-bold mt-4">
                    Misi diselesaikan dengan cemerlang!
                  </p>
                </div>

                <div className="flex items-center justify-center gap-4 bg-slate-100 rounded-3xl p-6 border-4 border-slate-200">
                  <div className="flex items-center gap-2 text-amber-500 font-black text-2xl">
                    <Leaf className="w-10 h-10 fill-amber-500" /> +{progressState.xp_earned} XP
                  </div>
                </div>

                <button
                  onClick={() => navigate(`/study/${subjectId || ''}`)}
                  className="w-full h-20 bg-blue-500 hover:bg-blue-400 text-white font-black text-2xl rounded-[2rem] border-b-8 border-blue-700 active:border-b-0 active:translate-y-2 transition-all shadow-xl"
                >
                  Kembali Ke Peta
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
