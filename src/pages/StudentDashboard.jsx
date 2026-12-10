import { base44RecordTime, recordTimeLabel } from "@/lib/recordTime.mjs";
import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import {
  BookOpen, Award, UserCheck, UserX, ShieldAlert, Sparkles, Coins,
  Lock, Compass, Flame, Star, ShoppingBag, Users, ArrowRight, CheckCircle2, ChevronDown
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import moment from "moment";
import MissionCard from "@/components/student/MissionCard";
import AvatarEvolutionCard from "@/components/student/AvatarEvolutionCard";
import RecommendationCard from "@/components/student/RecommendationCard";
import AILearningCoach from "@/components/student/AILearningCoach";
import KSSRMasteryMap from "@/components/student/KSSRMasteryMap";
import AvatarShop from "@/components/student/AvatarShop";
import { parseOwnedItems, parseEquippedItems } from "@/lib/avatarSystem";
import { useViewMode } from "@/lib/ViewModeContext";
import { useAuth } from "@/lib/AuthContext";
import { getChildSessionToken } from "@/lib/childSessionToken";

export default function StudentDashboard() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { returnToParentMode } = useViewMode();
  const { user: authUser } = useAuth();

  const [dashboardState, setDashboardState] = useState({
    user: null,
    activeChildId: null,
    progress: { level: 1, total_xp: 0, streak_days: 0 },
    wallet: { balance: 0 },
    sessions: [],
    quizzes: [],
    pendingRequests: [],
    diagnosticSession: null,
    creatureId: "otan",
    ownedItems: [],
    equippedItems: {},
    skillProfiles: [],
    kssrSummary: {},
    activeRecommendation: null,
  });
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [showAvatarShop, setShowAvatarShop] = useState(false);
  const [learningInsights, setLearningInsights] = useState(null);

  const handleStartMission = useCallback((mission) => {
    if (!mission?.assessment_id) {
      toast({
        title: "Misi Belum Sedia",
        description: "Misi adaptif belum sedia untuk dilancarkan.",
        variant: "destructive",
      });
      return;
    }
    const queueId = mission.id || "";
    navigate(`/quiz/${mission.assessment_id}?adaptive=true&queue_id=${queueId}`);
  }, [navigate, toast]);

  // Load Dashboard Data
  const loadDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const currentUser = authUser || await base44.auth.me().catch(() => null);

      if (!currentUser) throw new Error("No user");

      const activeChildId = currentUser.app_role === "parent"
        ? localStorage.getItem("active_child_session")
        : null;

      let studentUser = currentUser;
      let progress = { level: 1, total_xp: 0, streak_days: 0 };
      let wallet = { balance: 0 };
      let sessions = [];
      let quizzes = [];
      let pendingRequests = [];
      let diagnosticSession = null;
      let skillProfiles = [];
      let kssrSummary = {};
      let activeRecommendation = null;

      const targetStudentId = activeChildId || currentUser.id;
      const childToken = getChildSessionToken() || undefined;

      // 1. Fetch AI Learning Insights Layer
      try {
        const insightsRes = await base44.functions.invoke("getStudentLearningInsights", {
          student_id: targetStudentId,
          ...(childToken ? { child_session_token: childToken } : {}),
        });
        if (insightsRes.data?.success) {
          setLearningInsights(insightsRes.data);
        }
      } catch (err) {
        console.warn("getStudentLearningInsights fallback:", err);
      }

      // 2. Fetch Aggregated Package
      let pkgSuccess = false;
      try {
        const pkgRes = await base44.functions.invoke("getStudentDashboardPackage", {
          student_id: targetStudentId,
          ...(childToken ? { child_session_token: childToken } : {}),
        });

        if (pkgRes.data?.success) {
          pkgSuccess = true;
          progress = pkgRes.data.progress || progress;
          wallet = pkgRes.data.wallet || wallet;
          skillProfiles = pkgRes.data.skillProfiles || [];
          kssrSummary = pkgRes.data.kssrSummary || {};
          activeRecommendation = pkgRes.data.activeRecommendation || null;
          quizzes = pkgRes.data.quizAttempts || [];
          sessions = pkgRes.data.studySessions || [];
          if (pkgRes.data.user) {
            studentUser = { ...studentUser, ...pkgRes.data.user };
          }
        }
      } catch (err) {
        console.warn("getStudentDashboardPackage fallback:", err);
      }

      // 3. Fetch Parent Child details if parent is viewing in child mode
      if (activeChildId) {
        let matchedChild = null;
        try {
          const res = await base44.functions.invoke("fetchParentChildren");
          if (res.data?.success && Array.isArray(res.data?.children)) {
            matchedChild = res.data.children.find((c) => c.id === activeChildId);
          }
        } catch (e) {
          console.warn("Error calling fetchParentChildren:", e);
        }

        if (matchedChild) {
          studentUser = {
            ...studentUser,
            ...matchedChild,
            id: matchedChild.id,
            nickname: matchedChild.nickname || matchedChild.full_name || studentUser.nickname || "Penjelajah",
            full_name: matchedChild.full_name || matchedChild.nickname || studentUser.full_name,
            username: matchedChild.username || studentUser.username,
            selected_avatar: matchedChild.selected_avatar || matchedChild.avatar_emoji || studentUser.selected_avatar || "🦧",
            app_role: "student",
          };
        }
      }

      // Fallback to fetchChildDashboard if package call failed
      if (!pkgSuccess) {
        try {
          const childRes = await base44.functions.invoke("fetchChildDashboard", {
            student_id: targetStudentId,
            child_session_token: getChildSessionToken() || undefined,
          });
          if (childRes.data?.success) {
            progress = childRes.data.progress || progress;
            wallet = childRes.data.wallet || wallet;
            sessions = childRes.data.sessions || sessions;
            quizzes = childRes.data.quizzes || quizzes;
            pendingRequests = childRes.data.pendingRequests || [];
            diagnosticSession = childRes.data.diagnosticSession || null;
            skillProfiles = childRes.data.skillProfiles || skillProfiles;
            if (childRes.data.user) {
              studentUser = { ...studentUser, ...childRes.data.user };
            }
          }
        } catch (e) {
          console.warn("Error calling fetchChildDashboard:", e);
        }
      }

      const creatureId = studentUser?.selected_creature || "otan";
      const ownedItems = parseOwnedItems(studentUser?.owned_avatar_items);
      const equippedItems = parseEquippedItems(studentUser?.equipped_avatar_items);

      setDashboardState({
        user: studentUser,
        activeChildId,
        progress,
        wallet,
        sessions,
        quizzes,
        pendingRequests,
        diagnosticSession,
        creatureId,
        ownedItems,
        equippedItems,
        skillProfiles,
        kssrSummary,
        activeRecommendation,
      });
    } catch (err) {
      console.error("Ralat memuat turun data:", err);
      toast({
        title: "Ralat Muatan",
        description: "Gagal memuat turun data pengembaraan anda.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [authUser, toast]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleLinkAction = useCallback(async (relationshipId, actionType) => {
    setActionLoading(true);
    try {
      if (actionType === "approve") {
        await base44.entities.ParentChildRelationship.update(relationshipId, { status: "active" });
        toast({ title: "Akaun Berjaya Disambung", description: "Akaun anda kini terhubung dengan penjaga." });
      } else {
        await base44.entities.ParentChildRelationship.delete(relationshipId);
        toast({ title: "Permintaan Ditolak", description: "Sambungan penjaga dibatalkan." });
      }
      await loadDashboardData();
    } catch {
      toast({ title: "Gagal memproses", description: "Ralat sistem. Sila cuba lagi.", variant: "destructive" });
    } finally {
      setActionLoading(false);
    }
  }, [toast, loadDashboardData]);

  const handleExitChildMode = () => {
    returnToParentMode();
  };

  const handleBuyItem = async (item) => {
    const currentBalance = dashboardState.wallet?.balance || 0;
    if (currentBalance < item.price) {
      toast({ title: "Syiling Tidak Mencukupi", description: "Kumpul lebih banyak syiling melalui misi pelajaran.", variant: "destructive" });
      return;
    }
    try {
      if (dashboardState.wallet?.id) {
        await base44.entities.Wallet.update(dashboardState.wallet.id, {
          balance: currentBalance - item.price,
        });
      }
      const newOwned = [...dashboardState.ownedItems, item.id];
      const ownedJson = JSON.stringify(newOwned);
      if (dashboardState.activeChildId) {
        await base44.functions.invoke("updateChildProfile", {
          child_id: dashboardState.activeChildId,
          child_session_token: getChildSessionToken() || undefined,
          owned_avatar_items: ownedJson,
        });
      } else {
        await base44.auth.updateMe({ owned_avatar_items: ownedJson });
      }
      setDashboardState((prev) => ({
        ...prev,
        wallet: { ...prev.wallet, balance: currentBalance - item.price },
        ownedItems: newOwned,
      }));
      toast({ title: "Item Dibeli", description: `${item.name} telah ditambah ke koleksi anda.` });
    } catch {
      toast({ title: "Gagal membeli", description: "Sila cuba lagi.", variant: "destructive" });
    }
  };

  const handleEquipItem = async (item) => {
    try {
      const current = dashboardState.equippedItems;
      let newEquipped;
      if (current[item.slot] === item.id) {
        const { [item.slot]: _removed, ...rest } = current;
        newEquipped = rest;
      } else {
        newEquipped = { ...current, [item.slot]: item.id };
      }
      const equippedJson = JSON.stringify(newEquipped);
      if (dashboardState.activeChildId) {
        await base44.functions.invoke("updateChildProfile", {
          child_id: dashboardState.activeChildId,
          child_session_token: getChildSessionToken() || undefined,
          equipped_avatar_items: equippedJson,
        });
      } else {
        await base44.auth.updateMe({ equipped_avatar_items: equippedJson });
      }
      setDashboardState((prev) => ({ ...prev, equippedItems: newEquipped }));
      toast({
        title: current[item.slot] === item.id ? "Item Ditanggalkan" : "Item Dipakai",
        description: item.name,
      });
    } catch {
      toast({ title: "Gagal menyimpan", description: "Sila cuba lagi.", variant: "destructive" });
    }
  };

  const progressCalculations = useMemo(() => {
    const currentLevel = dashboardState.progress?.level || 1;
    const currentXp = dashboardState.progress?.total_xp || 0;
    const requiredXp = currentLevel * 200;
    const percentage = Math.min((currentXp / requiredXp) * 100, 100);

    return {
      level: currentLevel,
      xp: currentXp,
      nextLevelXp: requiredXp,
      xpPercentage: percentage,
    };
  }, [dashboardState.progress]);

  const { level, xp } = progressCalculations;

  const todayMinutes = useMemo(() => {
    const todayStart = moment().startOf("day");
    return dashboardState.sessions
      .filter((s) => base44RecordTime(s.created_date) !== null && moment(base44RecordTime(s.created_date)).isSame(todayStart, "day"))
      .reduce((sum, s) => sum + (s.duration_minutes || 0), 0);
  }, [dashboardState.sessions]);

  if (loading) {
    return (
      <div className="space-y-6 py-2">
        <div className="h-56 rounded-2xl bg-[#EAEFE7] animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-white border border-[#DEE3D8] animate-pulse" />
          ))}
        </div>
        <div className="h-40 rounded-2xl bg-white border border-[#DEE3D8] animate-pulse" />
      </div>
    );
  }

  const {
    user,
    progress,
    wallet,
    sessions,
    quizzes,
    pendingRequests,
    activeChildId,
    diagnosticSession,
    creatureId,
    ownedItems,
    equippedItems,
    skillProfiles,
    kssrSummary,
    activeRecommendation,
  } = dashboardState;

  const kpiItems = [
    {
      label: "Tahap Semasa",
      value: `Tahap ${level}`,
      sub: "Laluan Akademi",
      icon: Star,
      accent: "text-[#D97706] bg-[#FEF6E7]",
    },
    {
      label: "Jumlah XP",
      value: `${xp.toLocaleString()} XP`,
      sub: "Mata Pengalaman",
      icon: Sparkles,
      accent: "text-[#133E30] bg-[#EAF3EE]",
    },
    {
      label: "Baki Syiling",
      value: `${(wallet?.balance || 0).toLocaleString()}`,
      sub: "Ganjaran Terkumpul",
      icon: Coins,
      accent: "text-[#B45309] bg-[#FEF3C7]",
    },
    {
      label: "Hari Berturut",
      value: `${progress?.streak_days || 0} hari`,
      sub: `Hari ini: ${todayMinutes} min`,
      icon: Flame,
      accent: "text-[#0F766E] bg-[#E6F4F1]",
    },
  ];

  return (
    <div className="space-y-7 pb-8">
      <MissionCard user={user} onStart={() => navigate("/study")} />

      <AnimatePresence>
        {pendingRequests.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-[#FFFBEB] rounded-2xl p-5 border border-[#F5D08A] space-y-3"
          >
            <div className="flex items-center gap-2 text-[#92400E] font-semibold text-xs uppercase tracking-wider">
              <ShieldAlert className="w-4 h-4 text-[#D97706]" />
              <span>Jemputan Pautan Penjaga</span>
            </div>
            <div className="space-y-2.5">
              {pendingRequests.map((req) => (
                <div
                  key={req.id}
                  className="bg-white rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-[#F2DFB6]"
                >
                  <div>
                    <p className="font-semibold text-sm text-[#10261F]">{req.parent_name}</p>
                    <p className="text-xs text-[#5F736B] mt-0.5">
                      {req.parent_email} · Memohon untuk memautkan akaun penjaga
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      onClick={() => handleLinkAction(req.id, "approve")}
                      disabled={actionLoading}
                      className="bg-[#133E30] hover:bg-[#1B5441] text-white font-semibold rounded-lg h-9 px-4 text-xs"
                    >
                      <UserCheck className="w-3.5 h-3.5 mr-1.5" />
                      Terima
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleLinkAction(req.id, "reject")}
                      disabled={actionLoading}
                      className="border-[#D5DDD0] text-[#4C6058] font-semibold rounded-lg h-9 px-4 text-xs"
                    >
                      <UserX className="w-3.5 h-3.5 mr-1.5" />
                      Tolak
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      <section aria-labelledby="student-companion-title" className="space-y-3">
        <h2 id="student-companion-title" className="font-heading text-lg font-bold text-[#10261F] sm:text-xl">Peneman dan ganjaran</h2>
        <div className="grid lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8">
            <AvatarEvolutionCard
              xp={xp}
              level={level}
              streakDays={progress?.streak_days || 0}
              quizzes={quizzes}
              sessions={sessions}
              kssrSummary={kssrSummary}
              userName={user?.nickname || "Penjelajah"}
              creatureId={creatureId}
              equippedItems={equippedItems}
              onOpenShop={() => setShowAvatarShop(true)}
            />
          </div>
          <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-3.5">
            <button
              onClick={() => navigate("/profile")}
              className="bg-white hover:bg-[#F5F8F4] rounded-2xl p-5 border border-[#DEE3D8] text-left flex flex-col justify-between gap-3 transition-colors group"
            >
              <div className="w-10 h-10 rounded-xl bg-[#EAF3EE] text-[#133E30] flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <p className="font-heading font-bold text-sm text-[#10261F] group-hover:text-[#133E30]">
                  Tukar Rakan Belajar
                </p>
                <p className="text-xs text-[#60756D] mt-0.5">
                  Pilih maskot haiwan dan profil anda
                </p>
              </div>
            </button>

            <button
              onClick={() => setShowAvatarShop(true)}
              className="bg-[#FEF9EE] hover:bg-[#FDF2D8] rounded-2xl p-5 border border-[#F2DAA6] text-left flex flex-col justify-between gap-3 transition-colors group"
            >
              <div className="w-10 h-10 rounded-xl bg-[#F59E0B] text-[#10261F] flex items-center justify-center">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <p className="font-heading font-bold text-sm text-[#10261F]">
                  Kedai Avatar
                </p>
                <p className="text-xs text-[#6D5A2D] mt-0.5 tabular-metric">
                  Baki tersedia: {(wallet?.balance || 0).toLocaleString()} syiling
                </p>
              </div>
            </button>
          </div>
        </div>
      </section>

      <section aria-labelledby="student-history-title" className="space-y-3">
        <h2 id="student-history-title" className="font-heading text-lg font-bold text-[#10261F] sm:text-xl">Rekod belajar</h2>
        <section className="grid md:grid-cols-2 gap-5">
          {/* Recent Lessons */}
          <div className="bg-white rounded-2xl border border-[#DEE3D8] p-5 sm:p-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#EDF1EA]">
              <div className="flex items-center gap-2.5">
                <BookOpen className="w-4 h-4 text-[#133E30]" />
                <h3 className="font-heading text-base font-bold text-[#10261F]">
                  Jurnal Pembelajaran
                </h3>
              </div>
              <span className="text-xs font-medium text-[#60756D] tabular-metric">
                Hari ini · {todayMinutes} minit
              </span>
            </div>

            <div className="divide-y divide-[#F0F3EC] mt-1">
              {sessions.length === 0 ? (
                <div className="py-10 text-center space-y-3">
                  <p className="text-sm text-[#60756D]">
                    Belum ada rekod pembelajaran.
                  </p>
                  <button
                    onClick={() => navigate("/study")}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#133E30] hover:underline"
                  >
                    <span>Buka Peta Subjek</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                sessions.slice(0, 4).map((s) => (
                  <div key={s.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-[#10261F] truncate">
                        {s.topic_name || "Sesi Pembelajaran"}
                      </p>
                      <p className="text-xs text-[#70857D] mt-0.5">
                        {recordTimeLabel(s.created_date)}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#133E30] tabular-metric shrink-0">
                      {s.duration_minutes || 0} min
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Quiz Attempts */}
          <div className="bg-white rounded-2xl border border-[#DEE3D8] p-5 sm:p-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#EDF1EA]">
              <div className="flex items-center gap-2.5">
                <Award className="w-4 h-4 text-[#D97706]" />
                <h3 className="font-heading text-base font-bold text-[#10261F]">
                  Keputusan Kuiz Terkini
                </h3>
              </div>
              <span className="text-xs font-medium text-[#60756D] tabular-metric">
                {quizzes.length} rekod
              </span>
            </div>

            <div className="divide-y divide-[#F0F3EC] mt-1">
              {quizzes.length === 0 ? (
                <div className="py-10 text-center space-y-3">
                  <p className="text-sm text-[#60756D]">
                    Belum ada keputusan kuiz.
                  </p>
                  <button
                    onClick={() => navigate("/study")}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#133E30] hover:underline"
                  >
                    <span>Pilih Topik Kuiz</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                quizzes.slice(0, 4).map((q) => {
                  const statusMeta =
                    q.score >= 80
                      ? { label: "Cemerlang", cls: "text-[#135D43]" }
                      : q.score >= 50
                        ? { label: "Memuaskan", cls: "text-[#B45309]" }
                        : { label: "Ulangkaji", cls: "text-[#B91C1C]" };

                  return (
                    <div key={q.id} className="py-3.5 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-[#10261F] truncate">
                          {q.topic_name || "Penilaian Topik"}
                        </p>
                        <p className="text-xs text-[#70857D] mt-0.5">
                          {recordTimeLabel(q.created_date)}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className={`font-mono text-sm font-bold tabular-metric ${statusMeta.cls}`}>
                          {q.score}%
                        </p>
                        <p className="text-[11px] text-[#70857D]">{statusMeta.label}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </section>
      </section>

      <details className="group rounded-2xl border border-[#DEE3D8] bg-[#F7F9F5]">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-3 font-heading text-base font-bold text-[#133E30] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#133E30] sm:px-5 [&::-webkit-details-marker]:hidden">
          Penilaian dan laporan
          <ChevronDown aria-hidden="true" className="size-5 shrink-0 transition-transform motion-reduce:transition-none group-open:rotate-180" />
        </summary>
        <div className="grid gap-4 px-3 pb-4 pt-1 sm:px-5">
          <AnimatePresence>
            {!diagnosticSession ? (
              <motion.section
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-white rounded-2xl border border-[#D4E2DA] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-[#EAF3EE] text-[#133E30] flex items-center justify-center shrink-0">
                    <Compass className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#133E30]">
                      Ujian Penemuan Asas 3M
                    </p>
                    <h2 className="font-heading text-base sm:text-lg font-bold text-[#10261F] mt-0.5">
                      Kenal pasti tahap Membaca, Menulis, dan Mengira anda
                    </h2>
                    <p className="text-xs sm:text-sm text-[#5B7068] mt-1">
                      Penilaian ringkas ini membantu StudyQuest menyusun misi yang paling tepat untuk anda.
                    </p>
                  </div>
                </div>
                <Button
                  onClick={() => navigate("/diagnostic")}
                  className="bg-[#133E30] hover:bg-[#1B5441] text-white font-semibold rounded-xl px-5 h-11 shrink-0 whitespace-nowrap"
                >
                  Mula Penilaian
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </motion.section>
            ) : (
              <motion.section
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border border-[#DEE3D8] px-5 py-4 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-[#EAF3EE] text-[#133E30] flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-heading font-bold text-sm text-[#10261F]">
                      Profil Asas 3M Lengkap
                    </p>
                    <p className="text-xs text-[#5B7068] mt-0.5 tabular-metric">
                      Membaca Tahap {diagnosticSession.reading_level} · Menulis Tahap {diagnosticSession.writing_level} · Mengira Tahap {diagnosticSession.numeracy_level}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => navigate(`/diagnostic/result/${diagnosticSession.id}`)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#133E30] hover:text-[#1D5C47] transition-colors whitespace-nowrap"
                >
                  <span>Lihat Keputusan</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </motion.section>
            )}
          </AnimatePresence>

          <section aria-label="Ringkasan kemajuan" className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            {kpiItems.map((item) => (
              <div
                key={item.label}
                className="bg-white rounded-2xl border border-[#DEE3D8] p-4 sm:p-5 flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#60756D] truncate">{item.label}</p>
                  <p className="font-heading text-xl sm:text-2xl font-extrabold text-[#10261F] mt-1 tabular-metric truncate">
                    {item.value}
                  </p>
                  <p className="text-[11px] text-[#788D85] mt-1 truncate tabular-metric">{item.sub}</p>
                </div>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${item.accent}`}>
                  <item.icon className="w-4 h-4" />
                </div>
              </div>
            ))}
          </section>

          {learningInsights && (
            <AILearningCoach
              insights={learningInsights}
              onStartMission={handleStartMission}
            />
          )}

          <RecommendationCard
            initialRecommendation={activeRecommendation}
            user={user}
            onRefresh={loadDashboardData}
          />

          <KSSRMasteryMap
            skillProfiles={skillProfiles}
            summary={kssrSummary}
            onSelectStandard={(standard, subject) =>
              navigate(`/study?subject=${encodeURIComponent(subject)}`)
            }
          />
        </div>
      </details>

      {/* 9. PARENT-IN-CHILD-MODE EXIT CONTROL */}
      {activeChildId && (
        <div className="pt-2">
          <button
            onClick={handleExitChildMode}
            className="w-full rounded-2xl p-5 bg-[#10261F] hover:bg-[#18382E] text-white flex items-center justify-between gap-4 transition-colors"
          >
            <div className="flex items-center gap-3.5 text-left">
              <div className="w-10 h-10 rounded-xl bg-white/10 text-[#FBBF24] flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <p className="font-heading font-bold text-base">Tamat Sesi Mod Murid</p>
                <p className="text-xs text-[#C2D4CC] mt-0.5">
                  Memerlukan PIN Penjaga untuk kembali ke Portal Ibu Bapa
                </p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-[#FBBF24] shrink-0" />
          </button>
        </div>
      )}

      {/* Avatar Shop Modal */}
      {showAvatarShop && (
        <AvatarShop
          walletBalance={wallet?.balance || 0}
          ownedItems={ownedItems}
          equippedItems={equippedItems}
          onBuy={handleBuyItem}
          onEquip={handleEquipItem}
          onClose={() => setShowAvatarShop(false)}
        />
      )}
    </div>
  );
}