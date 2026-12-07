// src/components/AdminContentStudio.jsx
// Studio Kandungan & Nota KSSR Bersepadu
// Pustaka KSSR kini disusun mengikut Topik & Subtopik Matematik KSSR Semakan (Tahun 1 - Tahun 6),
// membolehkan admin memilih mana-mana subtopik matematik terlebih dahulu sebelum menjana kandungan AI 8 blok,
// menyunting, mempratonton paparan murid, dan menerbitkan terus ke Base44.

import React, { useState, useMemo, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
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
import { findPublishedKenaliSifar, getKenaliSifarPath } from "@/lib/kenaliSifarStudentRoute";
const ZERO_PUBLISHED_SUBJECT = "6a3f275441dc4ee0d0d5abe9";
const ZERO_PUBLISHED_TOPIC = "6a67751abb108f8219842e83";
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

export default function AdminContentStudio() {
  const navigate = useNavigate();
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
  const [publishedZero, setPublishedZero] = useState(null);
  const [publishedZeroState, setPublishedZeroState] = useState("loading");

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

  const selectedZero = libraryYear === "Tahun 1" && selectedSubtopic?.subtopic_name?.trim().toLowerCase() === "kenali sifar";
  useEffect(() => {
    let active = true;
    base44.entities.Lesson.filter({topic_id: ZERO_PUBLISHED_TOPIC}).then(rows => {
      if (!active) return;
      const lesson = findPublishedKenaliSifar(rows,ZERO_PUBLISHED_TOPIC);
      setPublishedZero(lesson);
      setPublishedZeroState(lesson ? "available" : "unavailable");
    }).catch(() => { if (active) setPublishedZeroState("unavailable"); });
    return () => {active = false;};
  }, [publishedIds]);

  // Topik & subtopik ditapis untuk panel Pustaka KSSR
  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return mathTopics
      .map((topic) => {
        const subtopics = topic.subtopics.filter((st) => {
          const isPublishedZero = libraryYear === "Tahun 1" && st.subtopic_name?.trim().toLowerCase() === "kenali sifar" && !!publishedZero;
          const hasLesson = !!(st.curated_lesson || generatedBySubtopic[st.key] || isPublishedZero);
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
  }, [mathTopics, generatedBySubtopic, libraryStatusFilter, searchQuery, libraryYear, publishedZero]);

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

  // Kemas kini cache sesi apabila admin menyunting draf AI
  const handleActiveLessonChange = (updated) => {
    setActiveLesson(updated);
    const key = updated?.subtopic_key || selectedSubtopic?.key;
    if (key && !updated?.is_curated_kssr) {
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

  const [regeneratingQuizOnly, setRegeneratingQuizOnly] = useState(false);
  const [savingDraftToDb, setSavingDraftToDb] = useState(false);
  const [savedDraftMeta, setSavedDraftMeta] = useState(null);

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
      handleActiveLessonChange(reopenedLesson);
      setSavedDraftMeta({
        versionId: saveData.lesson_version_id,
        lessonId: saveData.lesson_id,
        blocksCount: orderedBlocks.length,
        flashcardsCount: storedFlashcardCount,
        quizBlockCount: storedQuizBlockCount,
        questionBankCount: (storedQuestions || []).length,
      });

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

  const handlePublishLesson = async () => {
    if (!activeLesson) return;

    const meta = activeLesson.meta || activeLesson.metadata || {};
    const strictZero = isKenaliSifarStory(meta);
    if (strictZero) {
      const gate = validateKenaliSifarDraft(activeLesson);
      if (!gate.valid) {
        toast({
          title: "Penerbitan Kenali Sifar disekat",
          description: gate.errors.slice(0, 3).join(" "),
          variant: "destructive",
        });
        return;
      }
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

      // Kenali Sifar shares its SP with siblings. Do not query older audio by SP alone.
      const existingPublishedManifest = strictZero ? {} : await fetchExistingPublishedManifest(base44, spCode);
      const targetVoices =
        publishVoiceScope === "both" ? ["cikgu_aisyah", "cikgu_hakim"] : ["cikgu_aisyah"];

      const { enrichedLesson, stats } = await pregenerateAndUploadLessonAudio({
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

      const pubRes = await base44.functions.invoke("publishLessonVersion", {
        lesson_version_id: saveData.lesson_version_id,
        force_publish: !strictZero
      });
      const pubData = pubRes?.data;

      if (pubData?.success === false) {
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

  const activeMeta = activeLesson?.meta || activeLesson?.metadata || {};
  const isZeroDraft = isKenaliSifarStory(activeMeta);
  const zeroValidation = isZeroDraft ? validateKenaliSifarDraft(activeLesson) : null;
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
    <div className="min-h-screen bg-[#0B1210] text-[#ECF4F0] flex flex-col">
      {/* Bar Atas Studio Pentadbir */}
      <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 bg-[#0B1210]/95 backdrop-blur border-b border-[#1F2E29] flex items-center justify-between gap-6">
        <div className="flex items-center gap-4 min-w-0">
          <button
            type="button"
            onClick={() => navigate("/admin")}
            className="p-2 rounded-lg text-[#9EB5AA] hover:text-white hover:bg-[#16231F] transition-colors shrink-0"
            aria-label="Kembali ke Papan Pemuka Admin"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <BrandMark variant="dark" size="sm" />
        </div>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#9EB5AA]">
          <button
            type="button"
            onClick={() => setStudioMode("library")}
            className={`whitespace-nowrap shrink-0 transition-colors ${
              studioMode === "library"
                ? "text-white font-semibold underline underline-offset-8 decoration-[#34D399]"
                : "hover:text-white"
            }`}
          >
            Pustaka KSSR Matematik
          </button>
          <button
            type="button"
            onClick={() => setStudioMode("ai")}
            className={`whitespace-nowrap shrink-0 transition-colors ${
              studioMode === "ai"
                ? "text-white font-semibold underline underline-offset-8 decoration-[#34D399]"
                : "hover:text-white"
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
            className="hidden sm:block bg-[#121C19] border border-[#243630] rounded-xl px-2.5 py-2 text-xs text-[#D5E6DD] outline-none disabled:opacity-50"
          >
            <option value="cikgu_aisyah">Audio Kekal: Cikgu Aisyah</option>
            <option value="both">Audio Kekal: Aisyah + Hakim</option>
          </select>

          <button
            type="button"
            onClick={handlePublishLesson}
            disabled={isPublishing || !activeLesson || (isZeroDraft && !zeroValidation?.valid)}
            title={isZeroDraft && !zeroValidation?.valid ? "Draf mesti melepasi tapisan Kenali Sifar." : undefined}
            className="px-4 py-2 rounded-xl bg-[#0F5132] hover:bg-[#146C43] disabled:opacity-45 text-white text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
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
        <div className="bg-[#12241C] border-b border-[#224133] px-4 sm:px-6 py-2.5">
          <div className="max-w-[1400px] mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-[#C9E6D6]">
            <span className="font-medium truncate">{publishProgress.label}</span>
            {publishProgress.total > 0 && (
              <span className="tabular-nums text-[#8BC9A8]">
                {publishProgress.completed}/{publishProgress.total} klip · {publishProgress.generated} baharu · {publishProgress.reused} diguna semula
              </span>
            )}
          </div>
        </div>
      )}

      {batchProgress && (
        <div className="bg-[#12241C] border-b border-[#224133] px-4 sm:px-6 py-2.5">
          <div className="max-w-[1400px] mx-auto flex flex-wrap items-center justify-between gap-3 text-xs text-[#C9E6D6]">
            <span className="font-medium flex items-center gap-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#34D399]" />
              Menjana AI Topik {batchProgress.topicNumber}: {batchProgress.currentName} ({batchProgress.current}/{batchProgress.total})
            </span>
            <button
              type="button"
              onClick={() => {
                batchAbortRef.current = true;
              }}
              className="px-2.5 py-1 rounded-lg bg-[#243630] hover:bg-[#2F463D] text-white font-semibold flex items-center gap-1"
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
          <div className="grid grid-cols-2 gap-1 p-1 bg-[#121C19] border border-[#1F2E29] rounded-xl">
            <button
              type="button"
              onClick={() => setStudioMode("library")}
              className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                studioMode === "library"
                  ? "bg-[#1D3028] text-white"
                  : "text-[#8CA398] hover:text-white"
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" /> Pustaka KSSR
            </button>
            <button
              type="button"
              onClick={() => setStudioMode("ai")}
              className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                studioMode === "ai"
                  ? "bg-[#1D3028] text-white"
                  : "text-[#8CA398] hover:text-white"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" /> Subjek Lain
            </button>
          </div>

          {studioMode === "library" ? (
            <div className="bg-[#121C19] border border-[#1F2E29] rounded-2xl p-4 space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-[#F0F7F4]">
                    Pustaka KSSR · Matematik
                  </h2>
                  <select
                    value={libraryYear}
                    onChange={(e) => handleSelectLibraryYear(e.target.value)}
                    aria-label="Pilih Tahun KSSR Matematik"
                    className="bg-[#0B1210] border border-[#243630] rounded-lg px-2.5 py-1 text-xs font-semibold text-[#ECF4F0] outline-none"
                  >
                    {KSSR_MATH_YEARS.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>

                <p className="text-xs text-[#8CA398] tabular-nums leading-relaxed">
                  {coverageStats.totalSubtopics} subtopik rasmi ·{" "}
                  {coverageStats.curatedCount + coverageStats.aiReadyCount} sedia ada ·{" "}
                  {coverageStats.missingCount} belum dijana
                </p>
              </div>

              {/* Carian & Penapis Status Subtopik */}
              <div className="space-y-2.5">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#6B8579] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari topik, subtopik atau kod SP..."
                    className="w-full bg-[#0B1210] border border-[#243630] focus:border-[#34D399] rounded-xl pl-9 pr-3 py-2 text-xs text-[#ECF4F0] placeholder:text-[#5B7268] outline-none"
                  />
                </div>

                <div className="grid grid-cols-3 gap-1 p-1 bg-[#0B1210] border border-[#1F2E29] rounded-xl">
                  {[
                    { id: "all", label: "Semua" },
                    { id: "ready", label: "Sedia Ada" },
                    { id: "missing", label: "Belum Dijana" }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setLibraryStatusFilter(tab.id)}
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold transition-colors ${
                        libraryStatusFilter === tab.id
                          ? "bg-[#1D3028] text-white"
                          : "text-[#8CA398] hover:text-white"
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
                  <p className="text-xs text-[#7E968B] py-6 text-center">
                    Tiada subtopik sepadan dengan penapis ini.
                  </p>
                ) : (
                  filteredTopics.map((topic) => {
                    const expanded = isTopicExpanded(topic.topic_number);
                    const readyInTopic = topic.subtopics.filter(
                      (st) => !!(st.curated_lesson || generatedBySubtopic[st.key])
                    ).length;
                    const missingInTopic = topic.subtopics.length - readyInTopic;

                    return (
                      <div
                        key={`topic-${topic.topic_number}-${topic.topic_name}`}
                        className="border border-[#1F2E29] rounded-xl bg-[#0E1714] overflow-hidden"
                      >
                        {/* Kepala Topik */}
                        <button
                          type="button"
                          onClick={() => toggleTopicExpand(topic.topic_number)}
                          className="w-full px-3.5 py-3 flex items-center justify-between gap-2 text-left hover:bg-[#13201B] transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#F0F7F4] truncate">
                              {topic.topic_number}. {topic.topic_name}
                            </div>
                            <div className="text-[11px] text-[#8CA398] tabular-nums mt-0.5">
                              {readyInTopic}/{topic.subtopics.length} subtopik sedia
                            </div>
                          </div>
                          {expanded ? (
                            <ChevronDown className="w-4 h-4 text-[#8CA398] shrink-0" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-[#8CA398] shrink-0" />
                          )}
                        </button>

                        {/* Senarai Subtopik di bawah Topik */}
                        {expanded && (
                          <div className="border-t border-[#1F2E29] divide-y divide-[#1A2823]">
                            {topic.subtopics.map((st) => {
                              const isSelected = selectedSubtopic?.key === st.key;
                              const hasGenerated = !!generatedBySubtopic[st.key];
                              const hasCurated = !!st.curated_lesson;
                              const isPublished = !!publishedIds[st.key] || (libraryYear === "Tahun 1" && st.subtopic_name?.trim().toLowerCase() === "kenali sifar" && !!publishedZero);
                              const isBusy = generatingKey === st.key;

                              const statusText = isPublished
                                ? "Diterbitkan"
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
                                      ? "bg-[#1A2D25]"
                                      : "hover:bg-[#13201B]"
                                  }`}
                                >
                                  <button
                                    type="button"
                                    onClick={() => handleSelectSubtopic(st)}
                                    className="flex-1 min-w-0 text-left space-y-0.5"
                                  >
                                    <p
                                      className={`text-xs font-semibold leading-snug truncate ${
                                        isSelected ? "text-white" : "text-[#DCE9E2]"
                                      }`}
                                    >
                                      {st.order}. {st.subtopic_name}
                                    </p>
                                    <p className="text-[11px] text-[#8CA398] tabular-nums truncate">
                                      SP {st.sp_code} ·{" "}
                                      <span
                                        className={
                                          isPublished || hasGenerated || hasCurated
                                            ? "text-[#6EE7B7]"
                                            : "text-[#9EB5AA]"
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
                                      className="px-2.5 py-1.5 rounded-lg bg-[#0F5132] hover:bg-[#146C43] disabled:opacity-45 text-white text-[11px] font-semibold flex items-center gap-1 shrink-0 transition-colors"
                                      title={`Jana kandungan AI untuk ${st.subtopic_name}`}
                                    >
                                      {isBusy ? (
                                        <Loader2 className="w-3 h-3 animate-spin" />
                                      ) : (
                                        <Sparkles className="w-3 h-3" />
                                      )}
                                      <span>{isBusy ? "Jana..." : "Jana AI"}</span>
                                    </button>
                                  )}
                                </div>
                              );
                            })}

                            {/* Butang Jana Pukal untuk Topik Ini */}
                            {missingInTopic > 0 && (
                              <div className="p-2.5 bg-[#0B1210]">
                                <button
                                  type="button"
                                  disabled={!!generatingKey || !!batchProgress}
                                  onClick={() => handleBatchGenerateTopic(topic)}
                                  className="w-full py-2 px-3 rounded-lg border border-[#243630] hover:border-[#34D399]/60 bg-[#121C19] hover:bg-[#162520] disabled:opacity-45 text-[#BCE3CF] text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
                                >
                                  <Sparkles className="w-3.5 h-3.5 text-[#34D399]" />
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
            <div className="bg-[#121C19] border border-[#1F2E29] rounded-2xl p-5 space-y-4">
              <div className="space-y-1">
                <h2 className="text-sm font-bold text-[#F0F7F4]">
                  Penjana Subjek &amp; Tingkatan Lain
                </h2>
                <p className="text-xs text-[#8CA398] leading-relaxed">
                  Gunakan panel ini untuk Sains, Bahasa Melayu, English atau Matematik KSSM (Tingkatan 1–5).
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-semibold text-[#9EB5AA] block mb-1">
                    Tahun / Tingkatan
                  </label>
                  <select
                    value={aiYear}
                    onChange={(e) => setAiYear(e.target.value)}
                    className="w-full bg-[#0B1210] border border-[#243630] rounded-xl px-3 py-2 text-xs text-[#ECF4F0]"
                  >
                    {yearOptions.map((y, i) => (
                      <option key={`year-${y}-${i}`} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#9EB5AA] block mb-1">
                    Mata Pelajaran
                  </label>
                  <select
                    value={aiSubject}
                    onChange={(e) => setAiSubject(e.target.value)}
                    className="w-full bg-[#0B1210] border border-[#243630] rounded-xl px-3 py-2 text-xs text-[#ECF4F0]"
                  >
                    {subjectOptions.map((s, i) => (
                      <option key={`subj-${s}-${i}`} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#9EB5AA] block mb-1">Topik</label>
                  <select
                    value={aiTopic}
                    onChange={(e) => setAiTopic(e.target.value)}
                    className="w-full bg-[#0B1210] border border-[#243630] rounded-xl px-3 py-2 text-xs text-[#ECF4F0]"
                  >
                    {topicOptions.map((t, i) => (
                      <option key={`top-${t}-${i}`} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#9EB5AA] block mb-1">
                    Subtopik &amp; Standard Pembelajaran (SP)
                  </label>
                  <select
                    value={aiSpCode}
                    onChange={(e) => setAiSpCode(e.target.value)}
                    className="w-full bg-[#0B1210] border border-[#243630] rounded-xl px-3 py-2 text-xs text-[#ECF4F0]"
                  >
                    {spOptions.map((sp) => (
                      <option key={sp.optionKey} value={sp.optionKey}>
                        {sp.subtopic ? `${sp.subtopic} · ` : ""}SP {sp.sp_code} — {sp.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#9EB5AA] block mb-1">
                    Sasaran Tahap Penguasaan (PBD)
                  </label>
                  <select
                    value={aiTargetTp}
                    onChange={(e) => setAiTargetTp(e.target.value)}
                    className="w-full bg-[#0B1210] border border-[#243630] rounded-xl px-3 py-2 text-xs text-[#ECF4F0]"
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
                  className="w-full h-11 rounded-xl bg-[#0F5132] hover:bg-[#146C43] disabled:opacity-50 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  {isGenerating ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  {isGenerating
                    ? "Menjana 8 Blok + Poster + 10 Soalan..."
                    : "Jana Draf Pelajaran AI"}
                </button>

                <div className="pt-2 border-t border-[#1F2E29] space-y-2">
                  <button
                    type="button"
                    onClick={() => setShowPromptPreview((prev) => !prev)}
                    className="text-[11px] font-semibold text-[#34D399] hover:text-[#6EE7B7] transition-colors"
                  >
                    {showPromptPreview ? "Sembunyikan Prompt Penjanaan" : "Lihat Prompt Penjanaan"}
                  </button>
                  {showPromptPreview && livePromptPreview && (
                    <pre className="max-h-56 overflow-y-auto p-3 rounded-xl bg-[#0B1210] border border-[#243630] text-[10px] leading-relaxed text-[#B5CCC0] whitespace-pre-wrap font-mono">
                      {livePromptPreview}
                    </pre>
                  )}
                </div>
              </div>
            </div>
          )}
        </aside>

        {/* PANEL KANAN: Editor / Pratonton / Persediaan Jana Subtopik Matematik */}
        <section className="lg:col-span-8 space-y-4">
          {studioMode === "library" && selectedZero && <div className="rounded-2xl border border-[#1F2E29] bg-[#121C19] p-4 text-sm text-[#DCE9E2]">
            {publishedZero ? <>
              <p>Kenali Sifar sudah diterbitkan. Draf kerja tidak mengubah versi yang dilihat oleh murid.</p>
              <a className="mt-2 inline-flex items-center rounded-xl bg-[#0F5132] px-4 py-2 font-semibold text-white"
                target="_blank" rel="noopener noreferrer" href={getKenaliSifarPath(ZERO_PUBLISHED_SUBJECT,ZERO_PUBLISHED_TOPIC,publishedZero.published_version_id)+"&published_preview=1"}>
                Lihat Versi Terbitan
              </a>
            </> : <p role="status">{publishedZeroState === "loading" ? "Menyemak versi terbitan…" : "Versi terbitan belum dapat disahkan."}</p>}
          </div>}
          {!activeLesson && studioMode === "library" && selectedSubtopic ? (
            <div className="bg-[#121C19] border border-[#1F2E29] rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="space-y-2 border-b border-[#1F2E29] pb-5">
                <p className="text-xs font-semibold text-[#8CA398] tabular-nums">
                  {selectedSubtopic.year} · Topik {selectedSubtopic.topic_number}:{" "}
                  {selectedSubtopic.topic_name} · SP {selectedSubtopic.sp_code}
                </p>
                <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug">
                  {selectedSubtopic.subtopic_name}
                </h2>
                <p className="text-sm text-[#B5CCC0] leading-relaxed">
                  {selectedZero && publishedZero ? "Tiada draf dalam sesi ini. Gunakan Lihat Versi Terbitan untuk menyemak nota murid, atau jana satu draf baharu." : "Subtopik ini belum mempunyai modul kandungan dalam sesi ini. Jana draf 8 blok dengan AI untuk semakan."}
                </p>
              </div>

              {/* Maklumat Spesifikasi DSKP Subtopik */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="p-4 rounded-xl bg-[#0B1210] border border-[#1F2E29] space-y-1">
                  <span className="text-xs font-semibold text-[#8CA398] block">
                    Standard Kandungan (SK {selectedSubtopic.sk_code})
                  </span>
                  <p className="text-sm font-medium text-[#ECF4F0]">
                    {selectedSubtopic.sk_title}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#0B1210] border border-[#1F2E29] space-y-1">
                  <span className="text-xs font-semibold text-[#8CA398] block">
                    Widget Latihan Interaktif
                  </span>
                  <p className="text-sm font-medium text-[#ECF4F0]">
                    {WIDGET_LABELS[selectedSubtopic.recommended_widget] ||
                      selectedSubtopic.recommended_widget}
                  </p>
                </div>

                <div className="sm:col-span-2 p-4 rounded-xl bg-[#0B1210] border border-[#1F2E29] space-y-1">
                  <span className="text-xs font-semibold text-[#8CA398] block">
                    Standard Pembelajaran (SP {selectedSubtopic.sp_code})
                  </span>
                  <p className="text-sm text-[#DCE9E2] leading-relaxed">
                    {selectedSubtopic.sp_description}
                  </p>
                </div>
              </div>

              {/* Kawalan Penjanaan AI */}
              <div className="flex flex-col sm:flex-row sm:items-end gap-4 pt-2">
                <div className="sm:w-48">
                  <label className="text-xs font-semibold text-[#9EB5AA] block mb-1.5">
                    Sasaran Tahap Penguasaan
                  </label>
                  <select
                    value={libraryTargetTp}
                    onChange={(e) => setLibraryTargetTp(e.target.value)}
                    className="w-full h-11 bg-[#0B1210] border border-[#243630] rounded-xl px-3 text-xs font-semibold text-[#ECF4F0] outline-none"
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
                  className="flex-1 h-11 px-5 rounded-xl bg-[#0F5132] hover:bg-[#146C43] disabled:opacity-50 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  {generatingKey === selectedSubtopic.key ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  {generatingKey === selectedSubtopic.key
                    ? "Menjana 8 Blok + Gambarajah + 10 Soalan PBD..."
                    : `Jana Kandungan AI (${selectedSubtopic.subtopic_name})`}
                </button>
              </div>

              <div className="pt-2 border-t border-[#1F2E29] space-y-2">
                <button
                  type="button"
                  onClick={() => setShowLibraryPrompt((prev) => !prev)}
                  className="text-xs font-semibold text-[#34D399] hover:text-[#6EE7B7] transition-colors"
                >
                  {showLibraryPrompt ? "Sembunyikan Prompt Penjanaan" : "Lihat Prompt Penjanaan"}
                </button>
                {showLibraryPrompt && libraryPromptPreview && (
                  <pre className="max-h-64 overflow-y-auto p-3.5 rounded-xl bg-[#0B1210] border border-[#243630] text-[11px] leading-relaxed text-[#B5CCC0] whitespace-pre-wrap font-mono">
                    {libraryPromptPreview}
                  </pre>
                )}
              </div>
            </div>
          ) : activeLesson ? (
            <>
              {/* Bar Penukar Editor / Pratonton + Butang Jana Semula AI */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-1 p-1 bg-[#121C19] border border-[#1F2E29] rounded-xl">
                  <button
                    type="button"
                    onClick={() => setWorkspaceView("editor")}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                      workspaceView === "editor"
                        ? "bg-[#1D3028] text-white"
                        : "text-[#8CA398] hover:text-white"
                    }`}
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Sunting Nota &amp; Kuiz
                  </button>
                  <button
                    type="button"
                    onClick={() => setWorkspaceView("preview")}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                      workspaceView === "preview"
                        ? "bg-[#1D3028] text-white"
                        : "text-[#8CA398] hover:text-white"
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" /> {isZeroDraft ? "Pratonton Draf" : "Pratonton Paparan Murid"}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-[#8CA398] tabular-nums">
                  <span>
                    {activeMeta.subtopic || activeMeta.title} · SP {activeMeta.sp_code} ·{" "}
                    {activeLesson?.blocks?.length || 0} blok ·{" "}
                    {activeLesson?.is_curated_kssr ? "Modul Kurasi" : "Draf AI"}
                  </span>

                  {isZeroDraft && (
                    <button
                      type="button"
                      disabled={savingDraftToDb || !zeroValidation?.valid}
                      onClick={() => handleSaveDraftToBase44(activeLesson)}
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
                      className="px-3 py-1.5 rounded-lg bg-[#121C19] border border-[#243630] hover:border-[#34D399]/60 text-[#BCE3CF] text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-45"
                    >
                      {generatingKey === selectedSubtopic.key ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <RefreshCw className="w-3.5 h-3.5 text-[#34D399]" />
                      )}
                      {generatingKey === selectedSubtopic.key ? "Menjana..." : "Jana Variasi AI"}
                    </button>
                  )}
                </div>
              </div>

              {/* Amaran jika AI jatuh ke mod luar talian */}
              {activeLesson?.is_fallback && (
                <div className="p-4 bg-[#2A1D12] border border-[#7C4A1F] rounded-xl flex items-start gap-3 text-xs text-[#F5D3A8]">
                  <AlertTriangle className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-bold text-[#FDE6C4]">
                      Amaran: Perkhidmatan AI Luar Talian — Ini ialah templat draf asas.
                    </p>
                    <p className="leading-relaxed">
                      {isZeroDraft
                        ? "Templat ini tidak boleh diterbitkan. Jana semula sehingga draf Kenali Sifar melepasi tapisan."
                        : <>Untuk mengelakkan nota tidak lengkap diterbitkan kepada murid, sila sunting teks &amp; soalan kuiz dahulu kemudian klik &ldquo;Simpan Draf&rdquo;, atau pilih modul kurasi daripada Pustaka KSSR.</>}
                    </p>
                  </div>
                </div>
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
                    // Saving local edits does not prove that a Kenali Sifar template passed validation.
                    const cleaned = isZeroDraft ? saved : { ...saved, is_fallback: false };
                    handleActiveLessonChange(cleaned);
                    toast({
                      title: isZeroDraft ? "Draf dikemas kini dalam sesi ini" : "Draf Disimpan",
                      description: isZeroDraft ? "Draf belum diterbitkan. Menyimpan suntingan tidak mengetepikan tapisan." : "Perubahan nota, aktiviti dan kuiz telah dikemas kini."
                    });
                  }}
                />
              ) : (
                <div className="p-4 sm:p-6 bg-[#F7F5EE] rounded-2xl border border-[#1F2E29]">
                  <LessonShellRenderer
                    key={activeLesson?.id || activeMeta.sp_code}
                    lessonShell={activeLesson}
                    studentName="Aiman"
                    enableVisualDiagnostics={isZeroDraft}
                    onLessonComplete={() => {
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
