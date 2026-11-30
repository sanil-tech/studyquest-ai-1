import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { getTaxonomySubjects, getTaxonomyYears, getSPEntries } from "@/services/dskpRegistry";
import MissionDetailsModal from "@/components/admin/MissionDetailsModal";
import BrandMark from "@/components/BrandMark";
import {
  Edit3, FileText, Crown, Loader2, LogOut, Plus, ArrowRight, Sparkles,
  Layers, Target, Eye, BookOpen, Scale, Footprints, Lightbulb,
  GraduationCap, Compass, BarChart3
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
          ? "bg-[#152B23] border-[#2A5948] hover:border-[#34D399]/70"
          : "bg-[#121C19] border-[#1F2E29] hover:border-[#2F4A40]"
      }`}
    >
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
          primary
            ? "bg-[#F59E0B] text-[#10261F]"
            : "bg-[#1A2924] text-[#34D399] border border-[#263C34]"
        }`}
      >
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="font-heading text-sm font-bold text-[#F4F7F4] group-hover:text-white">
          {title}
        </h3>
        <p className="text-xs text-[#8FA89F] mt-1 leading-relaxed">{description}</p>
      </div>
      <ArrowRight className="w-4 h-4 text-[#6B847B] group-hover:text-[#F59E0B] group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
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
      <div className="min-h-screen flex items-center justify-center bg-[#0B1210] text-[#E8F0EC]">
        <Loader2 className="w-7 h-7 text-[#34D399] animate-spin" />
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
    <div className="min-h-screen bg-[#0B1210] text-[#EFF4F0] font-body pb-16">
      {/* Studio Top Bar */}
      <header className="bg-[#101916]/95 border-b border-[#1F2E29] backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <BrandMark variant="dark" subtitle="Studio Pentadbir Kurikulum" />
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate("/teacher")}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#A7BDB5] hover:text-white hover:bg-[#182520] transition-colors whitespace-nowrap"
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Portal Guru</span>
            </button>

            <span className="hidden md:inline text-xs text-[#7F988F] max-w-[160px] truncate">
              {admin?.full_name || admin?.email || "Pentadbir"}
            </span>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#A7BDB5] hover:text-rose-300 hover:bg-[#1B2622] transition-colors whitespace-nowrap"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-7 space-y-7 text-left">
        {/* 1. HERO WORKSPACE PANEL */}
        <section className="rounded-2xl bg-[#121E1A] border border-[#243931] p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#34D399]">
                Enjin Penulisan Misi DSKP · 9-Langkah &amp; 4-CPA
              </p>
              <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Studio Kandungan Kurikulum StudyQuest
              </h1>
              <p className="text-sm text-[#9DB4AC] leading-relaxed">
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
          <div className="pt-5 border-t border-[#1F312A] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
              <span className="inline-flex items-center gap-1.5 text-[#9DB4AC] font-medium">
                <Target className="w-4 h-4 text-[#F59E0B]" />
                Liputan Taksonomi DSKP
              </span>
              <span className="font-mono font-bold text-white tabular-metric">
                {stats.lessonsCount} / {totalTaxonomySPs} SP ({spCoveragePct}%)
              </span>
              <span className="text-[#4F685F]">·</span>
              <span className="text-[#9DB4AC] tabular-metric">
                {stats.topicsCount} topik · {stats.usersCount} pengguna
              </span>
            </div>

            <div className="w-full sm:w-56 bg-[#0B1210] rounded-full h-2 overflow-hidden border border-[#1F312A]">
              <div
                className="bg-[#34D399] h-full rounded-full transition-all duration-700"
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
            className="text-left p-5 bg-[#121C19] border border-[#1F2E29] hover:border-[#34D399]/60 rounded-2xl space-y-3 transition-colors group"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#163028] text-[#34D399] flex items-center justify-center shrink-0">
                  <Compass className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-heading text-base font-bold text-white">
                    Mod Enjin Junior
                  </h2>
                  <p className="text-xs text-[#8FA89F]">Prasekolah hingga Tahun 3 · Suku Penyu</p>
                </div>
              </div>
              <span className="font-mono text-lg font-bold text-[#34D399] tabular-metric">
                {stats.juniorCount}
              </span>
            </div>

            <p className="text-xs text-[#9DB4AC] leading-relaxed">
              Pedagogi Konkrit–Pictorial–Abstrak (CPA) dengan penceritaan visual dan bimbingan berperingkat.
            </p>

            <div className="pt-3 border-t border-[#1C2A25] flex items-center justify-between text-xs font-semibold text-[#C8DBD3]">
              <span>Lihat senarai misi Junior</span>
              <Eye className="w-3.5 h-3.5 text-[#34D399] group-hover:translate-x-0.5 transition-transform" />
            </div>
          </button>

          <button
            type="button"
            onClick={() => handleOpenDrillDownModal("SENIOR")}
            className="text-left p-5 bg-[#121C19] border border-[#1F2E29] hover:border-[#F59E0B]/60 rounded-2xl space-y-3 transition-colors group"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#2B2313] text-[#F59E0B] flex items-center justify-center shrink-0">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-heading text-base font-bold text-white">
                    Mod Enjin Senior
                  </h2>
                  <p className="text-xs text-[#8FA89F]">Tahun 4 hingga Menengah · Ejen Suku</p>
                </div>
              </div>
              <span className="font-mono text-lg font-bold text-[#F59E0B] tabular-metric">
                {stats.seniorCount}
              </span>
            </div>

            <p className="text-xs text-[#9DB4AC] leading-relaxed">
              Pemikiran abstrak, penyelesaian masalah KBAT, dan kuiz formatif berpandukan PBD TP1–TP6.
            </p>

            <div className="pt-3 border-t border-[#1C2A25] flex items-center justify-between text-xs font-semibold text-[#C8DBD3]">
              <span>Lihat senarai misi Senior</span>
              <Eye className="w-3.5 h-3.5 text-[#F59E0B] group-hover:translate-x-0.5 transition-transform" />
            </div>
          </button>
        </section>

        {/* 3. MICRO CPA BLOCK DISTRIBUTION */}
        <section className="p-6 bg-[#121C19] border border-[#1F2E29] rounded-2xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#1D2B26]">
            <div className="flex items-center gap-2.5">
              <Layers className="w-4 h-4 text-[#34D399]" />
              <h2 className="font-heading text-base font-bold text-white">
                Taburan 4-Blok Micro CPA
              </h2>
            </div>
            <span className="text-xs text-[#8FA89F]">Fasa Engagement</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {cpaCards.map((cpa) => (
              <button
                key={cpa.type}
                type="button"
                onClick={() => handleOpenDrillDownModal(`CPA_${cpa.type}`)}
                className="text-left p-4 bg-[#0D1512] border border-[#1E2D27] hover:border-[#34D399]/60 rounded-xl space-y-2.5 transition-colors group"
              >
                <div className="flex items-center justify-between">
                  <cpa.icon className="w-4 h-4 text-[#34D399]" />
                  <span className="font-mono text-base font-bold text-white tabular-metric">
                    {cpa.count}
                  </span>
                </div>
                <div>
                  <p className="text-xs font-bold text-[#EFF4F0] group-hover:text-[#34D399] transition-colors">
                    {cpa.label}
                  </p>
                  <p className="text-[11px] text-[#849E95] mt-0.5 leading-relaxed">
                    {cpa.desc}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 4. 9-STEP MACRO JOURNEY COMPLETENESS */}
        <section className="p-6 bg-[#121C19] border border-[#1F2E29] rounded-2xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#1D2B26]">
            <h2 className="font-heading text-base font-bold text-white">
              Kelengkapan Aliran 9-Langkah Pelajaran
            </h2>
            <span className="text-xs text-[#8FA89F] tabular-metric">
              Audit merentas {stats.lessonsCount} modul
            </span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-9 gap-2.5">
            {macroSteps.map((s) => {
              const pct = stepHealthMap[s.key] ?? 100;
              return (
                <div
                  key={s.num}
                  className="p-3 bg-[#0D1512] border border-[#1E2D27] rounded-xl text-center space-y-1.5"
                >
                  <span className="font-mono text-[10px] text-[#7D978E] block tabular-metric">
                    0{s.num}
                  </span>
                  <span className="text-[11px] font-semibold text-[#E8F0EC] block truncate">
                    {s.label}
                  </span>
                  <span className="font-mono text-xs font-bold text-[#34D399] block tabular-metric">
                    {pct}%
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* 5. MANAGEMENT TOOLS */}
        <section className="space-y-3.5">
          <h2 className="font-heading text-base font-bold text-[#E8F0EC]">
            Alat Pengurusan Kurikulum
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            <ToolCard
              icon={Sparkles}
              title="Content Studio AI"
              description="Jana, semak, dan terbitkan kandungan 9-Langkah KSSR & KSSM secara terus."
              to="/admin/content-studio"
              primary
              navigate={navigate}
            />
            <ToolCard
              icon={Plus}
              title="Cipta Sumber Pelajaran"
              description="Tambah bahan video, nota, infografik, dan soalan kuiz secara manual."
              to="/admin/lesson-resources"
              navigate={navigate}
            />
            <ToolCard
              icon={Edit3}
              title="Kemaskini Pelajaran"
              description="Sunting atau susun semula pelajaran sedia ada dalam pangkalan data."
              to="/admin/edit-lesson"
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