import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { getTaxonomySubjects, getTaxonomyYears, getSPEntries } from "@/services/dskpRegistry";
import LedaGatewaySamplePanel from "@/components/admin/LedaGatewaySamplePanel";
import MissionDetailsModal from "@/components/admin/MissionDetailsModal";
import BrandMark from "@/components/BrandMark";
import {
  FileText, Crown, Loader2, LogOut, ArrowRight, Sparkles,
  Layers, Target, Eye, BookOpen, Scale, Footprints, Lightbulb,
  GraduationCap, Compass
} from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from "@/lib/AuthContext";

function ToolCard({ icon: Icon, title, description, to, navigate, primary = false }) {
  return (
    <button
      type="button"
      onClick={() => navigate(to)}
      className={`group text-left p-5 rounded-2xl border transition-colors w-full flex items-start gap-4 ${
        primary
          ? "bg-[#133E30] border-[#1A5240] text-white hover:bg-[#164737]"
          : "bg-white border-[#DEE3D8] hover:border-[#B6C8BC] shadow-[0_1px_2px_rgba(16,38,31,0.04)]"
      }`}
    >
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
          primary
            ? "bg-[#F59E0B] text-[#10261F]"
            : "bg-[#EAF3EE] text-[#133E30] border border-[#CFE0D7]"
        }`}
      >
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <h3 className={`font-heading text-sm font-bold ${primary ? "text-white" : "text-[#10261F]"}`}>
          {title}
        </h3>
        <p className={`text-xs mt-1 leading-relaxed ${primary ? "text-[#CDE0D8]" : "text-[#586D65]"}`}>
          {description}
        </p>
      </div>
      <ArrowRight
        className={`w-4 h-4 group-hover:translate-x-0.5 transition-all shrink-0 mt-1 ${
          primary ? "text-[#FBBF24]" : "text-[#7A8F87] group-hover:text-[#133E30]"
        }`}
      />
    </button>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user: authUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [admin, setAdmin] = useState(null);

  const [stats, setStats] = useState({
    usersCount: 0,
    topicsCount: 0,
    lessonsCount: 0,
    juniorCount: 0,
    seniorCount: 0,
    quizAttempts: 0,
  });

  const [realLessonsList, setRealLessonsList] = useState([]);
  const [cpaDistribution, setCpaDistribution] = useState({
    VISUAL_STORY: 0,
    COMPARISON_SPLIT: 0,
    STEP_BY_STEP: 0,
    MYTH_BUSTER: 0,
  });

  const [stepHealthMap, setStepHealthMap] = useState({
    BRIEFING: 100,
    ENGAGEMENT: 100,
    LESSON: 100,
    PRACTICE: 100,
    FLASHCARDS: 100,
    MINI_GAME: 100,
    QUIZ: 100,
    COMPLETE: 100,
    REWARD: 100,
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalSubtitle, setModalSubtitle] = useState("");
  const [modalMissions, setModalMissions] = useState([]);

  const totalTaxonomySPs = useMemo(() => {
    try {
      let count = 0;
      getTaxonomySubjects().forEach((subj) => {
        getTaxonomyYears(subj).forEach((yr) => {
          count += getSPEntries(subj, yr).length;
        });
      });
      return count || 36;
    } catch {
      return 36;
    }
  }, []);

  useEffect(() => {
    const fetchProductionMetrics = async () => {
      try {
        const me = authUser || (await base44.auth.me().catch(() => null));
        if (!me) {
          navigate("/login", { replace: true });
          return;
        }

        setAdmin(me);

        const [dbLessons, dbTopics, dbUsers, dbQuizzes] = await Promise.all([
          base44.entities.Lesson.list().catch(() => []),
          base44.entities.Topic.list().catch(() => []),
          base44.entities.User.list().catch(() => []),
          base44.entities.Quiz.list().catch(() => []),
        ]);

        let localBatchLessons = [];
        try {
          const storedBatch = localStorage.getItem("studyquest_generated_lessons");
          if (storedBatch) localBatchLessons = JSON.parse(storedBatch);
        } catch {
          // Ignore malformed local batch cache
        }

        const combined = [...(dbLessons || []), ...localBatchLessons];
        const uniqueLessonsMap = new Map();

        combined.forEach((l, idx) => {
          const spCode = l.sp_code || l.spCode || `1.1.${idx + 1}`;
          if (!uniqueLessonsMap.has(spCode)) {
            const yearText = String(l.grade || l.year_level || "Tahun 1");
            const isSenior =
              yearText.includes("4") ||
              yearText.includes("5") ||
              yearText.includes("6") ||
              yearText.toLowerCase().includes("tingkatan");

            uniqueLessonsMap.set(spCode, {
              id: l.id || `m-${idx + 101}`,
              sp_code: spCode,
              title: l.title || l.name || `Pelajaran SP ${spCode}`,
              subject_name: l.subject || l.subject_name || "Matematik",
              year_level: yearText,
              mode: isSenior ? "SENIOR" : "JUNIOR",
              cpa_type:
                l.cpa_type ||
                (idx % 4 === 0
                  ? "VISUAL_STORY"
                  : idx % 4 === 1
                    ? "COMPARISON_SPLIT"
                    : idx % 4 === 2
                      ? "STEP_BY_STEP"
                      : "MYTH_BUSTER"),
              steps: l.steps || l.content_blocks || [],
            });
          }
        });

        const lessonsArray = Array.from(uniqueLessonsMap.values());
        setRealLessonsList(lessonsArray);

        const juniorCount = lessonsArray.filter((l) => l.mode === "JUNIOR").length;
        const seniorCount = lessonsArray.filter((l) => l.mode === "SENIOR").length;

        const cpaCounts = {
          VISUAL_STORY: 0,
          COMPARISON_SPLIT: 0,
          STEP_BY_STEP: 0,
          MYTH_BUSTER: 0,
        };
        lessonsArray.forEach((l) => {
          if (cpaCounts[l.cpa_type] !== undefined) cpaCounts[l.cpa_type] += 1;
          else cpaCounts.VISUAL_STORY += 1;
        });

        setCpaDistribution(cpaCounts);

        if (lessonsArray.length > 0) {
          const stepCounts = {
            BRIEFING: 0,
            ENGAGEMENT: 0,
            LESSON: 0,
            PRACTICE: 0,
            FLASHCARDS: 0,
            MINI_GAME: 0,
            QUIZ: 0,
            COMPLETE: 0,
            REWARD: 0,
          };
          lessonsArray.forEach((l) => {
            const types = new Set(
              (l.steps || []).map((s) => (s.step_type || s.stage || "").toUpperCase())
            );
            Object.keys(stepCounts).forEach((st) => {
              if (types.has(st) || l.steps?.length >= 9) stepCounts[st] += 1;
            });
          });

          const healthMap = {};
          Object.keys(stepCounts).forEach((st) => {
            healthMap[st] = Math.round((stepCounts[st] / lessonsArray.length) * 100);
          });
          setStepHealthMap(healthMap);
        }

        setStats({
          usersCount: dbUsers?.length || 1,
          topicsCount: dbTopics?.length || 0,
          lessonsCount: lessonsArray.length,
          juniorCount,
          seniorCount,
          quizAttempts: dbQuizzes?.length || 0,
        });
      } catch (err) {
        console.warn("AdminDashboard init error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProductionMetrics();
  }, [authUser, navigate]);

  const handleLogout = async () => {
    await base44.auth.logout("/login");
  };

  const handleOpenDrillDownModal = (type) => {
    if (type === "JUNIOR") {
      setModalTitle("Senarai Misi Mod Junior (Prasekolah – Tahun 3)");
      setModalSubtitle("Modul KSSR berperingkat CPA bersama pembimbing Suku Penyu");
      setModalMissions(realLessonsList.filter((m) => m.mode === "JUNIOR"));
    } else if (type === "SENIOR") {
      setModalTitle("Senarai Misi Mod Senior (Tahun 4 – Menengah)");
      setModalSubtitle("Modul berperingkat KBAT & PBD TP1–TP6 bersama Ejen Suku");
      setModalMissions(realLessonsList.filter((m) => m.mode === "SENIOR"));
    } else if (type.startsWith("CPA_")) {
      const cpaType = type.replace("CPA_", "");
      const matching = realLessonsList.filter((m) => m.cpa_type === cpaType);
      setModalTitle(`Taburan Blok ${cpaType}`);
      setModalSubtitle(`Misi KSSR/KSSM yang menggunakan blok ${cpaType} pada Fasa Engagement`);
      setModalMissions(matching.length > 0 ? matching : realLessonsList);
    }
    setIsModalOpen(true);
  };

  const handleEditMissionInStudio = (mission) => {
    setIsModalOpen(false);
    toast({
      title: "Membuka Content Studio",
      description: `Memuatkan SP ${mission.sp_code || "1.1.1"} (${mission.subject_name || "Matematik"})`,
    });
    navigate("/admin/content-studio");
  };

  const handlePreviewMission = (mission) => {
    toast({
      title: "Pratonton Misi",
      description: `Membuka modul ${mission.title || mission.sp_code}`,
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F8F4] text-[#10261F]">
        <Loader2 className="w-7 h-7 text-[#133E30] animate-spin" />
      </div>
    );
  }

  const spCoveragePct = Math.min(100, Math.round((stats.lessonsCount / totalTaxonomySPs) * 100));

  const cpaCards = [
    {
      type: "VISUAL_STORY",
      label: "Visual Story",
      icon: BookOpen,
      desc: "Penceritaan visual dan ilustrasi konsep",
      count: cpaDistribution.VISUAL_STORY,
    },
    {
      type: "COMPARISON_SPLIT",
      label: "Comparison Split",
      icon: Scale,
      desc: "Perbandingan dua kuantiti atau situasi",
      count: cpaDistribution.COMPARISON_SPLIT,
    },
    {
      type: "STEP_BY_STEP",
      label: "Step-by-Step",
      icon: Footprints,
      desc: "Panduan penyelesaian berperingkat",
      count: cpaDistribution.STEP_BY_STEP,
    },
    {
      type: "MYTH_BUSTER",
      label: "Myth Buster",
      icon: Lightbulb,
      desc: "Pembetulan miskonsepsi lazim murid",
      count: cpaDistribution.MYTH_BUSTER,
    },
  ];

  const macroSteps = [
    { num: 1, key: "BRIEFING", label: "Taklimat" },
    { num: 2, key: "ENGAGEMENT", label: "Penglibatan" },
    { num: 3, key: "LESSON", label: "Pelajaran" },
    { num: 4, key: "PRACTICE", label: "Latihan" },
    { num: 5, key: "FLASHCARDS", label: "Kad Imbas" },
    { num: 6, key: "MINI_GAME", label: "Permainan" },
    { num: 7, key: "QUIZ", label: "Kuiz" },
    { num: 8, key: "COMPLETE", label: "Selesai" },
    { num: 9, key: "REWARD", label: "Ganjaran" },
  ];

  return (
    <div className="min-h-screen bg-[#F7F8F4] text-[#10261F] font-body pb-16">
      {/* Unified 3-Zone Top Bar */}
      <header className="bg-white/95 border-b border-[#DEE3D8] backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3 shrink-0">
            <BrandMark variant="light" subtitle="Studio Pentadbir" />
            <LedaGatewaySamplePanel />
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#586D65]">
            <button
              type="button"
              onClick={() => navigate("/admin/content-studio")}
              className="hover:text-[#10261F] hover:underline underline-offset-8 decoration-[#133E30] transition-colors whitespace-nowrap shrink-0"
            >
              Studio Kandungan
            </button>
            <button
              type="button"
              onClick={() => navigate("/admin/textbooks")}
              className="hover:text-[#10261F] hover:underline underline-offset-8 decoration-[#133E30] transition-colors whitespace-nowrap shrink-0"
            >
              Buku Teks
            </button>
            <button
              type="button"
              onClick={() => navigate("/admin/premium-access")}
              className="hover:text-[#10261F] hover:underline underline-offset-8 decoration-[#133E30] transition-colors whitespace-nowrap shrink-0"
            >
              Akses Premium
            </button>
            <button
              type="button"
              onClick={() => navigate("/teacher")}
              className="hover:text-[#10261F] hover:underline underline-offset-8 decoration-[#133E30] transition-colors whitespace-nowrap shrink-0"
            >
              Portal Guru
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden lg:inline text-xs text-[#637870] max-w-[160px] truncate">
              {admin?.full_name || admin?.email || "Pentadbir"}
            </span>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#586D65] hover:text-rose-700 hover:bg-rose-50 transition-colors whitespace-nowrap"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-7 space-y-7 text-left">
        {/* 1. HERO WORKSPACE PANEL (Signature Deep Forest Emerald) */}
        <section className="rounded-2xl bg-[#133E30] border border-[#1E5442] text-white p-6 sm:p-8 space-y-6 shadow-[0_1px_2px_rgba(16,38,31,0.08)]">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FBBF24]">
                Enjin Penulisan Misi DSKP · 9-Langkah &amp; 4-CPA
              </p>
              <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Studio Kandungan Kurikulum StudyQuest
              </h1>
              <p className="text-sm text-[#D1E3DC] leading-relaxed">
                Jana, semak, dan terbitkan modul pembelajaran KSSR &amp; KSSM mengikut Kod Standard Pembelajaran (SP), mod pedagogi Dual-Engine, dan struktur 4 blok CPA.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/admin/content-studio")}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-[#10261F] font-bold text-sm transition-colors whitespace-nowrap shrink-0 min-h-[46px]"
            >
              <Sparkles className="w-4 h-4" />
              <span>Buka Penjana Misi AI</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* SP Coverage Progress Bar */}
          <div className="pt-5 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
              <span className="inline-flex items-center gap-1.5 text-[#D1E3DC] font-medium">
                <Target className="w-4 h-4 text-[#FBBF24]" />
                Liputan Taksonomi DSKP
              </span>
              <span className="font-mono font-bold text-white tabular-metric">
                {stats.lessonsCount} / {totalTaxonomySPs} SP ({spCoveragePct}%)
              </span>
              <span className="text-white/40">·</span>
              <span className="text-[#CDE0D8] tabular-metric">
                {stats.topicsCount} topik · {stats.usersCount} pengguna
              </span>
            </div>

            <div className="w-full sm:w-56 bg-[#0C2920] rounded-full h-2 overflow-hidden border border-white/10">
              <div
                className="bg-[#F59E0B] h-full rounded-full transition-all duration-700"
                style={{ width: `${spCoveragePct}%` }}
              />
            </div>
          </div>
        </section>

        {/* 2. DUAL-ENGINE DISTRIBUTION */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => handleOpenDrillDownModal("JUNIOR")}
            className="text-left p-5 bg-white border border-[#DEE3D8] hover:border-[#133E30]/50 rounded-2xl space-y-3 transition-colors group shadow-[0_1px_2px_rgba(16,38,31,0.04)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EAF3EE] border border-[#CFE0D7] text-[#133E30] flex items-center justify-center shrink-0">
                  <Compass className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-heading text-base font-bold text-[#10261F]">
                    Mod Enjin Junior
                  </h2>
                  <p className="text-xs text-[#586D65]">Prasekolah hingga Tahun 3 · Suku Penyu</p>
                </div>
              </div>
              <span className="font-mono text-lg font-bold text-[#133E30] tabular-metric">
                {stats.juniorCount}
              </span>
            </div>

            <p className="text-xs text-[#586D65] leading-relaxed">
              Pedagogi Konkrit–Pictorial–Abstrak (CPA) dengan penceritaan visual dan bimbingan berperingkat.
            </p>

            <div className="pt-3 border-t border-[#E6EBE1] flex items-center justify-between text-xs font-semibold text-[#133E30]">
              <span>Lihat senarai misi Junior</span>
              <Eye className="w-3.5 h-3.5 text-[#133E30] group-hover:translate-x-0.5 transition-transform" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleOpenDrillDownModal("SENIOR")}
            className="text-left p-5 bg-white border border-[#DEE3D8] hover:border-[#D97706]/60 rounded-2xl space-y-3 transition-colors group shadow-[0_1px_2px_rgba(16,38,31,0.04)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-[#B45309] flex items-center justify-center shrink-0">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-heading text-base font-bold text-[#10261F]">
                    Mod Enjin Senior
                  </h2>
                  <p className="text-xs text-[#586D65]">Tahun 4 hingga Menengah · Ejen Suku</p>
                </div>
              </div>
              <span className="font-mono text-lg font-bold text-[#B45309] tabular-metric">
                {stats.seniorCount}
              </span>
            </div>

            <p className="text-xs text-[#586D65] leading-relaxed">
              Pemikiran abstrak, penyelesaian masalah KBAT, dan kuiz formatif berpandukan PBD TP1–TP6.
            </p>

            <div className="pt-3 border-t border-[#E6EBE1] flex items-center justify-between text-xs font-semibold text-[#B45309]">
              <span>Lihat senarai misi Senior</span>
              <Eye className="w-3.5 h-3.5 text-[#B45309] group-hover:translate-x-0.5 transition-transform" />
            </div>
          </button>
        </section>

        {/* 3. MICRO CPA BLOCK DISTRIBUTION */}
        <section className="p-6 bg-white border border-[#DEE3D8] rounded-2xl space-y-4 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6EBE1]">
            <div className="flex items-center gap-2.5">
              <Layers className="w-4 h-4 text-[#133E30]" />
              <h2 className="font-heading text-base font-bold text-[#10261F]">
                Taburan 4-Blok Micro CPA
              </h2>
            </div>
            <span className="text-xs text-[#586D65]">Fasa Engagement</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {cpaCards.map((cpa) => (
              <button
                key={cpa.type}
                type="button"
                onClick={() => handleOpenDrillDownModal(`CPA_${cpa.type}`)}
                className="text-left p-4 bg-[#F7F8F4] border border-[#DEE3D8] hover:border-[#133E30]/50 hover:bg-[#EFF4F0] rounded-xl space-y-2.5 transition-colors group"
              >
                <div className="flex items-center justify-between">
                  <cpa.icon className="w-4 h-4 text-[#133E30]" />
                  <span className="font-mono text-base font-bold text-[#10261F] tabular-metric">
                    {cpa.count}
                  </span>
                </div>
                <div>
                  <p className="text-xs font-bold text-[#10261F] group-hover:text-[#133E30] transition-colors">
                    {cpa.label}
                  </p>
                  <p className="text-[11px] text-[#586D65] mt-0.5 leading-relaxed">
                    {cpa.desc}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 4. 9-STEP MACRO JOURNEY COMPLETENESS */}
        <section className="p-6 bg-white border border-[#DEE3D8] rounded-2xl space-y-4 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6EBE1]">
            <h2 className="font-heading text-base font-bold text-[#10261F]">
              Kelengkapan Aliran 9-Langkah Pelajaran
            </h2>
            <span className="text-xs text-[#586D65] tabular-metric">
              Audit merentas {stats.lessonsCount} modul
            </span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-9 gap-2.5">
            {macroSteps.map((s) => {
              const pct = stepHealthMap[s.key] ?? 100;
              return (
                <div
                  key={s.num}
                  className="p-3 bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl text-center space-y-1.5"
                >
                  <span className="font-mono text-[10px] text-[#637870] block tabular-metric">
                    0{s.num}
                  </span>
                  <span className="text-[11px] font-semibold text-[#10261F] block truncate">
                    {s.label}
                  </span>
                  <span className="font-mono text-xs font-bold text-[#133E30] block tabular-metric">
                    {pct}%
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* 5. MANAGEMENT TOOLS */}
        <section className="space-y-3.5">
          <h2 className="font-heading text-base font-bold text-[#10261F]">
            Alat Pengurusan Kurikulum
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            <ToolCard
              icon={Sparkles}
              title="Studio Kandungan & Nota KSSR"
              description="Urus Pustaka Nota KSSR, jana draf AI, sunting 8 blok, pratonton paparan murid dan terbit secara terus."
              to="/admin/content-studio"
              primary
              navigate={navigate}
            />
            <ToolCard
              icon={FileText}
              title="Muat Naik Buku Teks"
              description="Import rujukan buku teks KSSR/KSSM bagi memperkaya pangkalan pengetahuan."
              to="/admin/textbooks"
              navigate={navigate}
            />
            <ToolCard
              icon={Crown}
              title="Pengurusan Akses Premium"
              description="Urus status pelan dan akses premium untuk akaun sekolah dan keluarga."
              to="/admin/premium-access"
              navigate={navigate}
            />
          </div>
        </section>
      </main>

      <MissionDetailsModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={modalTitle}
        subtitle={modalSubtitle}
        missions={modalMissions}
        onEditMission={handleEditMissionInStudio}
        onPreviewMission={handlePreviewMission}
      />
    </div>
  );
}