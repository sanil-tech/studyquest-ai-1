import {kenaliWaktuAudioGaps} from "@/lib/kenaliWaktuTransferAudio.mjs";
import {JAM_AUDIO_SCRIPTS,JAM_MISSION} from "@/data/kssr/kenaliJamDraft.mjs";
import {READ_TIME,READ_SCRIPTS} from "@/data/kssr/sebutTulisWaktuDraft.mjs";
import {publicMissionAudioUrl} from "../../base44/shared/numberMissionSuccess.mjs";
import {KENALI_JAM_COMPLETION,SEBUT_WAKTU_COMPLETION} from "../../base44/shared/kenaliWaktuProgress.mjs";
import {KW_REQUIRED_CLIPS} from "@/lib/kenaliWaktuAudit.mjs";
import { ADD_SUB_CHAPTER } from "@/data/kssr/tambahTolakTahun1.mjs";
import ReviewedNumberProductionImport from "@/components/admin/ReviewedNumberProductionImport";
// src/components/AdminContentStudio.jsx
// Studio Kandungan & Nota KSSR Bersepadu
// Pustaka KSSR kini disusun mengikut Topik & Subtopik Matematik KSSR Semakan (Tahun 1 - Tahun 6),
// membolehkan admin memilih mana-mana subtopik matematik terlebih dahulu sebelum menjana kandungan AI 8 blok,
// menyunting, mempratonton paparan murid, dan menerbitkan terus ke Base44.

import React, { useState, useMemo, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Sparkles,
  Eye,
  Edit3,
  UploadCloud,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Search,
  ChevronDown,
  ChevronRight,
  RefreshCw,
  Square
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import BrandMark from "@/components/BrandMark";
import InteractiveLessonEditor from "@/components/admin/InteractiveLessonEditor";
import LessonShellRenderer from "@/components/lesson/LessonShellRenderer";
import {validateEffectiveBab6Preflight} from "@/data/kssr/bab6EffectivePreflight.mjs";
import {prepareMassPreview,prepareMassQuestions} from "@/lib/sukatanMassPreview.mjs";
import {validateStoryDiagramPreflight} from "@/lib/storyDiagramPreflight.mjs";
import StoryDiagramPreflightPanel from "@/components/admin/StoryDiagramPreflightPanel";
import {isStudioDraftJourney} from "@/data/kssr/draftStudioAdapter.mjs";
import sukatanLeda from "@/data/kssr/sukatanLedaClips.json";
import {buildVerifiedStudioAuthorPayload} from "@/lib/studioVerifiedAuthor.mjs";
import {studioMedia} from "../../base44/shared/studioVerifiedContracts.mjs";
import {
  getTaxonomyYears,
  getTaxonomySubjects,
  getTaxonomyTopics,
  getTaxonomySPs
} from "@/services/dskpRegistry";
import {
  generateLesson,
  previewPrompt,
  regenerateKenaliSifarQuestionBankOnly
} from "@/services/aiContentFiller";
import { isKenaliSifarStory } from "@/lib/kenaliSifarStory";
import { makeKenaliSifarAccessibleDraft, ZERO_ACCESS_SOURCE } from "../../base44/shared/kenaliSifarAccessibleReview.mjs";
import { inspectKenaliSifarAudio, prepareKenaliSifarAudio, zeroDraftAudioSignature } from "@/lib/kenaliSifarAudioPublisher";
import { validateKenaliSifarDraft } from "@/lib/kenaliSifarDraftValidation";
import {
  KSSR_MATH_YEARS,
  buildSubtopicKey,
  getKssrMathTopicsWithSubtopics,
  getKssrMathCoverageStats
} from "@/services/kssrSubtopicCatalog";
import {
  fetchExistingPublishedManifest,
  pregenerateAndUploadLessonAudio
} from "@/lib/lessonAudioPublisher";
import { registerPreGeneratedAudioManifest } from "@/lib/teacherVoice";

const WIDGET_LABELS = {
  base_ten_blocks: "Blok Asas 10 (Puluh & Sa)",
  number_scale: "Neraca Perbandingan Nombor",
  fraction_slicer: "Pemotong Pecahan",
  drag_and_drop: "Isih & Seret Kumpulan",
  matching_cards: "Kad Padanan",
  quiz_wheel: "Roda Cabaran Soalan",
  sentence_builder: "Pembina Ayat"
};

function ZeroAudioCoverage({ coverage }) {
  if (!coverage?.groups) return null;
  const labels = { saved: "Tersimpan", "built-in": "Sedia terbina", stale: "Perlu dijana semula", missing: "Belum dijana" };
  return (
    <div className="mt-3 space-y-2">
      <progress aria-label="Klip Leda disimpan" className="block w-full accent-[#133E30]" value={coverage.saved} max={coverage.total} />
      <p className="text-xs text-[#405A4D]">Klip sedia terbina tidak termasuk dalam kiraan penjanaan.</p>
      {coverage.groups.map(group => (
        <details key={group.title} className="rounded-lg border border-[#CEDFD2] p-2">
          <summary className="cursor-pointer font-medium">{group.title} · {group.rows.filter(row => row.parts.every(part => part.status === "saved" || part.status === "built-in")).length}/{group.rows.length} sedia</summary>
          <ul className="mt-2 space-y-2">
            {group.rows.map(row => (
              <li key={row.id} className="rounded-md bg-[#F7F8F4] p-2">
                <p className="font-medium">{row.label}</p>
                <ul className="mt-1 space-y-1 text-xs">
                  {row.parts.map(part => (
                    <li key={part.key} className={part.status === "saved" || part.status === "built-in" ? "text-[#0F5132]" : "text-amber-900"}>
                      {part.label}: {labels[part.status]}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  );
}

export default function AdminContentStudio() {
  const navigate = useNavigate();
  const [publishedZeroVersion, setPublishedZeroVersion] = useState(null);
  const refreshPublishedZero = async () => {
    try {
      const lesson = await base44.entities.Lesson.get("6b0f56ff80badfbfdf2a8fbf");
      const version = lesson?.content_status === "published" ? lesson.published_version_id : null;
      setPublishedZeroVersion(typeof version === "string" ? version : null);
    } catch { setPublishedZeroVersion(null); }
  };
  const { toast } = useToast();

  // Mod utama: 'library' (Pustaka KSSR mengikut Subtopik Matematik) atau 'ai' (Penjana Semua Subjek/Tingkatan)
  const [studioMode, setStudioMode] = useState("library");
  // Paparan ruang kerja kanan: 'editor' atau 'preview'
  const [workspaceView, setWorkspaceView] = useState("editor");

  // Pustaka KSSR Matematik mengikut Tahun & Subtopik
  const [libraryYear, setLibraryYear] = useState("Tahun 1");
  const [libraryStatusFilter, setLibraryStatusFilter] = useState("all"); // 'all' | 'ready' | 'missing'
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedTopics, setExpandedTopics] = useState(() => new Set([1]));

  // Simpanan draf AI dalam sesi mengikut kunci subtopik
  const [generatedBySubtopic, setGeneratedBySubtopic] = useState({});
  const [selectedSubtopicKey, setSelectedSubtopicKey] = useState(() => {
    const t1 = getKssrMathTopicsWithSubtopics("Tahun 1");
    return t1?.[0]?.subtopics?.[0]?.key || "";
  });

  // Pelajaran aktif yang sedang disunting / dipratonton (null jika subtopik dipilih belum dijana)
  const [activeLesson, setActiveLesson] = useState(() => {
    const t1 = getKssrMathTopicsWithSubtopics("Tahun 1");
    const firstCurated = t1?.[0]?.subtopics?.[0]?.curated_lesson;
    return firstCurated ? JSON.parse(JSON.stringify(firstCurated)) : null;
  });

  // Sasaran TP & pratonton prompt untuk subtopik Pustaka KSSR yang sedang dipilih
  const [libraryTargetTp, setLibraryTargetTp] = useState("TP3");
  const [showLibraryPrompt, setShowLibraryPrompt] = useState(false);
  const [generatingKey, setGeneratingKey] = useState("");
  const [batchProgress, setBatchProgress] = useState(null);
  const batchAbortRef = useRef(false);

  // Status penerbitan & pra-janaan audio kekal Base44
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishProgress, setPublishProgress] = useState(null);
  const [publishVoiceScope, setPublishVoiceScope] = useState("cikgu_aisyah"); // "cikgu_aisyah" | "both"
  const [publishedIds, setPublishedIds] = useState({});
  const auditedStudio = useRef(null);

  // Penjana AI Umum (Semua Subjek & Tingkatan)
  const [aiYear, setAiYear] = useState("Tahun 1");
  const [aiSubject, setAiSubject] = useState("Matematik");
  const [aiTopic, setAiTopic] = useState("");
  const [aiSpCode, setAiSpCode] = useState("");
  const [aiTargetTp, setAiTargetTp] = useState("TP3");
  const [isGenerating, setIsGenerating] = useState(false);
  const [showPromptPreview, setShowPromptPreview] = useState(false);

  // Data Topik -> Subtopik Matematik KSSR Semakan bagi tahun dipilih
  const mathTopics = useMemo(
    () => getKssrMathTopicsWithSubtopics(libraryYear),
    [libraryYear]
  );

  const coverageStats = useMemo(
    () => getKssrMathCoverageStats(libraryYear, generatedBySubtopic),
    [libraryYear, generatedBySubtopic]
  );

  // Senarai semua subtopik rata untuk carian pantas item dipilih
  const allSubtopicsFlat = useMemo(
    () => mathTopics.flatMap((t) => t.subtopics),
    [mathTopics]
  );

  const selectedSubtopic = useMemo(
    () => allSubtopicsFlat.find((st) => st.key === selectedSubtopicKey) || allSubtopicsFlat[0] || null,
    [allSubtopicsFlat, selectedSubtopicKey]
  );

  // Topik & subtopik ditapis untuk panel Pustaka KSSR
  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return mathTopics
      .map((topic) => {
        const subtopics = topic.subtopics.filter((st) => {
          const hasLesson = !!(st.curated_lesson || generatedBySubtopic[st.key]);
          if (libraryStatusFilter === "ready" && !hasLesson) return false;
          if (libraryStatusFilter === "missing" && hasLesson) return false;
          if (!q) return true;
          return (
            st.subtopic_name.toLowerCase().includes(q) ||
            st.topic_name.toLowerCase().includes(q) ||
            st.sp_code.toLowerCase().includes(q) ||
            st.sp_description.toLowerCase().includes(q)
          );
        });
        return { ...topic, subtopics };
      })
      .filter((topic) => topic.subtopics.length > 0);
  }, [mathTopics, generatedBySubtopic, libraryStatusFilter, searchQuery]);

  // Apabila menukar tahun Pustaka KSSR, pilih subtopik pertama tahun tersebut secara automatik
  const handleSelectLibraryYear = (nextYear) => {
    setLibraryYear(nextYear);
    setShowLibraryPrompt(false);
    const nextTopics = getKssrMathTopicsWithSubtopics(nextYear);
    setExpandedTopics(new Set([nextTopics[0]?.topic_number || 1]));
    const firstSt = nextTopics[0]?.subtopics?.[0] || null;
    if (firstSt) {
      handleSelectSubtopic(firstSt);
    } else {
      setSelectedSubtopicKey("");
      setActiveLesson(null);
    }
  };

  const toggleTopicExpand = (topicNum) => {
    setExpandedTopics((prev) => {
      const next = new Set(prev);
      if (next.has(topicNum)) next.delete(topicNum);
      else next.add(topicNum);
      return next;
    });
  };

  const handleSelectSubtopic = (st) => {
    setSelectedSubtopicKey(st.key);
    setShowLibraryPrompt(false);
    const cachedDraft = generatedBySubtopic[st.key];
    if (cachedDraft) {
      setActiveLesson(JSON.parse(JSON.stringify(cachedDraft)));
      return;
    }
    if (st.curated_lesson) {
      setActiveLesson(JSON.parse(JSON.stringify(st.curated_lesson)));
      return;
    }
    // Subtopik belum ada kandungan: tunjukkan panel persediaan jana AI di ruang kerja kanan
    setActiveLesson(null);
  };

  const libraryPromptPreview = useMemo(() => {
    if (!showLibraryPrompt || !selectedSubtopic) return "";
    return previewPrompt({
      subject: selectedSubtopic.subject,
      grade: selectedSubtopic.year,
      topic: selectedSubtopic.topic_name,
      subtopic: selectedSubtopic.subtopic_name,
      sk_code: selectedSubtopic.sk_code,
      sk_title: selectedSubtopic.sk_title,
      sp_code: selectedSubtopic.sp_code,
      sp_description: selectedSubtopic.sp_description,
      target_tp: libraryTargetTp
    });
  }, [showLibraryPrompt, selectedSubtopic, libraryTargetTp]);

  const normalizeGeneratedLesson = (result, spec) => {
    const aiMeta = result.lesson.metadata || {};
    const resolvedTitle =
      aiMeta.title || `${spec.subtopic_name} (${spec.sp_code})`;

    return {
      ...result.lesson,
      id: `ai-${spec.sp_code.replace(/\./g, "")}-${Date.now()}`,
      curriculum: spec.curriculum || "KSSR Semakan",
      topic_number: spec.topic_number,
      is_curated_kssr: false,
      is_fallback: !!result.is_fallback,
      subtopic_key: spec.key,
      meta: {
        ...aiMeta,
        subject: spec.subject,
        grade: spec.year,
        age_tier: aiMeta.age_tier || "early_primary",
        topic: spec.topic_name,
        subtopic: spec.subtopic_name,
        sk_code: spec.sk_code,
        sk_title: spec.sk_title,
        sp_code: spec.sp_code,
        sp_title: spec.sp_description,
        title: resolvedTitle,
        tp_level: spec.target_tp,
        target_tp: spec.target_tp
      }
    };
  };

  // Jana kandungan AI khusus untuk satu subtopik Pustaka KSSR Matematik
  const handleGenerateForSubtopic = async (st, targetTpOverride = libraryTargetTp) => {
    if (!st || generatingKey) return;
    const curated=studioMedia(st.curated_lesson);
    if(curated?.preflight){
      const preview=prepareMassPreview(curated);
      const bank=st.curated_lesson.blocks.find(b=>b.block_type==="KNOWLEDGE_CHECK")?.content.questions;
      const sign=curated.diagrams==="sukatan-v1"?validateEffectiveBab6Preflight(curated,bank??[]):validateStoryDiagramPreflight(preview,prepareMassQuestions(preview,bank??[]));
      toast({title:"Gunakan spesifikasi misi rintis yang dikunci",description:sign.authoring?"Sunting draf Studio sedia ada dan jalankan prasemakan. Variasi AI tidak menggantikan rintis.":sign.errors[0],variant:"destructive"});
      return;
    }
    setSelectedSubtopicKey(st.key);
    setGeneratingKey(st.key);

    try {
      const result = await generateLesson({
        subject: st.subject,
        grade: st.year,
        topic: st.topic_name,
        subtopic: st.subtopic_name,
        sk_code: st.sk_code,
        sk_title: st.sk_title,
        sp_code: st.sp_code,
        sp_description: st.sp_description,
        target_tp: targetTpOverride
      });

      if (result?.lesson) {
        const normalized = normalizeGeneratedLesson(result, {
          ...st,
          target_tp: targetTpOverride
        });

        setGeneratedBySubtopic((prev) => ({
          ...prev,
          [st.key]: normalized
        }));
        setActiveLesson(JSON.parse(JSON.stringify(normalized)));
        setWorkspaceView("preview");

        const qCount = normalized.blocks?.[5]?.content?.questions?.length || 0;
        const hasPoster = !!normalized.blocks?.[6]?.content?.poster?.posterTitle;

        toast({
          title: result.is_fallback
            ? "Templat Draf Dimuatkan (AI Luar Talian)"
            : `Kandungan AI Dijana: ${st.subtopic_name}`,
          description: result.is_fallback
            ? result.ai_error ||
              "Perkhidmatan AI tidak dapat dihubungi. Sila sunting nota secara manual."
            : `SP ${st.sp_code} · 8 blok lengkap, ${qCount} soalan PBD${
                hasPoster ? " & Poster Rumusan" : ""
              } sedia disemak.`
        });
      }
    } catch (err) {
      toast({
        title: "Gagal Menjana Kandungan AI",
        description: err?.message || "Sila cuba lagi.",
        variant: "destructive"
      });
    } finally {
      setGeneratingKey("");
    }
  };

  // Jana semua subtopik yang belum ada kandungan dalam satu topik secara berperingkat
  const handleBatchGenerateTopic = async (topic) => {
    const missing = (topic?.subtopics || []).filter(
      (st) => !st.curated_lesson && !generatedBySubtopic[st.key]
    );
    if (missing.length === 0 || generatingKey || batchProgress) return;

    batchAbortRef.current = false;
    setBatchProgress({
      topicNumber: topic.topic_number,
      topicName: topic.topic_name,
      current: 0,
      total: missing.length,
      currentName: missing[0].subtopic_name
    });

    let successCount = 0;
    for (let i = 0; i < missing.length; i++) {
      if (batchAbortRef.current) break;
      const st = missing[i];
      setBatchProgress({
        topicNumber: topic.topic_number,
        topicName: topic.topic_name,
        current: i + 1,
        total: missing.length,
        currentName: st.subtopic_name
      });
      setGeneratingKey(st.key);

      try {
        const result = await generateLesson({
          subject: st.subject,
          grade: st.year,
          topic: st.topic_name,
          subtopic: st.subtopic_name,
          sk_code: st.sk_code,
          sk_title: st.sk_title,
          sp_code: st.sp_code,
          sp_description: st.sp_description,
          target_tp: libraryTargetTp
        });

        if (result?.lesson) {
          const normalized = normalizeGeneratedLesson(result, {
            ...st,
            target_tp: libraryTargetTp
          });
          setGeneratedBySubtopic((prev) => ({
            ...prev,
            [st.key]: normalized
          }));
          if (!result.is_fallback) successCount += 1;
          if (i === 0 || selectedSubtopicKey === st.key) {
            setSelectedSubtopicKey(st.key);
            setActiveLesson(JSON.parse(JSON.stringify(normalized)));
            setWorkspaceView("preview");
          }
        }
      } catch (err) {
        console.warn("[BatchGenerate] Failed for", st.subtopic_name, err);
      }
    }

    setGeneratingKey("");
    setBatchProgress(null);
    toast({
      title: batchAbortRef.current
        ? "Penjanaan Pukal Dihentikan"
        : `Penjanaan Topik ${topic.topic_number} Selesai`,
      description: `${successCount} daripada ${missing.length} subtopik berjaya dijana dengan AI.`
    });
  };

  // Kemas kini cache sesi apabila admin menyunting draf AI atau modul kurasi
  const handleActiveLessonChange = (updated) => {
    setActiveLesson(updated);
    const key = updated?.subtopic_key || selectedSubtopic?.key;
    if (key) {
      setGeneratedBySubtopic((prev) => ({
        ...prev,
        [key]: updated
      }));
    }
  };

  // Logik Penjana AI Umum (Tab 2)
  const curriculumType = useMemo(
    () => (String(aiYear).startsWith("Tingkatan") ? "KSSM" : "KSSR Semakan"),
    [aiYear]
  );

  const yearOptions = useMemo(() => {
    const kssrYears = getTaxonomyYears("KSSR Semakan");
    const kssmYears = getTaxonomyYears("KSSM");
    return [...kssrYears, ...kssmYears];
  }, []);

  const subjectOptions = useMemo(
    () => getTaxonomySubjects(curriculumType, aiYear),
    [curriculumType, aiYear]
  );

  useEffect(() => {
    if (subjectOptions.length > 0 && !subjectOptions.includes(aiSubject)) {
      setAiSubject(subjectOptions[0]);
    }
  }, [subjectOptions, aiSubject]);

  const topicOptions = useMemo(
    () => getTaxonomyTopics(curriculumType, aiYear, aiSubject),
    [curriculumType, aiYear, aiSubject]
  );

  useEffect(() => {
    if (topicOptions.length > 0 && !topicOptions.includes(aiTopic)) {
      setAiTopic(topicOptions[0]);
    }
  }, [topicOptions, aiTopic]);

  const spOptions = useMemo(
    () =>
      getTaxonomySPs(curriculumType, aiYear, aiSubject, "", aiTopic).map((sp, idx) => ({
        ...sp,
        optionKey: `${sp.sp_code}::${sp.subtopic || ""}::${idx}`
      })),
    [curriculumType, aiYear, aiSubject, aiTopic]
  );

  useEffect(() => {
    if (spOptions.length > 0 && !spOptions.some((s) => s.optionKey === aiSpCode)) {
      setAiSpCode(spOptions[0].optionKey);
    }
  }, [spOptions, aiSpCode]);

  const selectedAiSp = useMemo(
    () => spOptions.find((s) => s.optionKey === aiSpCode) || spOptions[0] || null,
    [spOptions, aiSpCode]
  );

  const livePromptPreview = useMemo(() => {
    if (!showPromptPreview || !selectedAiSp) return "";
    return previewPrompt({
      subject: aiSubject,
      grade: aiYear,
      topic: aiTopic,
      subtopic: selectedAiSp.subtopic || "",
      sk_code: selectedAiSp.sk_code || "1.1",
      sk_title: selectedAiSp.sk_title || aiTopic,
      sp_code: selectedAiSp.sp_code || "1.1.1",
      sp_description: selectedAiSp.title || aiTopic,
      target_tp: aiTargetTp
    });
  }, [showPromptPreview, selectedAiSp, aiSubject, aiYear, aiTopic, aiTargetTp]);

  const handleGenerateAIDraft = async () => {
    const chosenSp = selectedAiSp || spOptions[0];
    setIsGenerating(true);
    try {
      const result = await generateLesson({
        subject: aiSubject,
        grade: aiYear,
        topic: aiTopic,
        subtopic: chosenSp?.subtopic || "",
        sk_code: chosenSp?.sk_code || "1.1",
        sk_title: chosenSp?.sk_title || aiTopic,
        sp_code: chosenSp?.sp_code || "1.1.1",
        sp_description: chosenSp?.title || aiTopic,
        target_tp: aiTargetTp
      });

      if (result?.lesson) {
        const subName = chosenSp?.subtopic || chosenSp?.sk_title || aiTopic;
        const subKey =
          curriculumType === "KSSR Semakan" && aiSubject === "Matematik"
            ? buildSubtopicKey(aiYear, aiTopic, subName)
            : "";

        const normalized = normalizeGeneratedLesson(result, {
          key: subKey,
          curriculum: curriculumType,
          subject: aiSubject,
          year: aiYear,
          topic_name: aiTopic,
          subtopic_name: subName,
          sk_code: chosenSp?.sk_code || "1.1",
          sk_title: chosenSp?.sk_title || aiTopic,
          sp_code: chosenSp?.sp_code || "1.1.1",
          sp_description: chosenSp?.title || aiTopic,
          target_tp: aiTargetTp
        });

        if (subKey) {
          setGeneratedBySubtopic((prev) => ({
            ...prev,
            [subKey]: normalized
          }));
        }

        setActiveLesson(normalized);
        setWorkspaceView("preview");
        const qCount = normalized.blocks?.[5]?.content?.questions?.length || 0;
        const hasPoster = !!normalized.blocks?.[6]?.content?.poster?.posterTitle;
        toast({
          title: result.is_fallback
            ? "Templat Draf Dimuatkan (AI Luar Talian)"
            : "Draf AI Berjaya Dijana (Standard Pustaka KSSR)",
          description: result.is_fallback
            ? result.ai_error ||
              "Perkhidmatan AI tidak dapat dihubungi. Sila sunting teks nota secara manual atau pilih dari Pustaka KSSR."
            : `${normalized.meta.title} · 8 blok lengkap, ${qCount} soalan PBD${
                hasPoster ? " & Poster Rumusan" : ""
              } sedia disemak.`
        });
      }
    } catch (err) {
      toast({
        title: "Gagal Menjana Draf",
        description: err?.message || "Sila cuba lagi atau gunakan Pustaka Nota KSSR.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const isZeroDraft = Boolean(activeLesson && isKenaliSifarStory(activeLesson.metadata || activeLesson.meta || {}, activeLesson.blocks?.find(b => b.block_type === "STORY_HOOK")?.content || {}));
  const zeroValidation = isZeroDraft ? validateKenaliSifarDraft(activeLesson) : null;
  const [regeneratingQuizOnly, setRegeneratingQuizOnly] = useState(false);
  const [savingDraftToDb, setSavingDraftToDb] = useState(false);
  const [savedDraftMeta, setSavedDraftMeta] = useState(null);
  const [zeroAudioProgress, setZeroAudioProgress] = useState(null);
  const [preparingZeroAudio, setPreparingZeroAudio] = useState(false);
  const [openingZeroDraft, setOpeningZeroDraft] = useState(false);
  const [auditedZeroVersion, setAuditedZeroVersion] = useState(null);
  const matchingZeroDraft = isZeroDraft && savedDraftMeta?.versionId && activeLesson?.lesson_version_id === savedDraftMeta.versionId &&
    zeroDraftAudioSignature(activeLesson.blocks) === savedDraftMeta.signature;

  const handleRegenerateZeroQuizOnly = async () => {
    if (!activeLesson || regeneratingQuizOnly) return;
    setRegeneratingQuizOnly(true);
    try {
      const diagnostics = (zeroValidation?.errors || []).slice(0, 5).join(" ");
      const res = await regenerateKenaliSifarQuestionBankOnly(activeLesson, diagnostics);
      if (res?.lesson) {
        handleActiveLessonChange(res.lesson);
        toast({
          title: "Bank Soalan Dijana Semula (10 Soalan)",
          description: "7 blok lain yang sah dikekalkan. Tepat 10 soalan baharu (5 utama + 5 Laluan Rahsia) sedia disemak.",
        });
      }
    } catch (err) {
      toast({
        title: "Gagal Menjana Semula Bank Soalan",
        description: err?.message || "Sila cuba lagi.",
        variant: "destructive",
      });
    } finally {
      setRegeneratingQuizOnly(false);
    }
  };

  const handleSaveDraftToBase44 = async (lessonToSave = activeLesson) => {
    if (!lessonToSave || savingDraftToDb) return;
    if (isStudioDraftJourney(lessonToSave)) {
      toast({title:"Draf dalam cawangan semakan",description:"Uji rajah dan klip audio dahulu. Draf ini belum disalinkan ke rekod live.",variant:"destructive"});
      return;
    }
    const meta = lessonToSave.meta || lessonToSave.metadata || {};
    setSavingDraftToDb(true);
    try {
      const payload = {
        curriculum: lessonToSave.curriculum || "KSSR Semakan",
        subject: meta.subject || "Matematik",
        year_level: meta.grade || "Tahun 1",
        topic: meta.topic || "Nombor hingga 100",
        subtopic: meta.subtopic || "Kenali Sifar",
        sk_code: meta.sk_code || "1.2",
        sp_code: meta.sp_code || "1.2.1",
        target_tp: meta.tp_level || meta.target_tp || "TP1",
        ...(lessonToSave.topic_id ? { topic_id: lessonToSave.topic_id } : {}),
        package: {
          version: "2.0",
          subject: meta.subject || "Matematik",
          year_level: meta.grade || "Tahun 1",
          grade: meta.grade || "Tahun 1",
          topic: meta.topic || "Nombor hingga 100",
          subtopic: meta.subtopic || "Kenali Sifar",
          title: meta.title || meta.subtopic || "Kenali Sifar",
          sk_code: meta.sk_code || "1.2",
          sp_code: meta.sp_code || "1.2.1",
          quality_score: Number(lessonToSave.quality_score) || 95,
          lesson: {
            ...lessonToSave,
            metadata: { ...meta, subject: meta.subject || "Matematik", grade: meta.grade || "Tahun 1" },
          },
          blocks: lessonToSave.blocks || [],
        },
      };
      const saveRes = await base44.functions.invoke("saveGeneratedLesson", payload);
      const saveData = saveRes?.data;
      if (!saveData?.success || !saveData?.lesson_version_id) {
        throw new Error(saveData?.error || "Gagal menyimpan draf ke Base44.");
      }

      // Re-read persisted blocks & questions directly from Base44 to verify stored counts
      const [storedBlocks, storedQuestions] = await Promise.all([
        base44.entities.LessonBlock.filter({ lesson_version_id: saveData.lesson_version_id }).catch(() => []),
        base44.entities.QuestionBank.filter({ lesson_version_id: saveData.lesson_version_id }).catch(() => []),
      ]);
      if ((storedBlocks || []).length !== 8 || (storedQuestions || []).length !== 10) throw new Error("Draf tidak dapat disahkan: perlu 8 blok dan 10 rekod soalan.");
      const orderedBlocks = [...(storedBlocks || [])].sort((a, b) => (a.order_number || 0) - (b.order_number || 0));
      const quizBlk = orderedBlocks.find((b) => b.block_type === "KNOWLEDGE_CHECK");
      const takeawayBlk = orderedBlocks.find((b) => b.block_type === "KEY_TAKEAWAY");
      const storedFlashcardCount = Array.isArray((takeawayBlk?.payload || takeawayBlk?.content)?.flashcards)
        ? (takeawayBlk.payload || takeawayBlk.content).flashcards.length
        : 0;
      const storedQuizBlockCount = Array.isArray((quizBlk?.payload || quizBlk?.content)?.questions)
        ? (quizBlk.payload || quizBlk.content).questions.length
        : 0;

      const reopenedLesson = {
        ...lessonToSave,
        lesson_version_id: saveData.lesson_version_id,
        lesson_id: saveData.lesson_id,
        blocks: orderedBlocks.map((b, idx) => ({
          block_order: b.order_number || idx + 1,
          block_type: b.block_type,
          title: b.title || b.block_type,
          status: "filled",
          content: b.payload || b.content || {},
        })),
      };
      const nextMeta = {
        versionId: saveData.lesson_version_id,
        lessonId: saveData.lesson_id,
        blocksCount: orderedBlocks.length,
        flashcardsCount: storedFlashcardCount,
        quizBlockCount: storedQuizBlockCount,
        questionBankCount: (storedQuestions || []).length,
        signature: zeroDraftAudioSignature(reopenedLesson.blocks),
        audio: await inspectKenaliSifarAudio(orderedBlocks),
      };
      handleActiveLessonChange(reopenedLesson);
      setSavedDraftMeta(nextMeta);

      toast({
        title: "Draf Disimpan & Disahkan dari Base44",
        description: `Versi ${saveData.lesson_version_id}: ${orderedBlocks.length} blok, ${storedFlashcardCount} kad imbas, ${storedQuizBlockCount} soalan blok (${(storedQuestions || []).length} rekod QuestionBank).`,
      });
    } catch (err) {
      toast({
        title: "Gagal Menyimpan Draf ke Base44",
        description: err?.response?.data?.error || err?.message || "Sila semak draf.",
        variant: "destructive",
      });
    } finally {
      setSavingDraftToDb(false);
    }
  };

  async function runZeroAudioPreparation(meta, lesson) {
    setPreparingZeroAudio(true);
    setZeroAudioProgress(null);
    try {
      const currentRows = await base44.entities.LessonBlock.filter({ lesson_version_id: meta.versionId });
      if (zeroDraftAudioSignature(currentRows) !== meta.signature) {
        throw new Error("Kandungan draf dalam Base44 telah berubah. Simpan semula sebelum menjana suara.");
      }
      const result = await prepareKenaliSifarAudio({
        base44,
        versionId: meta.versionId,
        blocks: currentRows,
        onProgress: setZeroAudioProgress,
        clipDelayMs: 1500,
        retryDelaysMs: [12000, 24000],
      });
      const hydrated = { ...lesson, blocks: lesson.blocks.map(block =>
        block.block_type === "STORY_HOOK"
          ? { ...block, content: result.blocks.find(row => row.block_type === "STORY_HOOK")?.payload || block.content }
          : block) };
      handleActiveLessonChange(hydrated);
      setSavedDraftMeta({ ...meta, audio: { ...result.coverage, saved: result.saved, total: result.total, complete: result.complete, failure: result.failure } });
      if (!result.complete) {
        toast({ title: "Draf selamat. Audio belum lengkap.",
          description: (result.failure || "Sebahagian audio belum tersedia.") + " Pilih Sambung audio Suku untuk meneruskan.",
          variant: "destructive" });
      }
      return hydrated;
    } catch (error) {
      setSavedDraftMeta({ ...meta, audio: { ...meta.audio, complete: false, failure: error?.message || "Audio belum tersedia." } });
      toast({ title: "Draf selamat. Audio belum lengkap.", description: error?.message, variant: "destructive" });
      return null;
    } finally {
      setPreparingZeroAudio(false);
      setZeroAudioProgress(null);
    }
  }

  async function prepareZeroAccessibleDraft() {
    if (savingDraftToDb || openingZeroDraft || preparingZeroAudio) return;
    setOpeningZeroDraft(true);
    try {
      const published = await base44.entities.Lesson.get("6b0f56ff80badfbfdf2a8fbf");
      if (published?.published_version_id !== ZERO_ACCESS_SOURCE) throw Error("Versi sumber v6 tidak lagi aktif.");
      const rows = await base44.entities.LessonBlock.filter({ lesson_version_id: ZERO_ACCESS_SOURCE, status: "published" });
      const latest = await base44.entities.LessonVersion.filter({lesson_id:published.id,status:"draft"}, "-version_number", 1);
      if (Number(latest[0]?.version_number) > 6) throw Error("Draf lebih baharu sudah ada. Pilih Buka semula draf terakhir.");
      const metadata = { subject: "Matematik", grade: "Tahun 1", topic: "Nombor hingga 100",
        subtopic: "Kenali Sifar", title: "Kenali Sifar", sk_code: "1.2", sp_code: "1.2.1" };
      const lesson = { lesson_id: published.id, topic_id: published.topic_id, metadata,
        subtopic_key: selectedSubtopic?.key, quality_score: 95, blocks: makeKenaliSifarAccessibleDraft(rows) };
      const validation = validateKenaliSifarDraft(lesson);
      if (!validation.valid) throw Error(validation.errors.join(" "));
      await handleSaveDraftToBase44(lesson);
      setWorkspaceView("preview");
    } catch (error) {
      toast({title:"Draf tidak disediakan",description:error?.message,variant:"destructive"});
    } finally { setOpeningZeroDraft(false); }
  }

  async function reopenLatestZeroDraft() {
    setOpeningZeroDraft(true);
    try {
      const [version] = await base44.entities.LessonVersion.filter({
        lesson_id: "6b0f56ff80badfbfdf2a8fbf", status: "draft",
      }, "-version_number", 1);
      if (!version) throw new Error("Belum ada draf Kenali Sifar yang tersimpan.");
      const [rows, bank] = await Promise.all([
        base44.entities.LessonBlock.filter({ lesson_version_id: version.id }),
        base44.entities.QuestionBank.filter({ lesson_version_id: version.id }),
      ]);
      const blocks = [...rows].sort((a,b) => a.order_number - b.order_number).map(row => ({
        block_type: row.block_type, block_order: row.order_number, title: row.title, status: "filled",
        content: row.payload ?? row.content,
      }));
      const metadata = { subject: "Matematik", grade: "Tahun 1", topic: "Nombor hingga 100", subtopic: "Kenali Sifar",
        title: "Kenali Sifar", sk_code: "1.2", sp_code: "1.2.1" };
      const lesson = { lesson_id: version.lesson_id, lesson_version_id: version.id, quality_score: version.quality_score,
        metadata, subtopic_key: selectedSubtopic?.key, blocks };
      if (!validateKenaliSifarDraft(lesson).valid || bank.length !== 10) throw new Error("Draf ditemui tetapi belum melepasi semakan.");
      handleActiveLessonChange(lesson);
      setWorkspaceView("preview");
      setSavedDraftMeta({
        versionId: version.id, lessonId: version.lesson_id, signature: zeroDraftAudioSignature(blocks),
        blocksCount: blocks.length, flashcardsCount: blocks.find(b => b.block_type === "KEY_TAKEAWAY")?.content?.flashcards?.length || 0,
        quizBlockCount: blocks.find(b => b.block_type === "KNOWLEDGE_CHECK")?.content?.questions?.length || 0, questionBankCount: bank.length,
        audio: await inspectKenaliSifarAudio(rows),
        approved: version.preview_status === "APPROVED",
      });
      toast({ title: "Draf dibuka daripada Base44", description: "Nota dan pautan audio dimuat semula tanpa penjanaan." });
    } catch (err) {
      toast({ title: "Draf belum dapat dibuka", description: err?.message, variant: "destructive" });
    } finally {
      setOpeningZeroDraft(false);
    }
  }

  async function approveZeroPreview() {
    if (!matchingZeroDraft || !savedDraftMeta.audio?.complete || auditedZeroVersion !== savedDraftMeta.versionId) return;
    try {
      const user = await base44.auth.me();
      await base44.entities.LessonVersion.update(savedDraftMeta.versionId, {
        preview_status: "APPROVED", preview_checklist_completed: true, review_status: "approved",
        previewed_by: user.id, previewed_at: new Date().toISOString(),
      });
      setSavedDraftMeta(current => current?.versionId === savedDraftMeta.versionId ? { ...current, approved: true } : current);
    } catch (error) {
      toast({ title: "Semakan tidak dapat disimpan", description: error?.message, variant: "destructive" });
    }
  }

  const handlePublishLesson = async () => {
    if (!activeLesson) return;
    if (isStudioDraftJourney(activeLesson)) {
      const media=studioMedia(activeLesson);
      if(media?.preflight){
        toast({title:"Rintis pratonton tidak diterbitkan",description:"Sedia Disemak bukan kelulusan PO atau pelepasan produksi. Calon beku tidak disentuh.",variant:"destructive"});
        return;
      }
      const candidate=buildVerifiedStudioAuthorPayload(activeLesson,sukatanLeda[media?.kind]);
      if(!candidate||auditedStudio.current!==activeLesson){
        toast({title:"Draf belum sedia diterbitkan",description:"Lengkapkan klip Leda yang sepadan dan tamatkan prakajian Pengukuhan serta Bonus bagi versi ini.",variant:"destructive"});
        return;
      }
      setIsPublishing(true);
      try{
        const staged=await base44.functions.invoke("stageVerifiedStudioLesson",candidate);
        const versionId=staged.data?.lesson_version_id,lessonId=staged.data?.lesson_id;
        if(staged.data?.success!==true||!versionId||!lessonId)throw Error(staged.data?.error||"Draf belum disahkan.");
        const reviewer=await base44.auth.me();
        if(!reviewer?.id)throw Error("Kelulusan admin diperlukan.");
        await base44.entities.LessonVersion.update(versionId,{preview_status:"APPROVED",preview_checklist_completed:true,
          review_status:"approved",previewed_by:reviewer.id,previewed_at:new Date().toISOString()});
        const pub=await base44.functions.invoke("publishLessonVersion",{lesson_version_id:versionId});
        if(pub.data?.success!==true||pub.data?.lesson_id!==lessonId)throw Error(pub.data?.error||"Penerbitan belum disahkan.");
        const [version,lesson]=await Promise.all([base44.entities.LessonVersion.get(versionId),base44.entities.Lesson.get(lessonId)]);
        if(version.status!=="published"||lesson.published_version_id!==versionId)throw Error("Paparan murid belum mengesahkan versi ini.");
        const key=buildSubtopicKey("Tahun 1",candidate.topic,candidate.subtopic);
        setPublishedIds(p=>({...p,[key]:true}));
        toast({title:candidate.subtopic+" diterbitkan",description:"Sahkan sekali lagi pada akaun murid ujian."});
      }catch(error){toast({title:"Penerbitan ditahan",description:error?.response?.data?.error||error?.message,variant:"destructive"});}
      finally{setIsPublishing(false);}
      return;
    }

    if (activeLesson.is_fallback) {
      toast({
        title: "Penerbitan Disekat (Templat Luar Talian)",
        description:
          "Draf ini dijana tanpa AI aktif. Sila sunting nota dan klik 'Simpan Draf' terlebih dahulu, atau gunakan modul Pustaka KSSR.",
        variant: "destructive"
      });
      return;
    }

    if (isZeroDraft) {
      if (!matchingZeroDraft || !savedDraftMeta.audio?.complete || !savedDraftMeta.approved) {
        toast({ title: "Audio draf belum lengkap",
          description: "Lengkapkan audio Suku dan sahkan pratonton draf sebelum menerbitkan.", variant: "destructive" });
        return;
      }
      setIsPublishing(true);
      try {
        const res = await base44.functions.invoke("publishLessonVersion", { lesson_version_id: savedDraftMeta.versionId });
        if (!res?.data?.success) throw new Error(res?.data?.error || "Gagal menerbitkan versi draf yang disemak.");
        const pubKey = activeLesson.subtopic_key || buildSubtopicKey("Tahun 1", "Nombor hingga 100", "Kenali Sifar");
        setPublishedIds(prev => ({ ...prev, [pubKey]: true }));
        toast({ title: "Kenali Sifar diterbitkan", description: "Murid memainkan audio Suku yang disimpan bersama versi ini." });
      } catch (error) {
        toast({ title: "Penerbitan disekat", description: error?.response?.data?.error || error?.message, variant: "destructive" });
      } finally {
        setIsPublishing(false);
      }
      return;
    }

    const meta = activeLesson.meta || activeLesson.metadata || {};
    setIsPublishing(true);
    setPublishProgress({
      completed: 0,
      total: 0,
      reused: 0,
      generated: 0,
      label: "Menyemak audio sedia ada..."
    });

    try {
      const subjectName = meta.subject || "Matematik";
      const yearLevel = meta.grade || "Tahun 1";
      const topicName = meta.topic || "Nombor hingga 100";
      const subtopicName = meta.subtopic || "";
      const lessonTitle = meta.title || subtopicName || topicName || "Pelajaran KSSR";
      const skCode = meta.sk_code || "1.1";
      const spCode = meta.sp_code || "1.1.1";
      const targetTp = meta.tp_level || meta.target_tp || "TP3";

      const sukuStudio = activeLesson.blocks?.find(b => b.block_type === "STORY_HOOK")?.content?.suku_journey;
      const isJamStudio=sukuStudio?.kind===JAM_MISSION;
      const isReadStudio=sukuStudio?.kind===READ_TIME;
      const useSukuStudio = sukuStudio?.format === "studio-suku-v1" &&
        yearLevel === "Tahun 1" && subjectName === "Matematik" && topicName === "Masa dan Waktu" &&
        (isReadStudio ? subtopicName==="Sebut dan Tulis Waktu"&&spCode==="5.2.3"&&sukuStudio.completionMode===SEBUT_WAKTU_COMPLETION : isJamStudio ? subtopicName==="Kenali Jam dan Masa"&&spCode==="5.2.2"&&sukuStudio.completionMode===KENALI_JAM_COMPLETION:
          subtopicName === "Kenali Waktu" && spCode === "5.1.1");
      if (isJamStudio&&!useSukuStudio) throw new Error("Semak semula profil penerbitan Kenali Jam dan Masa.");
      if (isReadStudio&&!useSukuStudio) throw new Error("Semak profil penerbitan Sebut dan Tulis Waktu.");
      const slots=isReadStudio?Object.keys(READ_SCRIPTS):isJamStudio?Object.keys(JAM_AUDIO_SCRIPTS):KW_REQUIRED_CLIPS;
      if (useSukuStudio) {
        const audio = sukuStudio.clips || {};
        const assessment = activeLesson.blocks?.find(b=>b.block_type==="KNOWLEDGE_CHECK")?.content?.questions;
        const incomplete = !isReadStudio&&!isJamStudio
          ? kenaliWaktuAudioGaps(assessment,sukuStudio).length>0
          : !slots.every(k => isReadStudio?publicMissionAudioUrl(audio[k],"6a3f271e41dc4ee0d0d5abdf"):typeof audio[k] === "string" && audio[k].startsWith("https://media.base44.com/files/public/"));
        if (incomplete) {
          throw new Error("Audio Suku belum lengkap. Uji semua klip sebelum terbit.");
        }
      }
      const existingPublishedManifest = useSukuStudio ? {} : await fetchExistingPublishedManifest(base44, spCode);
      const targetVoices =
        publishVoiceScope === "both" ? ["cikgu_aisyah", "cikgu_hakim"] : ["cikgu_aisyah"];

      const { enrichedLesson, stats } = useSukuStudio
        ? {enrichedLesson:activeLesson,stats:{total:slots.length,reused:slots.length,generated:0,synced:slots.length,ttsUnavailable:false}}
        : await pregenerateAndUploadLessonAudio({
        base44,
        lesson: activeLesson,
        voices: targetVoices,
        existingManifest: existingPublishedManifest,
        onProgress: (prog) => setPublishProgress(prog)
      });

      setActiveLesson(enrichedLesson);
      registerPreGeneratedAudioManifest(enrichedLesson.audio_manifest || {});

      setPublishProgress({
        completed: stats.total,
        total: stats.total,
        reused: stats.reused,
        generated: stats.generated,
        label: "Menyimpan & menerbitkan ke pangkalan data Base44..."
      });

      const payload = {
        curriculum: enrichedLesson.curriculum || "KSSR Semakan",
        subject: subjectName,
        year_level: yearLevel,
        topic: topicName,
        subtopic: subtopicName,
        sk_code: skCode,
        sp_code: spCode,
        target_tp: targetTp,
        ...(useSukuStudio?{topic_id:"6a67751abb108f8219842e86"}:{}),
        package: {
          version: "2.0",
          subject: subjectName,
          year_level: yearLevel,
          grade: yearLevel,
          topic: topicName,
          subtopic: subtopicName,
          title: lessonTitle,
          sk_code: skCode,
          sp_code: spCode,
          quality_score: Number(enrichedLesson.quality_score) || 98,
          lesson: {
            ...enrichedLesson,
            title: lessonTitle,
            metadata: {
              ...meta,
              subject: subjectName,
              grade: yearLevel,
              topic: topicName,
              subtopic: subtopicName,
              sk_code: skCode,
              sp_code: spCode,
              curated_kssr: !!enrichedLesson.is_curated_kssr
            }
          },
          blocks: enrichedLesson.blocks || []
        }
      };

      const saveRes = await base44.functions.invoke("saveGeneratedLesson", payload);
      const saveData = saveRes?.data;

      if (!saveData?.success || !saveData?.lesson_version_id) {
        throw new Error(saveData?.error || "Gagal menyimpan versi pelajaran ke pangkalan data.");
      }

      if (useSukuStudio) {
        const version = saveData.lesson_version_id;
        const [rows, bank] = await Promise.all([
          base44.entities.LessonBlock.filter({lesson_version_id:version}),
          base44.entities.QuestionBank.filter({lesson_version_id:version}),
        ]);
        const storedStudio = rows.find(b => b.block_type === "STORY_HOOK")?.payload?.suku_journey;
        const storedAudio = storedStudio?.clips || {};
        const questions = enrichedLesson.blocks.find(b => b.block_type === "KNOWLEDGE_CHECK")?.content?.questions || [];
        const storedQuestions=rows.find(b=>b.block_type==="KNOWLEDGE_CHECK")?.payload?.questions ?? [];
        const transferUsed=!isReadStudio&&!isJamStudio&&questions.some(q=>q.assessed_visual?.kind==="kenali-waktu-transfer-v1");
        const transferMismatch=transferUsed&&(kenaliWaktuAudioGaps(storedQuestions,storedStudio).length!==0||
          questions.some((q,i)=>q.stem!==storedQuestions[i]?.stem||
            q.correct_index!==storedQuestions[i]?.correct_index||
            q.explanation!==storedQuestions[i]?.explanation||
            JSON.stringify(q.assessed_visual)!==JSON.stringify(storedQuestions[i]?.assessed_visual)||
            JSON.stringify(q.options)!==JSON.stringify(storedQuestions[i]?.options)));
        if (transferMismatch || rows.length !== 8 || bank.length !== 10 || questions.length !== 10 ||
          storedStudio?.completionMode !== sukuStudio.completionMode ||
          !Object.entries(sukuStudio.clips).every(([k,url]) => storedAudio[k] === url) ||
          !questions.every(q => bank.some(row => row.question === q.stem &&
            row.correct_answer === String.fromCharCode(65 + q.correct_index) &&
            row.options_json === JSON.stringify(q.options)))) {
          throw new Error("Penerbitan ditahan: salinan draf, soalan atau audio tidak sepadan.");
        }
      }
      const pubRes = await base44.functions.invoke("publishLessonVersion", {
        lesson_version_id: saveData.lesson_version_id,
        force_publish: true
      });
      const pubData = pubRes?.data;

      if (pubData?.success === false || (useSukuStudio && pubData?.success !== true)) {
        throw new Error(pubData?.error || "Gagal menerbitkan versi pelajaran.");
      }

      const pubKey =
        enrichedLesson.subtopic_key ||
        buildSubtopicKey(yearLevel, topicName, subtopicName) ||
        enrichedLesson.id ||
        spCode;
      setPublishedIds((prev) => ({
        ...prev,
        [pubKey]: true,
        [enrichedLesson.id || spCode]: true
      }));

      const audioNote = stats.ttsUnavailable
        ? "Nota diterbitkan tanpa pra-janaan audio (pelayan suara tidak aktif pada hos ini)."
        : stats.synced > 0
        ? `${stats.synced} klip audio kekal Base44 sedia (${stats.generated} baharu, ${stats.reused} diguna semula).`
        : "Nota kini aktif untuk murid.";

      toast({
        title: "Pelajaran Berjaya Diterbitkan",
        description: `${lessonTitle} (${spCode || "KSSR"}) — ${audioNote}`
      });
    } catch (err) {
      const detailedError =
        err?.response?.data?.error ||
        err?.data?.error ||
        err?.message ||
        "Ralat pelayan semasa menyimpan atau menerbitkan nota.";
      toast({
        title: "Gagal Menerbitkan Pelajaran",
        description: detailedError,
        variant: "destructive"
      });
    } finally {
      setIsPublishing(false);
      setPublishProgress(null);
    }
  };

  const activeStoryCheck=useMemo(()=>{
    const media=studioMedia(activeLesson);
    if(!media?.preflight)return null;
    const draft=prepareMassPreview(media);
    const bank=activeLesson.blocks.find(b=>b.block_type==="KNOWLEDGE_CHECK")?.content.questions??[];
    return {mission:media.kind,check:media.diagrams==="sukatan-v1"?validateEffectiveBab6Preflight(media,bank):validateStoryDiagramPreflight(draft,prepareMassQuestions(draft,bank))};
  },[activeLesson]);
  const activeMeta = activeLesson?.meta || activeLesson?.metadata || {};
  const activePubKey =
    activeLesson?.subtopic_key ||
    (activeMeta.grade && activeMeta.topic && activeMeta.subtopic
      ? buildSubtopicKey(activeMeta.grade, activeMeta.topic, activeMeta.subtopic)
      : activeLesson?.id || activeMeta.sp_code);
  const isCurrentPublished =
    !!publishedIds[activePubKey] || !!publishedIds[activeLesson?.id || activeMeta.sp_code];

  const isTopicExpanded = (topicNum) => {
    if (searchQuery.trim() || libraryStatusFilter !== "all") return true;
    return expandedTopics.has(topicNum);
  };

  return (
    <div className="min-h-screen bg-[#F7F8F4] text-[#10261F] flex flex-col">
      <ReviewedNumberProductionImport/>
      <div className="border-b border-[#DCEADB] bg-[#EBF6EA] px-4 py-2.5 sm:px-6">
        <Link to="/admin/content-studio/tambah-dan-tolak" className="inline-flex min-h-10 items-center gap-2 rounded-xl px-1 text-sm font-bold text-[#1B4D36] underline underline-offset-4 focus-visible:outline focus-visible:outline-2">
          <BookOpen aria-hidden="true" className="size-4 shrink-0" /> Draf Bab Tambah dan Tolak · Tahun 1
        </Link>
      </div>
      {/* Bar Atas Studio Pentadbir */}
      <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 bg-white/95 backdrop-blur border-b border-[#DEE3D8] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate("/admin")}
            className="p-2 rounded-lg text-[#586D65] hover:text-[#10261F] hover:bg-[#EFF4F0] transition-colors shrink-0"
            aria-label="Kembali ke Papan Pemuka Admin"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <BrandMark variant="light" size="sm" />
        </div>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#586D65]">
          <button
            type="button"
            onClick={() => setStudioMode("library")}
            className={`whitespace-nowrap shrink-0 transition-colors ${
              studioMode === "library"
                ? "text-[#133E30] font-semibold underline underline-offset-8 decoration-[#133E30]"
                : "hover:text-[#10261F]"
            }`}
          >
            Pustaka KSSR Matematik
          </button>
          <button
            type="button"
            onClick={() => setStudioMode("ai")}
            className={`whitespace-nowrap shrink-0 transition-colors ${
              studioMode === "ai"
                ? "text-[#133E30] font-semibold underline underline-offset-8 decoration-[#133E30]"
                : "hover:text-[#10261F]"
            }`}
          >
            Penjana Subjek Lain
          </button>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <select
            value={publishVoiceScope}
            onChange={(e) => setPublishVoiceScope(e.target.value)}
            disabled={isPublishing}
            aria-label="Pilihan pra-jana suara kekal semasa penerbitan"
            className="hidden sm:block bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl px-2.5 py-2 text-xs font-medium text-[#10261F] outline-none disabled:opacity-50"
          >
            <option value="cikgu_aisyah">Audio Kekal: Cikgu Aisyah</option>
            <option value="both">Audio Kekal: Aisyah + Hakim</option>
          </select>

          <button
            type="button"
            onClick={handlePublishLesson}
            disabled={isPublishing || savingDraftToDb || preparingZeroAudio || !activeLesson || (isZeroDraft && (!matchingZeroDraft || !savedDraftMeta?.audio?.complete || !savedDraftMeta?.approved))}
            className="px-4 py-2 rounded-xl bg-[#133E30] hover:bg-[#1A5240] disabled:opacity-45 text-white text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            {isPublishing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : isCurrentPublished ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <UploadCloud className="w-4 h-4" />
            )}
            {isPublishing
              ? publishProgress?.total > 0
                ? `Audio ${publishProgress.completed}/${publishProgress.total}...`
                : "Menerbitkan..."
              : isCurrentPublished
              ? "Kemas Kini Terbitan"
              : "Terbit ke Murid"}
          </button>
        </div>
      </header>

      {isPublishing && publishProgress && (
        <div className="bg-[#EDF4F0] border-b border-[#D4E2DA] px-4 sm:px-6 py-2.5">
          <div className="max-w-[1400px] mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-[#133E30]">
            <span className="font-semibold truncate">{publishProgress.label}</span>
            {publishProgress.total > 0 && (
              <span className="tabular-nums text-[#3C544B]">
                {publishProgress.completed}/{publishProgress.total} klip · {publishProgress.generated} baharu · {publishProgress.reused} diguna semula
              </span>
            )}
          </div>
        </div>
      )}

      {batchProgress && (
        <div className="bg-[#EDF4F0] border-b border-[#D4E2DA] px-4 sm:px-6 py-2.5">
          <div className="max-w-[1400px] mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-[#133E30]">
            <span className="font-semibold flex items-center gap-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#133E30]" />
              Menjana AI Topik {batchProgress.topicNumber}: {batchProgress.currentName} ({batchProgress.current}/{batchProgress.total})
            </span>
            <button
              type="button"
              onClick={() => {
                batchAbortRef.current = true;
              }}
              className="px-2.5 py-1 rounded-lg bg-white border border-[#DEE3D8] hover:bg-[#EFF4F0] text-[#10261F] font-semibold flex items-center gap-1"
            >
              <Square className="w-3 h-3" /> Hentikan
            </button>
          </div>
        </div>
      )}

      {/* Kandungan Utama: 2 Lajur */}
      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* PANEL KIRI: Pustaka Subtopik Matematik KSSR / Penjana Subjek Lain */}
        <aside className="lg:col-span-4 space-y-4">
          {/* Penukar Mod */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-[#EFF4F0] border border-[#DEE3D8] rounded-xl">
            <button
              type="button"
              onClick={() => setStudioMode("library")}
              className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                studioMode === "library"
                  ? "bg-[#133E30] text-white"
                  : "text-[#586D65] hover:text-[#10261F]"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" /> Pustaka KSSR
            </button>
            <button
              type="button"
              onClick={() => setStudioMode("ai")}
              className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                studioMode === "ai"
                  ? "bg-[#133E30] text-white"
                  : "text-[#586D65] hover:text-[#10261F]"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" /> Subjek Lain
            </button>
          </div>

          {studioMode === "library" ? (
            <div className="bg-white border border-[#DEE3D8] rounded-2xl p-4 space-y-4 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-heading text-sm font-bold text-[#10261F]">
                    Pustaka KSSR · Matematik
                  </h2>
                  <select
                    value={libraryYear}
                    onChange={(e) => handleSelectLibraryYear(e.target.value)}
                    aria-label="Pilih Tahun KSSR Matematik"
                    className="bg-[#F7F8F4] border border-[#DEE3D8] rounded-lg px-2.5 py-1 text-xs font-semibold text-[#10261F] outline-none"
                  >
                    {KSSR_MATH_YEARS.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>

                <p className="text-xs text-[#586D65] tabular-nums leading-relaxed">
                  {coverageStats.totalSubtopics} subtopik rasmi ·{" "}
                  {coverageStats.curatedCount + coverageStats.aiReadyCount} sedia ada ·{" "}
                  {coverageStats.missingCount} belum dijana
                </p>
              </div>

              {/* Carian & Penapis Status Subtopik */}
              <div className="space-y-2.5">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#586D65] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari topik, subtopik atau kod SP..."
                    className="w-full bg-[#F7F8F4] border border-[#DEE3D8] focus:border-[#133E30] rounded-xl pl-9 pr-3 py-2 text-xs text-[#10261F] placeholder:text-[#637870] outline-none"
                  />
                </div>

                <div className="grid grid-cols-3 gap-1 p-1 bg-[#EFF4F0] border border-[#DEE3D8] rounded-xl">
                  {[
                    { id: "all", label: "Semua" },
                    { id: "ready", label: "Sedia Ada" },
                    { id: "missing", label: "Belum Dijana" }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setLibraryStatusFilter(tab.id)}
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap ${
                        libraryStatusFilter === tab.id
                          ? "bg-[#133E30] text-white"
                          : "text-[#586D65] hover:text-[#10261F]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Senarai Topik -> Subtopik Matematik */}
              <div className="space-y-2 max-h-[580px] overflow-y-auto pr-1">
                {filteredTopics.length === 0 ? (
                  <p className="text-xs text-[#586D65] py-6 text-center">
                    Tiada subtopik sepadan dengan penapis ini.
                  </p>
                ) : (
                  filteredTopics.map((topic) => {
                    const expanded = isTopicExpanded(topic.topic_number);
                    const readyInTopic = topic.subtopics.filter(
                      (st) => !!(st.curated_lesson || generatedBySubtopic[st.key])
                    ).length;
                    const missingInTopic = topic.subtopics.length - readyInTopic;
                    const hasChapterReview = libraryYear === "Tahun 1" && topic.topic_name === "Tambah dan Tolak";

                    return (
                      <div
                        key={`topic-${topic.topic_number}-${topic.topic_name}`}
                        className="border border-[#DEE3D8] rounded-xl bg-[#F7F8F4] overflow-hidden"
                      >
                        {/* Kepala Topik */}
                        <button
                          type="button"
                          onClick={() => toggleTopicExpand(topic.topic_number)}
                          className="w-full px-3.5 py-3 flex items-center justify-between gap-2 text-left hover:bg-[#EFF4F0] transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#10261F] truncate">
                              {topic.topic_number}. {topic.topic_name}
                            </div>
                            <div className="text-[11px] text-[#586D65] tabular-nums mt-0.5">
                              {hasChapterReview ? ADD_SUB_CHAPTER.length + " draf untuk semakan" : readyInTopic + "/" + topic.subtopics.length + " subtopik sedia"}
                            </div>
                          </div>
                          {expanded ? (
                            <ChevronDown className="w-4 h-4 text-[#586D65] shrink-0" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-[#586D65] shrink-0" />
                          )}
                        </button>

                        {/* Senarai Subtopik di bawah Topik */}
                        {expanded && (
                          <div className="border-t border-[#DEE3D8] divide-y divide-[#E7ECE4] bg-white">
                            {topic.subtopics.map((st) => {
                              const isSelected = selectedSubtopic?.key === st.key;
                              const hasGenerated = !!generatedBySubtopic[st.key];
                              const hasCurated = !!st.curated_lesson;
                              const isPublished = !!publishedIds[st.key];
                              const isBusy = generatingKey === st.key;
                              const chapterDraft = libraryYear === "Tahun 1" && topic.topic_name === "Tambah dan Tolak"
                                ? ADD_SUB_CHAPTER.find(note => note.title === st.subtopic_name)
                                : null;

                              const statusText = isPublished
                                ? "Diterbitkan"
                                : chapterDraft
                                ? "Draf Kurasi Bab 2"
                                : hasGenerated
                                ? "Draf AI Sedia"
                                : hasCurated
                                ? "Modul Kurasi"
                                : "Belum Dijana";

                              return (
                                <div
                                  key={st.key}
                                  className={`px-3.5 py-2.5 flex items-center justify-between gap-2 transition-colors ${
                                    isSelected
                                      ? "bg-[#EDF4F0]"
                                      : "hover:bg-[#F7F8F4]"
                                  }`}
                                >
                                  <button
                                    type="button"
                                    onClick={() => chapterDraft && !isPublished ? navigate("/admin/content-studio/tambah-dan-tolak?misi=" + chapterDraft.id) : handleSelectSubtopic(st)}
                                    className="flex-1 min-w-0 text-left space-y-0.5"
                                  >
                                    <p
                                      className={`text-xs font-semibold leading-snug truncate ${
                                        isSelected ? "text-[#133E30]" : "text-[#10261F]"
                                      }`}
                                    >
                                      {st.order}. {st.subtopic_name}
                                    </p>
                                    <p className="text-[11px] text-[#586D65] tabular-nums truncate">
                                      SP {st.sp_code} ·{" "}
                                      <span
                                        className={
                                          isPublished || hasGenerated || hasCurated
                                            ? "text-emerald-700 font-semibold"
                                            : "text-[#586D65]"
                                        }
                                      >
                                        {statusText}
                                      </span>
                                    </p>
                                  </button>

                                  {!hasCurated && !hasGenerated && (
                                    <button
                                      type="button"
                                      disabled={!!generatingKey}
                                      onClick={() => handleGenerateForSubtopic(st)}
                                      className="px-2.5 py-1.5 rounded-lg bg-[#133E30] hover:bg-[#1A5240] disabled:opacity-45 text-white text-[11px] font-semibold flex items-center gap-1 shrink-0 transition-colors whitespace-nowrap"
                                      title={`Jana kandungan AI untuk ${st.subtopic_name}`}
                                    >
                                      {isBusy ? (
                                        <Loader2 className="w-3 h-3 animate-spin" />
                                      ) : (
                                        <Sparkles className="w-3 h-3 text-[#FBBF24]" />
                                      )}
                                      <span>{isBusy ? "Jana..." : "Jana AI"}</span>
                                    </button>
                                  )}
                                </div>
                              );
                            })}

                            {/* Butang Jana Pukal untuk Topik Ini */}
                            {missingInTopic > 0 && (
                              <div className="p-2.5 bg-[#F7F8F4]">
                                <button
                                  type="button"
                                  disabled={!!generatingKey || !!batchProgress}
                                  onClick={() => handleBatchGenerateTopic(topic)}
                                  className="w-full py-2 px-3 rounded-lg border border-[#DEE3D8] hover:border-[#133E30]/40 bg-white hover:bg-[#EFF4F0] disabled:opacity-45 text-[#133E30] text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
                                >
                                  <Sparkles className="w-3.5 h-3.5 text-[#D97706]" />
                                  Jana Semua Subtopik Kosong ({missingInTopic})
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white border border-[#DEE3D8] rounded-2xl p-5 space-y-4 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
              <div className="space-y-1">
                <h2 className="font-heading text-sm font-bold text-[#10261F]">
                  Penjana Subjek &amp; Tingkatan Lain
                </h2>
                <p className="text-xs text-[#586D65] leading-relaxed">
                  Gunakan panel ini untuk Sains, Bahasa Melayu, English atau Matematik KSSM (Tingkatan 1–5).
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-[#3C544B] block mb-1">
                    Tahun / Tingkatan
                  </label>
                  <select
                    value={aiYear}
                    onChange={(e) => setAiYear(e.target.value)}
                    className="w-full bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl px-3 py-2 text-xs text-[#10261F]"
                  >
                    {yearOptions.map((y, i) => (
                      <option key={`year-${y}-${i}`} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#3C544B] block mb-1">
                    Mata Pelajaran
                  </label>
                  <select
                    value={aiSubject}
                    onChange={(e) => setAiSubject(e.target.value)}
                    className="w-full bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl px-3 py-2 text-xs text-[#10261F]"
                  >
                    {subjectOptions.map((s, i) => (
                      <option key={`subj-${s}-${i}`} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#3C544B] block mb-1">Topik</label>
                  <select
                    value={aiTopic}
                    onChange={(e) => setAiTopic(e.target.value)}
                    className="w-full bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl px-3 py-2 text-xs text-[#10261F]"
                  >
                    {topicOptions.map((t, i) => (
                      <option key={`top-${t}-${i}`} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#3C544B] block mb-1">
                    Subtopik &amp; Standard Pembelajaran (SP)
                  </label>
                  <select
                    value={aiSpCode}
                    onChange={(e) => setAiSpCode(e.target.value)}
                    className="w-full bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl px-3 py-2 text-xs text-[#10261F]"
                  >
                    {spOptions.map((sp) => (
                      <option key={sp.optionKey} value={sp.optionKey}>
                        {sp.subtopic ? `${sp.subtopic} · ` : ""}SP {sp.sp_code} — {sp.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#3C544B] block mb-1">
                    Sasaran Tahap Penguasaan (PBD)
                  </label>
                  <select
                    value={aiTargetTp}
                    onChange={(e) => setAiTargetTp(e.target.value)}
                    className="w-full bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl px-3 py-2 text-xs text-[#10261F]"
                  >
                    {["TP1", "TP2", "TP3", "TP4", "TP5", "TP6"].map((tp) => (
                      <option key={`tp-${tp}`} value={tp}>
                        {tp}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleGenerateAIDraft}
                  disabled={isGenerating}
                  className="w-full h-11 rounded-xl bg-[#133E30] hover:bg-[#1A5240] disabled:opacity-50 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  {isGenerating ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4 text-[#FBBF24]" />
                  )}
                  {isGenerating
                    ? "Menjana 8 Blok + Poster + 10 Soalan..."
                    : "Jana Draf Pelajaran AI"}
                </button>

                <div className="pt-2 border-t border-[#DEE3D8] space-y-2">
                  <button
                    type="button"
                    onClick={() => setShowPromptPreview((prev) => !prev)}
                    className="text-[11px] font-semibold text-[#133E30] hover:text-[#1A5240] transition-colors"
                  >
                    {showPromptPreview ? "Sembunyikan Prompt Penjanaan" : "Lihat Prompt Penjanaan"}
                  </button>
                  {showPromptPreview && livePromptPreview && (
                    <pre className="max-h-56 overflow-y-auto p-3 rounded-xl bg-[#F7F8F4] border border-[#DEE3D8] text-[10px] leading-relaxed text-[#3C544B] whitespace-pre-wrap font-mono">
                      {livePromptPreview}
                    </pre>
                  )}
                </div>
              </div>
            </div>
          )}
        </aside>

        {/* PANEL KANAN: Editor / Pratonton / Persediaan Jana Subtopik Matematik */}
        <section className="min-w-0 lg:col-span-8 space-y-4">
          {studioMode === "library" && selectedSubtopic?.year === "Tahun 1" &&
            selectedSubtopic?.subtopic_name?.trim().toLowerCase() === "kenali sifar" && (
              <div className="rounded-xl border border-[#DEE3D8] bg-white px-4 py-3">
                <button type="button" className="text-sm font-semibold text-[#0F5132] underline" onClick={refreshPublishedZero}>
                  Semak versi Kenali Sifar yang diterbitkan
                </button>
                <button type="button" className="ml-4 text-sm font-semibold text-[#0F5132] underline"
                  disabled={openingZeroDraft || preparingZeroAudio || savingDraftToDb || (!!activeLesson && !matchingZeroDraft)}
                  onClick={reopenLatestZeroDraft}>
                  {openingZeroDraft ? "Membuka draf..." : "Buka semula draf terakhir"}
                </button>
                {publishedZeroVersion === ZERO_ACCESS_SOURCE && <button type="button" className="ml-4 text-sm font-semibold text-[#0F5132] underline"
                  disabled={openingZeroDraft || savingDraftToDb || preparingZeroAudio}
                  onClick={prepareZeroAccessibleDraft}>Sediakan draf pembaca awal daripada v6</button>}
                {publishedZeroVersion && <a className="ml-4 text-sm text-[#0F5132] underline" target="_blank" rel="noopener noreferrer"
                  href={"/study/6a3f275441dc4ee0d0d5abe9/6a67751abb108f8219842e83?lesson_version_id=" + encodeURIComponent(publishedZeroVersion) + "&published_preview=1"}>
                  Lihat paparan murid (baca sahaja)
                </a>}
              </div>
            )}
          {!activeLesson && studioMode === "library" && selectedSubtopic ? (
            <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 sm:p-8 space-y-6 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
              <div className="space-y-2 border-b border-[#DEE3D8] pb-5">
                <p className="text-xs font-semibold text-[#586D65] tabular-nums">
                  {selectedSubtopic.year} · Topik {selectedSubtopic.topic_number}:{" "}
                  {selectedSubtopic.topic_name} · SP {selectedSubtopic.sp_code}
                </p>
                <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#10261F] leading-snug">
                  {selectedSubtopic.subtopic_name}
                </h2>
                <p className="text-sm text-[#3C544B] leading-relaxed">
                  Subtopik ini belum mempunyai modul kandungan. Jana kandungan penuh 8 blok dengan AI
                  berpandukan spesifikasi DSKP di bawah, kemudian semak dan terbit ke murid.
                </p>
              </div>

              {/* Maklumat Spesifikasi DSKP Subtopik */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="p-4 rounded-xl bg-[#F7F8F4] border border-[#DEE3D8] space-y-1">
                  <span className="text-xs font-semibold text-[#586D65] block">
                    Standard Kandungan (SK {selectedSubtopic.sk_code})
                  </span>
                  <p className="text-sm font-medium text-[#10261F]">
                    {selectedSubtopic.sk_title}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#F7F8F4] border border-[#DEE3D8] space-y-1">
                  <span className="text-xs font-semibold text-[#586D65] block">
                    Widget Latihan Interaktif
                  </span>
                  <p className="text-sm font-medium text-[#10261F]">
                    {WIDGET_LABELS[selectedSubtopic.recommended_widget] ||
                      selectedSubtopic.recommended_widget}
                  </p>
                </div>

                <div className="sm:col-span-2 p-4 rounded-xl bg-[#F7F8F4] border border-[#DEE3D8] space-y-1">
                  <span className="text-xs font-semibold text-[#586D65] block">
                    Standard Pembelajaran (SP {selectedSubtopic.sp_code})
                  </span>
                  <p className="text-sm text-[#3C544B] leading-relaxed">
                    {selectedSubtopic.sp_description}
                  </p>
                </div>
              </div>

              {/* Kawalan Penjanaan AI */}
              <div className="flex flex-col sm:flex-row sm:items-end gap-4 pt-2">
                <div className="sm:w-48">
                  <label className="text-xs font-semibold text-[#3C544B] block mb-1.5">
                    Sasaran Tahap Penguasaan
                  </label>
                  <select
                    value={libraryTargetTp}
                    onChange={(e) => setLibraryTargetTp(e.target.value)}
                    className="w-full h-11 bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl px-3 text-xs font-semibold text-[#10261F] outline-none"
                  >
                    {["TP1", "TP2", "TP3", "TP4", "TP5", "TP6"].map((tp) => (
                      <option key={tp} value={tp}>
                        {tp}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  disabled={!!generatingKey}
                  onClick={() => handleGenerateForSubtopic(selectedSubtopic, libraryTargetTp)}
                  className="flex-1 h-11 px-5 rounded-xl bg-[#133E30] hover:bg-[#1A5240] disabled:opacity-50 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  {generatingKey === selectedSubtopic.key ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4 text-[#FBBF24]" />
                  )}
                  {generatingKey === selectedSubtopic.key
                    ? "Menjana 8 Blok + Gambarajah + 10 Soalan PBD..."
                    : `Jana Kandungan AI (${selectedSubtopic.subtopic_name})`}
                </button>
              </div>

              <div className="pt-2 border-t border-[#DEE3D8] space-y-2">
                <button
                  type="button"
                  onClick={() => setShowLibraryPrompt((prev) => !prev)}
                  className="text-xs font-semibold text-[#133E30] hover:text-[#1A5240] transition-colors"
                >
                  {showLibraryPrompt ? "Sembunyikan Prompt Penjanaan" : "Lihat Prompt Penjanaan"}
                </button>
                {showLibraryPrompt && libraryPromptPreview && (
                  <pre className="max-h-64 overflow-y-auto p-3.5 rounded-xl bg-[#F7F8F4] border border-[#DEE3D8] text-[11px] leading-relaxed text-[#3C544B] whitespace-pre-wrap font-mono">
                    {libraryPromptPreview}
                  </pre>
                )}
              </div>
            </div>
          ) : activeLesson ? (
            <>
              {/* Bar Penukar Editor / Pratonton + Butang Jana Semula AI */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex max-w-full flex-wrap items-center gap-1 p-1 bg-[#EFF4F0] border border-[#DEE3D8] rounded-xl">
                  <button
                    type="button"
                    onClick={() => setWorkspaceView("editor")}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                      workspaceView === "editor"
                        ? "bg-[#133E30] text-white"
                        : "text-[#586D65] hover:text-[#10261F]"
                    }`}
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Sunting Nota &amp; Kuiz
                  </button>
                  <button
                    type="button"
                    onClick={() => setWorkspaceView("preview")}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                      workspaceView === "preview"
                        ? "bg-[#133E30] text-white"
                        : "text-[#586D65] hover:text-[#10261F]"
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" /> Pratonton Paparan Murid
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-[#586D65] tabular-nums">
                  <span>
                    {activeMeta.subtopic || activeMeta.title} · SP {activeMeta.sp_code} ·{" "}
                    {activeLesson?.blocks?.length || 0} blok ·{" "}
                    {activeLesson?.is_curated_kssr ? "Modul Kurasi" : "Draf AI"}
                  </span>

                  {isZeroDraft && (
                    <button
                      type="button"
                      disabled={savingDraftToDb || preparingZeroAudio || !zeroValidation?.valid}
                      onClick={() => matchingZeroDraft ? runZeroAudioPreparation(savedDraftMeta, activeLesson) : handleSaveDraftToBase44(activeLesson)}
                      className="px-3 py-1.5 rounded-lg bg-[#121C19] border border-[#243630] hover:border-[#34D399]/60 text-[#BCE3CF] text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-45"
                    >
                      {savingDraftToDb ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399]" />}
                      {savingDraftToDb ? "Menyimpan Draf..." : "Simpan & Semak Draf Base44"}
                    </button>
                  )}

                  {studioMode === "library" && selectedSubtopic && (
                    <button
                      type="button"
                      disabled={!!generatingKey}
                      onClick={() => handleGenerateForSubtopic(selectedSubtopic, libraryTargetTp)}
                      className="px-3 py-1.5 rounded-lg bg-white border border-[#DEE3D8] hover:bg-[#EFF4F0] text-[#133E30] text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-45 whitespace-nowrap"
                    >
                      {generatingKey === selectedSubtopic.key ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <RefreshCw className="w-3.5 h-3.5 text-[#133E30]" />
                      )}
                      {generatingKey === selectedSubtopic.key ? "Menjana..." : "Jana Variasi AI"}
                    </button>
                  )}
                </div>
              </div>

              {activeStoryCheck&&<StoryDiagramPreflightPanel mission={activeStoryCheck.mission} check={activeStoryCheck.check}/>}
              {/* Amaran jika AI jatuh ke mod luar talian */}
              {activeLesson?.is_fallback && (
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3 text-xs text-amber-900">
                  <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-bold text-amber-950">
                      Amaran: Perkhidmatan AI Luar Talian — Ini ialah templat draf asas.
                    </p>
                    <p className="leading-relaxed">
                      Untuk mengelakkan nota tidak lengkap diterbitkan kepada murid, sila sunting teks &amp; soalan kuiz dahulu kemudian klik &ldquo;Simpan Draf&rdquo;, atau pilih modul kurasi daripada Pustaka KSSR.
                    </p>
                  </div>
                </div>
              )}

              {isZeroDraft && !matchingZeroDraft && (
                <p className="rounded-xl border border-[#CEDFD2] p-3 text-sm">
                  Simpan nota sebagai draf untuk melihat status audio setiap kad. Penjanaan suara dibuat berasingan.
                </p>
              )}
              {isZeroDraft && matchingZeroDraft && (
                <section className="rounded-xl border border-[#CEDFD2] p-3 text-sm" aria-label="Liputan audio draf">
                  <p className="font-semibold">Audio asal Suku Penyu</p>
                  <p role="status">{zeroAudioProgress?.coverage
                    ? zeroAudioProgress.coverage.saved + "/" + zeroAudioProgress.total + " klip disimpan · " + zeroAudioProgress.label
                    : typeof savedDraftMeta.audio?.saved === "number"
                      ? savedDraftMeta.audio.saved + "/" + savedDraftMeta.audio.total + " klip disimpan."
                      : "Senarai audio belum tersedia. Semak kelengkapan kandungan draf."}</p>
                  <ZeroAudioCoverage coverage={zeroAudioProgress?.coverage || savedDraftMeta.audio} />
                  {savedDraftMeta.audio?.failure && !preparingZeroAudio && <p>{savedDraftMeta.audio.failure}</p>}
                  {!savedDraftMeta.audio?.complete && <button type="button" disabled={preparingZeroAudio || savingDraftToDb}
                    onClick={() => runZeroAudioPreparation(savedDraftMeta, activeLesson)}
                    className="mt-2 rounded-lg bg-[#133E30] px-3 py-2 text-white disabled:opacity-50">
                    {savedDraftMeta.audio?.failure || savedDraftMeta.audio?.saved ? "Sambung audio Suku" : "Semak / lengkapkan audio Suku"}
                  </button>}
                  {savedDraftMeta.audio?.complete && !savedDraftMeta.approved && (
                    <button type="button" disabled={auditedZeroVersion !== savedDraftMeta.versionId}
                      onClick={approveZeroPreview}
                      className="mt-2 rounded-lg bg-[#133E30] px-3 py-2 text-white disabled:opacity-50">
                      Sahkan penerbitan selepas selesai pratonton
                    </button>
                  )}
                </section>
              )}
              {isZeroDraft && savedDraftMeta && (
                <section role="status" className="p-3.5 rounded-xl bg-[#0F261D] border border-[#245C45] text-xs text-[#BCE3CF]">
                  <p className="font-bold text-[#6EE7B7]">
                    Draf tersimpan di Base44 (Versi {savedDraftMeta.versionId})
                  </p>
                  <p className="mt-1">
                    Disahkan daripada pangkalan data: {savedDraftMeta.blocksCount} blok · {savedDraftMeta.flashcardsCount} kad imbas · {savedDraftMeta.quizBlockCount} soalan blok ({savedDraftMeta.questionBankCount} rekod QuestionBank).
                  </p>
                </section>
              )}

              {isZeroDraft && zeroValidation && !zeroValidation.valid && (
                <section role="status" className="p-4 rounded-xl bg-[#2A1D12] border border-[#7C4A1F] text-xs text-[#F5D3A8] space-y-2.5">
                  <p className="font-bold">Belum boleh diterbitkan: tapisan Kenali Sifar</p>
                  <ul className="list-disc pl-4 space-y-1">
                    {zeroValidation.errors.slice(0, 8).map((error, i) => <li key={i}>{error}</li>)}
                  </ul>
                  {zeroValidation.errors.some((e) => /Bank PBD|Soalan \d+/i.test(e)) && (
                    <button
                      type="button"
                      disabled={regeneratingQuizOnly}
                      onClick={handleRegenerateZeroQuizOnly}
                      className="px-3.5 py-2 rounded-lg bg-[#7C4A1F] hover:bg-[#965A26] text-[#FFF3E0] font-semibold inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
                    >
                      {regeneratingQuizOnly ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                      {regeneratingQuizOnly ? "Menjana semula 10 soalan..." : "Jana Semula Bank Soalan Sahaja (Kekalkan 7 Blok Lain)"}
                    </button>
                  )}
                </section>
              )}

              {workspaceView === "editor" ? (
                <InteractiveLessonEditor
                  lesson={activeLesson}
                  onChange={handleActiveLessonChange}
                  onSave={(saved) => {
                    const cleaned = { ...saved, is_fallback: false };
                    handleActiveLessonChange(cleaned);
                    toast({
                      title: "Draf Disimpan",
                      description: "Perubahan nota, aktiviti dan kuiz telah dikemas kini."
                    });
                  }}
                />
              ) : (
                <div className="p-4 sm:p-6 bg-[#F7F8F4] rounded-2xl border border-[#DEE3D8]">
                  <LessonShellRenderer
                    key={activeLesson?.id || activeMeta.sp_code}
                    lessonShell={activeLesson}
                    studentName="Aiman"
                    enableVisualDiagnostics={true}
                    onVerifiedStudioPreviewComplete={()=>{if(isStudioDraftJourney(activeLesson))auditedStudio.current=activeLesson;}}
                    onUpdateLesson={handleActiveLessonChange}
                    onLessonComplete={() => {
                      if (matchingZeroDraft && savedDraftMeta?.audio?.complete) setAuditedZeroVersion(savedDraftMeta.versionId);
                      toast({
                        title: "Pratonton Selesai",
                        description: "Murid berjaya menamatkan kesemua tahap pelajaran ini."
                      });
                    }}
                  />
                </div>
              )}
            </>
          ) : null}
        </section>
      </main>
    </div>
  );
}
