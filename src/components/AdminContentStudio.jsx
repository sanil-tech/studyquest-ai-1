// src/components/AdminContentStudio.jsx
// Studio Kandungan & Nota KSSR Bersepadu
// Menggabungkan Pustaka Nota KSSR Rasmi (Matematik Tahun 1 lengkap 8 topik)
// dan Penjana Draf AI dengan Editor 8 Blok + Pratonton Sebenar Murid + Penerbitan Terus.

import React, { useState, useMemo, useEffect } from "react";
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
  Search
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import BrandMark from "@/components/BrandMark";
import InteractiveLessonEditor from "@/components/admin/InteractiveLessonEditor";
import LessonShellRenderer from "@/components/lesson/LessonShellRenderer";
import {
  KSSR_MATEMATIK_TAHUN_1_TOPICS,
  KSSR_MATEMATIK_TAHUN_1_LESSONS
} from "@/data/kssr/matematikTahun1";
import {
  getTaxonomyYears,
  getTaxonomySubjects,
  getTaxonomyTopics,
  getTaxonomySPs
} from "@/services/dskpRegistry";
import { generateLesson, previewPrompt } from "@/services/aiContentFiller";
import {
  fetchExistingPublishedManifest,
  pregenerateAndUploadLessonAudio
} from "@/lib/lessonAudioPublisher";
import { registerPreGeneratedAudioManifest } from "@/lib/teacherVoice";

export default function AdminContentStudio() {
  const navigate = useNavigate();
  const { toast } = useToast();

  // Mod utama: 'library' (Pustaka KSSR Tahun 1) atau 'ai' (Jana Draf AI)
  const [studioMode, setStudioMode] = useState("library");
  // Paparan ruang kerja kanan: 'editor' atau 'preview'
  const [workspaceView, setWorkspaceView] = useState("editor");

  // Penapis Pustaka KSSR Matematik Tahun 1
  const [selectedTopicFilter, setSelectedTopicFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Pelajaran aktif yang sedang disunting / dipratonton
  const [activeLesson, setActiveLesson] = useState(
    () => JSON.parse(JSON.stringify(KSSR_MATEMATIK_TAHUN_1_LESSONS[0]))
  );

  // Status penerbitan & pra-janaan audio kekal Base44
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishProgress, setPublishProgress] = useState(null);
  const [publishVoiceScope, setPublishVoiceScope] = useState("cikgu_aisyah"); // "cikgu_aisyah" | "both"
  const [publishedIds, setPublishedIds] = useState({});

  // Penjana AI KSSR/KSSM
  const [aiYear, setAiYear] = useState("Tahun 1");
  const [aiSubject, setAiSubject] = useState("Matematik");
  const [aiTopic, setAiTopic] = useState("");
  const [aiSpCode, setAiSpCode] = useState("");
  const [aiTargetTp, setAiTargetTp] = useState("TP3");
  const [isGenerating, setIsGenerating] = useState(false);
  const [showPromptPreview, setShowPromptPreview] = useState(false);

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

  // Senarai nota KSSR Matematik Tahun 1 ditapis
  const filteredCuratedLessons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return KSSR_MATEMATIK_TAHUN_1_LESSONS.filter((lesson) => {
      const matchesTopic =
        selectedTopicFilter === "all" ||
        String(lesson.topic_number) === String(selectedTopicFilter);
      if (!matchesTopic) return false;
      if (!q) return true;
      const m = lesson.meta || {};
      return (
        String(m.title || "").toLowerCase().includes(q) ||
        String(m.topic || "").toLowerCase().includes(q) ||
        String(m.subtopic || "").toLowerCase().includes(q) ||
        String(m.sp_code || "").toLowerCase().includes(q)
      );
    });
  }, [selectedTopicFilter, searchQuery]);

  const handleSelectCuratedLesson = (lessonObj) => {
    setActiveLesson(JSON.parse(JSON.stringify(lessonObj)));
  };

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
        const aiMeta = result.lesson.metadata || {};
        const resolvedTitle =
          aiMeta.title ||
          (chosenSp?.subtopic
            ? `${chosenSp.subtopic} (${chosenSp.sp_code})`
            : chosenSp?.title || aiTopic);

        const normalized = {
          ...result.lesson,
          id: `ai-${Date.now()}`,
          curriculum: curriculumType,
          is_fallback: !!result.is_fallback,
          meta: {
            ...aiMeta,
            subject: aiSubject,
            grade: aiYear,
            age_tier: aiMeta.age_tier || "early_primary",
            topic: aiTopic,
            sk_code: chosenSp?.sk_code || "1.1",
            sk_title: chosenSp?.sk_title || aiTopic,
            sp_code: chosenSp?.sp_code || "1.1.1",
            sp_title: chosenSp?.title || aiTopic,
            title: resolvedTitle,
            subtopic: chosenSp?.subtopic || chosenSp?.sk_title || aiTopic,
            tp_level: aiTargetTp,
            target_tp: aiTargetTp
          }
        };
        const qCount = normalized.blocks?.[5]?.content?.questions?.length || 0;
        const hasPoster = !!normalized.blocks?.[6]?.content?.poster?.posterTitle;

        setActiveLesson(normalized);
        setWorkspaceView("preview");
        toast({
          title: result.is_fallback
            ? "Templat Draf Dimuatkan (AI Luar Talian)"
            : "Draf AI Berjaya Dijana (Standard Pustaka KSSR)",
          description: result.is_fallback
            ? result.ai_error ||
              "Perkhidmatan AI tidak dapat dihubungi. Sila sunting teks nota secara manual atau pilih dari Pustaka KSSR."
            : `${resolvedTitle} · 8 blok lengkap, ${qCount} soalan PBD${hasPoster ? " & Poster Rumusan" : ""} sedia disemak.`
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

  const handlePublishLesson = async () => {
    if (!activeLesson) return;

    if (activeLesson.is_fallback) {
      toast({
        title: "Penerbitan Disekat (Templat Luar Talian)",
        description:
          "Draf ini dijana tanpa AI aktif. Sila sunting nota dan klik 'Simpan Draf' terlebih dahulu, atau gunakan nota rasmi dari Pustaka KSSR.",
        variant: "destructive"
      });
      return;
    }

    const meta = activeLesson.meta || activeLesson.metadata || {};
    setIsPublishing(true);
    setPublishProgress({ completed: 0, total: 0, reused: 0, generated: 0, label: "Menyemak audio sedia ada..." });

    try {
      const subjectName = meta.subject || "Matematik";
      const yearLevel = meta.grade || "Tahun 1";
      const topicName = meta.topic || "Nombor hingga 100";
      const subtopicName = meta.subtopic || "";
      const lessonTitle = meta.title || subtopicName || topicName || "Pelajaran KSSR";
      const skCode = meta.sk_code || "1.1";
      const spCode = meta.sp_code || "1.1.1";
      const targetTp = meta.tp_level || meta.target_tp || "TP3";

      // 1. Dapatkan manifest audio terdahulu dari Base44 supaya nota yang tidak berubah
      //    mengguna semula fail audio kekal sedia ada (tiada janaan berganda).
      const existingPublishedManifest = await fetchExistingPublishedManifest(base44, spCode);

      // 2. Pra-jana & muat naik HANYA klip suara yang baharu atau teksnya telah disunting ke storan kekal Base44
      const targetVoices =
        publishVoiceScope === "both" ? ["cikgu_aisyah", "cikgu_hakim"] : ["cikgu_aisyah"];

      const { enrichedLesson, stats } = await pregenerateAndUploadLessonAudio({
        base44,
        lesson: activeLesson,
        voices: targetVoices,
        existingManifest: existingPublishedManifest,
        onProgress: (prog) => setPublishProgress(prog)
      });

      // Kemas kini draf semasa & daftar manifest kekal supaya pratonton terus guna audio storan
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
        force_publish: true
      });
      const pubData = pubRes?.data;

      if (pubData?.success === false) {
        throw new Error(pubData?.error || "Gagal menerbitkan versi pelajaran.");
      }

      const key = enrichedLesson.id || meta.sp_code;
      setPublishedIds((prev) => ({ ...prev, [key]: true }));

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
  const isCurrentPublished = !!publishedIds[activeLesson?.id || activeMeta.sp_code];

  return (
    <div className="min-h-screen bg-[#0B1210] text-[#ECF4F0] flex flex-col">
      {/* Bar Atas 3-Zon (Studio Pentadbir) */}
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
                ? "text-white font-semibold"
                : "hover:text-white"
            }`}
          >
            Pustaka KSSR Tahun 1
          </button>
          <button
            type="button"
            onClick={() => setStudioMode("ai")}
            className={`whitespace-nowrap shrink-0 transition-colors ${
              studioMode === "ai" ? "text-white font-semibold" : "hover:text-white"
            }`}
          >
            Penjana Draf AI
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
            disabled={isPublishing || !activeLesson}
            className="px-4 py-2 rounded-xl bg-[#0F5132] hover:bg-[#146C43] disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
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

      {/* Kandungan Utama: 2 Lajur (Panel Kiri Pemilihan + Ruang Kerja Kanan Editor/Pratonton) */}
      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* PANEL KIRI: Senarai Nota KSSR Tahun 1 / Borang Penjana AI */}
        <aside className="lg:col-span-4 space-y-4">
          {/* Penukar Mod Mudah Alih / Panel */}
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
              <Sparkles className="w-3.5 h-3.5" /> Jana Draf AI
            </button>
          </div>

          {studioMode === "library" ? (
            <div className="bg-[#121C19] border border-[#1F2E29] rounded-2xl p-4 space-y-4">
              <div className="space-y-1">
                <h2 className="text-sm font-bold text-[#F0F7F4]">
                  Matematik Tahun 1 · KSSR Semakan
                </h2>
                <p className="text-xs text-[#8CA398] leading-relaxed">
                  {KSSR_MATEMATIK_TAHUN_1_LESSONS.length} modul lengkap meliputi kesemua 8 topik DSKP KPM. Pilih satu nota untuk sunting, pratonton atau terbit.
                </p>
              </div>

              {/* Carian & Penapis Topik */}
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

                <select
                  value={selectedTopicFilter}
                  onChange={(e) => setSelectedTopicFilter(e.target.value)}
                  className="w-full bg-[#0B1210] border border-[#243630] rounded-xl px-3 py-2 text-xs text-[#ECF4F0] outline-none"
                >
                  <option value="all">Semua 8 Topik KSSR Tahun 1</option>
                  {KSSR_MATEMATIK_TAHUN_1_TOPICS.map((t) => (
                    <option key={t.number} value={t.number}>
                      Topik {t.number}: {t.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Senarai Modul */}
              <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
                {filteredCuratedLessons.map((lessonObj) => {
                  const m = lessonObj.meta;
                  const isSelected = activeLesson?.id === lessonObj.id;
                  const isDone = !!publishedIds[lessonObj.id];

                  return (
                    <button
                      key={lessonObj.id}
                      type="button"
                      onClick={() => handleSelectCuratedLesson(lessonObj)}
                      className={`w-full p-3.5 rounded-xl border text-left transition-colors space-y-1 ${
                        isSelected
                          ? "bg-[#1A2D25] border-[#34D399]/60"
                          : "bg-[#0E1714] border-[#1F2E29] hover:border-[#2F463D]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] text-[#8CA398]">
                        <span>
                          Topik {lessonObj.topic_number} · SP {m.sp_code}
                        </span>
                        {isDone && (
                          <span className="text-[#34D399] font-semibold">Diterbitkan</span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-[#F0F7F4] leading-snug">
                        {m.subtopic || m.title}
                      </p>
                      <p className="text-[11px] text-[#7E968B]">
                        {m.topic} · {m.tp_level}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="bg-[#121C19] border border-[#1F2E29] rounded-2xl p-5 space-y-4">
              <div className="space-y-1">
                <h2 className="text-sm font-bold text-[#F0F7F4]">Penjana Draf Pelajaran AI</h2>
                <p className="text-xs text-[#8CA398] leading-relaxed">
                  Pilih Standard Pembelajaran (SP) rasmi DSKP untuk menjana draf 8 blok yang boleh disunting sepenuhnya.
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
                    : "Jana Draf Pelajaran KSSR"}
                </button>

                <div className="pt-2 border-t border-[#1F2E29] space-y-2">
                  <p className="text-[11px] text-[#7E968B] leading-relaxed">
                    Prompt diselaraskan dengan standard Pustaka KSSR: kisah harian Malaysia, rajah SVG berwarna, nota CPA, Poster Rumusan, 3 Kad Imbas &amp; bank 10 soalan PBD.
                  </p>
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

        {/* PANEL KANAN: Editor 8 Blok atau Pratonton Sebenar Murid */}
        <section className="lg:col-span-8 space-y-4">
          {/* Bar penukar Editor / Pratonton Murid */}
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
                <Edit3 className="w-3.5 h-3.5" /> Sunting Nota & Kuiz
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
                <Eye className="w-3.5 h-3.5" /> Pratonton Paparan Murid
              </button>
            </div>

            <div className="text-xs text-[#8CA398] tabular-nums">
              {activeLesson?.blocks?.length || 0} blok ·{" "}
              {activeLesson?.is_curated_kssr ? "Pustaka Rasmi KSSR" : "Draf Suntingan"}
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
                  Untuk mengelakkan nota tidak lengkap diterbitkan kepada murid, sila sunting teks & soalan kuiz dahulu kemudian klik "Simpan Draf", atau pilih modul sedia ada daripada Pustaka KSSR Tahun 1.
                </p>
              </div>
            </div>
          )}

          {workspaceView === "editor" ? (
            <InteractiveLessonEditor
              lesson={activeLesson}
              onChange={(updated) => setActiveLesson(updated)}
              onSave={(saved) => {
                setActiveLesson({ ...saved, is_fallback: false });
                toast({
                  title: "Draf Disimpan",
                  description: "Perubahan nota, aktiviti dan kuiz telah dikemas kini."
                });
              }}
            />
          ) : (
            <div className="p-4 sm:p-6 bg-[#F7F5EE] rounded-2xl border border-[#1F2E29]">
              <LessonShellRenderer
                key={activeLesson?.id || activeMeta.sp_code}
                lessonShell={activeLesson}
                studentName="Aiman"
                onLessonComplete={() => {
                  toast({
                    title: "Pratonton Selesai",
                    description: "Murid berjaya menamatkan kesemua 5 tahap pelajaran ini."
                  });
                }}
              />
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
