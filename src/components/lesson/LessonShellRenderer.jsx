// src/components/lesson/LessonShellRenderer.jsx
// Pelayar Nota & Pelajaran Murid KSSR (8 blok disusun dalam 5 tahap ringkas)
// Dilengkapi Reka Bentuk Mengikut Umur (Tahun 1–2, Tahun 3–6, Menengah)
// Tema: Botanical Ivory & Deep Forest Emerald — tenang, jelas, dan mesra kanak-kanak

import React, { useState, useMemo, useCallback, useEffect } from "react";
import { ChevronLeft, ChevronRight, CheckCircle2, Volume2, ScanSearch } from "lucide-react";
import { getAgeTier } from "@/lib/ageTierConfig";
import { base44 } from "@/api/base44Client";
import { getChildSessionToken } from "@/lib/childSessionToken";
import {
  TEACHER_VOICES,
  useTeacherVoice,
  stopTeacherVoice,
  registerPreGeneratedAudioManifest
} from "@/lib/teacherVoice";
import { collectManifestFromBlocks } from "@/lib/lessonAudioPublisher";
import StoryHookBlock from "./blocks/StoryHookBlock";
import KenaliSifarJourney from "./KenaliSifarJourney";
import { getPublishedKenaliSifarJourney } from "@/lib/kenaliSifarPublishedJourney";
import { isKenaliSifarStory } from "@/lib/kenaliSifarStory";
import LearningObjectiveBlock from "./blocks/LearningObjectiveBlock";
import ConceptCPABlock from "./blocks/ConceptCPABlock";
import WorkedExampleBlock from "./blocks/WorkedExampleBlock";
import InteractivePracticeBlock from "./blocks/InteractivePracticeBlock";
import KnowledgeCheckBlock from "./blocks/KnowledgeCheckBlock";
import KeyTakeawayBlock from "./blocks/KeyTakeawayBlock";
import MissionCompleteBlock from "./blocks/MissionCompleteBlock";
import ReviewedStudioJourney from "./ReviewedStudioJourney";
import StudioDraftJourney from "./StudioDraftJourney";
import {isStudioDraftJourney} from "@/data/kssr/draftStudioAdapter.mjs";
import {isStudioVerifiedPackage,studioMedia,STUDIO_VERIFIED_FORMAT} from "../../../base44/shared/studioVerifiedContracts.mjs";
import {isReviewedStudioLesson} from "@/lib/reviewedStudioJourney.mjs";

const BLOCK_COMPONENTS = {
  STORY_HOOK: StoryHookBlock,
  LEARNING_OBJECTIVE: LearningObjectiveBlock,
  CONCEPT_CPA: ConceptCPABlock,
  WORKED_EXAMPLE: WorkedExampleBlock,
  INTERACTIVE_PRACTICE: InteractivePracticeBlock,
  KNOWLEDGE_CHECK: KnowledgeCheckBlock,
  KEY_TAKEAWAY: KeyTakeawayBlock,
  MISSION_COMPLETE: MissionCompleteBlock
};

const BLOCK_REWARDS = {
  STORY_HOOK: { xp: 10, coins: 5 },
  LEARNING_OBJECTIVE: { xp: 0, coins: 0 },
  CONCEPT_CPA: { xp: 15, coins: 5 },
  WORKED_EXAMPLE: { xp: 0, coins: 0 },
  INTERACTIVE_PRACTICE: { xp: 25, coins: 10 },
  KNOWLEDGE_CHECK: { xp: 50, coins: 10 },
  KEY_TAKEAWAY: { xp: 10, coins: 5 },
  MISSION_COMPLETE: { xp: 0, coins: 0 }
};

const STAGES = [
  {
    id: 0,
    title: "Pengenalan",
    subtitle: "Kisah & Objektif",
    blockTypes: ["STORY_HOOK", "LEARNING_OBJECTIVE"]
  },
  {
    id: 1,
    title: "Nota Konsep",
    subtitle: "CPA & Contoh",
    blockTypes: ["CONCEPT_CPA", "WORKED_EXAMPLE"]
  },
  {
    id: 2,
    title: "Latihan",
    subtitle: "Aktiviti Interaktif",
    blockTypes: ["INTERACTIVE_PRACTICE"]
  },
  {
    id: 3,
    title: "Rumusan",
    subtitle: "Nota & Kad Imbas",
    blockTypes: ["KEY_TAKEAWAY"]
  },
  {
    id: 4,
    title: "Kuiz PBD",
    subtitle: "Ujian & Selesai",
    blockTypes: ["KNOWLEDGE_CHECK", "MISSION_COMPLETE"]
  }
];

function KenaliSifarSavedStatus({ versionId }) {
  const token = getChildSessionToken();
  const [confirmed, setConfirmed] = useState(null);

  useEffect(() => {
    if (!token || !versionId) return;
    let current = true;
    base44.functions.invoke("completeKenaliSifarPractice", {
      mode: "read",
      lesson_version_id: versionId,
      child_session_token: token,
    }).then(({ data }) => {
      if (current && data?.success === true && data.completed === true) {
        setConfirmed({ token, versionId });
      }
    }).catch(() => {
      // No badge until the saved record is confirmed; the lesson remains available.
    });
    return () => { current = false; };
  }, [token, versionId]);

  if (!confirmed || confirmed.token !== token || confirmed.versionId !== versionId) return null;
  return (
    <p role="status" className="mx-auto mb-4 flex max-w-2xl items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-950">
      <CheckCircle2 aria-hidden="true" className="size-5 shrink-0" />
      Kenali Sifar sudah selesai. Kamu boleh ulang kaji bila-bila masa.
    </p>
  );
}

export default function LessonShellRenderer(props) {
  const candidate=props.lessonShell || props.lesson;
  if(isStudioDraftJourney(candidate))return props.enableVisualDiagnostics?<StudioDraftJourney lesson={candidate} onPreviewComplete={props.onVerifiedStudioPreviewComplete}/>:<p role="status">Misi belum tersedia untuk murid.</p>;
  if(studioMedia(candidate)?.format===STUDIO_VERIFIED_FORMAT)return isStudioVerifiedPackage(candidate)&&props.studioRewardActions?.onCheck?
    <StudioDraftJourney key={candidate.lesson_version_id} lesson={candidate} live rewardActions={props.studioRewardActions} onMap={props.onJourneyMap}/>:
    <p role="status">Versi misi belum dapat disahkan.</p>;
  if(isReviewedStudioLesson(candidate))return <ReviewedStudioJourney lesson={candidate} onFinish={props.onLessonComplete} rewardActions={props.studioRewardActions} onMap={props.onJourneyMap} preview={props.enableVisualDiagnostics}/>;
  return <LegacyLessonShellRenderer {...props}/>;
}

function LegacyLessonShellRenderer({
  lessonShell: lessonShellProp,
  lesson,
  studentName = "Adik",
  onBlockComplete,
  onLessonComplete,
  onJourneyMap,
  onMistake,
  onUpdateLesson,
  enableVisualDiagnostics = false,
  visualDiagnostics,
  onToggleVisualDiagnostics,
  preferPublishedContent = false
}) {
  const incomingLesson = lessonShellProp || lesson;
  const [localLesson, setLocalLesson] = useState(incomingLesson);
  const [currentStageIdx, setCurrentStageIdx] = useState(0);
  const [completedBlocks, setCompletedBlocks] = useState(new Set());
  const [totalXpEarned, setTotalXpEarned] = useState(0);
  const [totalCoinsEarned, setTotalCoinsEarned] = useState(0);
  const [internalDiagnostics, setInternalDiagnostics] = useState(false);
  const { voiceId, setVoiceId } = useTeacherVoice();

  useEffect(() => {
    setLocalLesson(incomingLesson);
  }, [incomingLesson]);

  const lessonShell = localLesson;

  const isDiagnosticsControlled = typeof visualDiagnostics === "boolean";
  const showVisualDiagnostics = enableVisualDiagnostics
    ? isDiagnosticsControlled
      ? visualDiagnostics
      : internalDiagnostics
    : false;

  const handleToggleDiagnostics = () => {
    if (!enableVisualDiagnostics) return;
    if (onToggleVisualDiagnostics) {
      onToggleVisualDiagnostics(!showVisualDiagnostics);
    } else {
      setInternalDiagnostics((prev) => !prev);
    }
  };

  const handleUpdateBlockContent = useCallback(
    (blockType, blockOrder, updater) => {
      setLocalLesson((prevLesson) => {
        if (!prevLesson) return prevLesson;
        const prevBlocks = Array.isArray(prevLesson.blocks) ? prevLesson.blocks : [];
        const nextBlocks = prevBlocks.map((b) => {
          if (b.block_type === blockType && b.block_order === blockOrder) {
            const nextContent =
              typeof updater === "function"
                ? updater(b.content || {})
                : { ...(b.content || {}), ...updater };
            return { ...b, content: nextContent };
          }
          return b;
        });
        const nextLesson = { ...prevLesson, blocks: nextBlocks };
        if (onUpdateLesson) {
          onUpdateLesson(nextLesson);
        }
        return nextLesson;
      });
    },
    [onUpdateLesson]
  );

  const blocks = useMemo(() => lessonShell?.blocks || [], [lessonShell]);
  // Voice progress re-renders this shell. Keep the journey/manifest stable
  // so the current narration is not started again on loading/playing updates.
  const kenaliSifarJourney = useMemo(() =>
    getPublishedKenaliSifarJourney(lessonShell, { allowDraft: !preferPublishedContent }),
  [lessonShell, preferPublishedContent]);

  const meta = lessonShell?.meta || lessonShell?.metadata || {};
  const mascot = meta.mascot || "Suku Penyu";
  const lessonIdentity = `${meta.sp_code || ""}-${meta.title || meta.topic || ""}`;

  // Tentukan profil reka bentuk mengikut umur murid secara automatik
  const ageTier = useMemo(() => getAgeTier(meta.grade || "Tahun 1"), [meta.grade]);

  // Daftarkan fail audio kekal (Base44) daripada blok pelajaran supaya main balik murid serta-merta
  useEffect(() => {
    const mergedManifest = {
      ...(lessonShell?.audio_manifest || {}),
      ...collectManifestFromBlocks(blocks)
    };
    registerPreGeneratedAudioManifest(mergedManifest);
  }, [lessonShell, blocks]);

  // Set semula kemajuan pratonton apabila bertukar ke modul pelajaran lain
  useEffect(() => {
    setCurrentStageIdx(0);
    setCompletedBlocks(new Set());
    setTotalXpEarned(0);
    setTotalCoinsEarned(0);
    stopTeacherVoice();
  }, [lessonIdentity]);

  // Hentikan audio apabila bertukar tahap atau keluar daripada halaman
  useEffect(() => {
    stopTeacherVoice();
    return () => stopTeacherVoice();
  }, [currentStageIdx]);

  const blocksByType = useMemo(() => {
    const map = {};
    blocks.forEach((b) => {
      map[b.block_type] = b;
    });
    return map;
  }, [blocks]);

  const currentStage = STAGES[currentStageIdx] || STAGES[0];
  const progressPercent = Math.round(((currentStageIdx + 1) / STAGES.length) * 100);

  const stageBlocks = useMemo(() => {
    return currentStage.blockTypes
      .map((type) => blocksByType[type])
      .filter(Boolean);
  }, [currentStage, blocksByType]);

  const handleCompleteBlock = useCallback(
    (block) => {
      if (!block) return;
      const order = block.block_order;
      const isAlreadyCompleted = completedBlocks.has(order);

      if (!isAlreadyCompleted) {
        const rewards = BLOCK_REWARDS[block.block_type] || { xp: 0, coins: 0 };
        setCompletedBlocks((prev) => new Set([...prev, order]));
        setTotalXpEarned((prev) => prev + rewards.xp);
        setTotalCoinsEarned((prev) => prev + rewards.coins);

        if (onBlockComplete) {
          onBlockComplete({
            blockOrder: order,
            blockType: block.block_type,
            xp: rewards.xp,
            coins: rewards.coins
          });
        }
      }

      if (block.block_type === "MISSION_COMPLETE") {
        if (onLessonComplete) {
          onLessonComplete({
            totalXp: totalXpEarned,
            totalCoins: totalCoinsEarned,
            completedCount: completedBlocks.size + (isAlreadyCompleted ? 0 : 1),
            totalBlocks: blocks.length
          });
        }
        return;
      }

      const stageBlockOrders = stageBlocks.map((b) => b.block_order);
      const updatedCompleted = new Set([...completedBlocks, order]);
      const allStageDone = stageBlockOrders.every((ord) => updatedCompleted.has(ord));

      if (allStageDone && currentStageIdx < STAGES.length - 1) {
        setCurrentStageIdx((prev) => prev + 1);
      }
    },
    [
      completedBlocks,
      currentStageIdx,
      stageBlocks,
      blocks.length,
      onBlockComplete,
      onLessonComplete,
      totalXpEarned,
      totalCoinsEarned
    ]
  );

  const handlePrevStage = () => {
    if (currentStageIdx > 0) setCurrentStageIdx((prev) => prev - 1);
  };

  const handleNextStage = () => {
    if (currentStageIdx < STAGES.length - 1) setCurrentStageIdx((prev) => prev + 1);
  };

  if (blocks.length === 0) {
    return (
      <div className="p-8 bg-white rounded-2xl border border-[#E2DED2] text-center space-y-2">
        <p className="text-sm font-semibold text-[#14261D]">Nota pelajaran belum tersedia.</p>
        <p className="text-xs text-[#5C6F64]">Sila pilih subtopik atau muatkan nota KSSR di Studio Kandungan.</p>
      </div>
    );
  }

  if (preferPublishedContent) {
    const published = kenaliSifarJourney;
    if (!published) return <p role="alert" className="rounded-2xl border bg-white p-4">Kandungan terbitan ini belum serasi dengan Kembara Kenali Sifar. Sila maklumkan kepada guru.</p>;
    return (
      <>
        {!enableVisualDiagnostics && <KenaliSifarSavedStatus key={published.versionId} versionId={published.versionId} />}
        <KenaliSifarJourney key={published.versionId} published={published}
          studentName={studentName} onLessonComplete={onLessonComplete} saveJourney={!enableVisualDiagnostics} onMap={onJourneyMap} />
      </>
    );
  }
  if (isKenaliSifarStory(meta, blocksByType.STORY_HOOK?.content || {})) {
    const draftJourney = kenaliSifarJourney;
    if (!draftJourney) {
      return (
        <div role="alert" className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950 space-y-2">
          <p className="font-bold">Pratonton draf Kenali Sifar disekat — draf belum lengkap atau tidak sah.</p>
          <p>Sistem tidak akan menggantikan draf dengan kad atau soalan contoh tetap. Pastikan draf mempunyai 8 blok lengkap, kisah &amp; ilustrasi yang diluluskan, 3 kad imbas, dan tepat 10 soalan unik sebelum pratonton atau terbit.</p>
        </div>
      );
    }
    return <KenaliSifarJourney key={draftJourney.versionId || lessonIdentity}
      published={draftJourney}
      studentName={studentName}
      onLessonComplete={onLessonComplete}
      isAdminPreview={enableVisualDiagnostics}
    />;
  }

  return (
    <div className="space-y-5 w-full max-w-2xl mx-auto">
      {/* Header Pelajaran & Bar Kemajuan */}
      <div className="bg-white border border-[#E2DED2] rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#5C6F64] font-medium">
              <span>{meta.subject || "Matematik"}</span>
              <span aria-hidden="true">·</span>
              <span>{meta.grade || "Tahun 1"}</span>
              {meta.sp_code && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[#0F5132] font-semibold">SP {meta.sp_code}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className="text-[#0F5132] font-semibold">
                {ageTier.label} ({ageTier.ageRange})
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[#14261D] leading-snug">
              {meta.title || meta.topic || "Nota Pembelajaran KSSR"}
            </h2>
          </div>

          <div className="flex flex-col items-end gap-2 shrink-0">
            <div className="flex items-center gap-3 text-xs font-semibold text-[#4B5F53] tabular-nums">
              <span>+{totalXpEarned} XP</span>
              <span aria-hidden="true">·</span>
              <span>+{totalCoinsEarned} Syiling</span>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2">
              {enableVisualDiagnostics && (
                <button
                  type="button"
                  onClick={handleToggleDiagnostics}
                  aria-pressed={showVisualDiagnostics}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                    showVisualDiagnostics
                      ? "bg-[#133E30] border-[#133E30] text-white"
                      : "bg-[#F7F8F4] border-[#DEE3D8] text-[#3C544B] hover:border-[#133E30] hover:text-[#133E30]"
                  }`}
                >
                  <ScanSearch className="w-3.5 h-3.5 shrink-0" />
                  <span>Visual Diagnostics</span>
                </button>
              )}

              <div
                className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#F4F2EA] border border-[#E5E1D6]"
                role="group"
                aria-label="Pilih Suara Guru"
              >
                <Volume2 className="w-3.5 h-3.5 text-[#0F5132] ml-1.5 mr-0.5 shrink-0" />
                {TEACHER_VOICES.map((voice) => {
                  const active = voiceId === voice.id;
                  return (
                    <button
                      key={voice.id}
                      type="button"
                      onClick={() => setVoiceId(voice.id)}
                      className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                        active
                          ? "bg-white text-[#0F5132] shadow-sm"
                          : "text-[#5C6F64] hover:text-[#14261D]"
                      }`}
                    >
                      {voice.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Bar kemajuan 5 tahap */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#14261D]">
              Tahap {currentStageIdx + 1} daripada {STAGES.length} — {currentStage.title}
            </span>
            <span className="font-semibold text-[#0F5132] tabular-nums">{progressPercent}%</span>
          </div>
          <div className="h-2 bg-[#ECE8DD] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#0F5132] transition-all duration-300 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Tab navigasi 5 tahap */}
        <div className="grid grid-cols-5 gap-1.5 pt-1">
          {STAGES.map((stage, idx) => {
            const isActive = idx === currentStageIdx;
            const stageOrders = stage.blockTypes
              .map((t) => blocksByType[t]?.block_order)
              .filter((o) => o !== undefined);
            const isStageDone =
              stageOrders.length > 0 && stageOrders.every((ord) => completedBlocks.has(ord));

            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setCurrentStageIdx(idx)}
                className={`py-2 px-1.5 rounded-xl text-center transition-colors border ${
                  isActive
                    ? "bg-[#0F5132] border-[#0F5132] text-white"
                    : isStageDone
                    ? "bg-[#EBF4EE] border-[#C5E0CE] text-[#0F5132]"
                    : "bg-[#F7F5EE] border-[#E5E1D6] text-[#5C6F64] hover:border-[#C5C0B2]"
                }`}
              >
                <div className="text-[11px] font-semibold truncate flex items-center justify-center gap-1">
                  {isStageDone && !isActive && <CheckCircle2 className="w-3 h-3 shrink-0" />}
                  <span className="truncate">{stage.title}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Blok Kandungan Aktif */}
      <div className="space-y-4">
        {stageBlocks.map((block) => {
          const BlockComponent = BLOCK_COMPONENTS[block.block_type];
          if (!BlockComponent) return null;

          const isCompleted = completedBlocks.has(block.block_order);
          const content =
            block.block_type === "MISSION_COMPLETE"
              ? {
                  ...block.content,
                  total_xp: totalXpEarned || block.content?.total_xp || 100,
                  total_coins: totalCoinsEarned || block.content?.total_coins || 25
                }
              : block.content || {};

          return (
            <BlockComponent
              key={`${lessonIdentity}-${block.block_type}-${block.block_order}`}
              content={content}
              mascot={mascot}
              studentName={studentName}
              ageTier={ageTier}
              isCompleted={isCompleted}
              onComplete={() => handleCompleteBlock(block)}
              onMistake={onMistake}
              onUpdateContent={(updater) =>
                handleUpdateBlockContent(block.block_type, block.block_order, updater)
              }
              showVisualDiagnostics={showVisualDiagnostics}
              lessonMeta={meta}
            />
          );
        })}
      </div>

      {/* Kawalan Navigasi Bawah */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={handlePrevStage}
          disabled={currentStageIdx === 0}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-[#E2DED2] text-[#3A4D43] text-xs font-semibold hover:bg-[#F3F0E6] disabled:opacity-40 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> Tahap Sebelumnya
        </button>

        <span className="text-xs font-medium text-[#5C6F64] tabular-nums">
          {currentStageIdx + 1} / {STAGES.length}
        </span>

        <button
          type="button"
          onClick={handleNextStage}
          disabled={currentStageIdx === STAGES.length - 1}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0F5132] text-white text-xs font-semibold hover:bg-[#0B3F27] disabled:opacity-40 transition-colors"
        >
          Tahap Seterusnya <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
