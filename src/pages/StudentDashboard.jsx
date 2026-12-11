import { malaysiaRecordDateTime } from "@/lib/recordTime.mjs";
import { studentStudyHistory } from "@/lib/studentStudyHistory.mjs";
import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import {
  BookOpen, UserCheck, UserX, ShieldAlert,
  Lock, ShoppingBag, Users, ArrowRight, ChevronDown
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import MissionCard from "@/components/student/MissionCard";
import StudentRewardStrip from "@/components/student/StudentRewardStrip";
import SkylerStoryCard from "@/components/student/SkylerStoryCard";
import { skylerForYearOne, skylerStoryKey } from "@/lib/skylerPilot.mjs";
import AvatarDisplay from "@/components/avatar/AvatarDisplay";
import RecommendationCard from "@/components/student/RecommendationCard";
import AILearningCoach from "@/components/student/AILearningCoach";
import AvatarShop from "@/components/student/AvatarShop";
import { parseOwnedItems, parseEquippedItems, getCreatureById, getCreatureStageProgress } from "@/lib/avatarSystem";
import { useViewMode } from "@/lib/ViewModeContext";
import { useAuth } from "@/lib/AuthContext";
import { getChildSessionToken } from "@/lib/childSessionToken";

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const catalogueFromWallet = searchParams.get("kedai") === "avatar";
  const { toast } = useToast();
  const { returnToParentMode } = useViewMode();
  const { user: authUser } = useAuth();

  const [dashboardState, setDashboardState] = useState({
    user: null,
    activeChildId: null,
    progress: { level: 1, total_xp: 0, streak_days: 0 },
    wallet: { balance: 0 },
    sessions: [],
    completions: [],
    quizzes: [],
    pendingRequests: [],
    diagnosticSession: null,
    creatureId: "otan",
    ownedItems: [],
    equippedItems: {},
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
      let completions = [];
      let quizzes = [];
      let pendingRequests = [];
      let diagnosticSession = null;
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
          activeRecommendation = pkgRes.data.activeRecommendation || null;
          quizzes = pkgRes.data.quizAttempts || [];
          sessions = pkgRes.data.studySessions || [];
          completions = pkgRes.data.completedLessons || [];
          diagnosticSession = pkgRes.data.diagnosticSession || null;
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
        completions,
        quizzes,
        pendingRequests,
        diagnosticSession,
        creatureId,
        ownedItems,
        equippedItems,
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
      if (!dashboardState.wallet?.id) throw new Error("Dompet tidak tersedia.");
      const debit = await base44.entities.Wallet.updateMany(
        { id: dashboardState.wallet.id, balance: currentBalance },
        { $inc: { balance: -item.price } }
      );
      if (debit?.success !== true || debit.updated !== 1) throw new Error("Baki sudah berubah.");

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

  if (loading) {
    return (
      <div className="space-y-6 py-2">
        <div className="h-56 rounded-2xl bg-[#EAEFE7] animate-pulse" />
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
          {[1, 2].map((i) => (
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
    completions,
    quizzes,
    pendingRequests,
    activeChildId,
    diagnosticSession,
    creatureId,
    ownedItems,
    equippedItems,
    activeRecommendation,
  } = dashboardState;

  const xp = progress?.total_xp || 0;
  const creature = getCreatureById(creatureId);
  const { currentStage, nextStage, percent, xpToNext } = getCreatureStageProgress(creatureId, xp);
  const history = studentStudyHistory({ completions, sessions, quizzes });

  const skyler = skylerForYearOne(creatureId, user?.education_level || user?.school_year);
  const portrait = <AvatarDisplay xp={xp} creatureId={creature.id} equippedItems={equippedItems} size="lg" variant="plain" />;
  const companionSummary = (
    <div className="min-w-0 space-y-2">
      <p className="font-heading text-base font-bold text-[#10261F]">{creature.name} · {currentStage.name}</p>
      {nextStage ? (
        <>
          <p className="text-sm text-[#425850]">{xpToNext} XP lagi untuk peneman membesar.</p>
          <progress aria-label="Kemajuan peneman" max={100} value={percent}
            className="block h-2 w-full max-w-md overflow-hidden rounded-full accent-[#1A634C] [&::-webkit-progress-bar]:bg-[#E5EDE5] [&::-webkit-progress-value]:bg-[#1A634C]" />
        </>
      ) : <p className="text-sm text-[#425850]">Peneman kamu sudah sampai tahap tertinggi!</p>}
    </div>
  );

  return (
    <div className="space-y-7 pb-8">
      <div className="space-y-3 sm:space-y-4">
        <MissionCard user={user} onStart={() => navigate("/study")} />
        <StudentRewardStrip coins={wallet?.balance} xp={progress?.total_xp} />
      </div>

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

      <section aria-labelledby="student-companion-title" className="rounded-2xl border border-[#DEE3D8] bg-white p-4 sm:p-6">
        <h2 id="student-companion-title" className="font-heading text-lg font-bold text-[#10261F] sm:text-xl">Peneman Saya</h2>
        <div className="mt-3">
          {skyler ? (
            <SkylerStoryCard key={user?.id} studentId={user?.id} storyKey={skylerStoryKey(completions)}
              onStudy={() => navigate("/study")} portrait={portrait}>
              {companionSummary}
            </SkylerStoryCard>
          ) : (
            <div className="grid gap-4 sm:grid-cols-[auto_1fr] sm:items-center">
              <div className="flex w-fit items-center justify-center rounded-2xl bg-[#EDF4F0] p-2">{portrait}</div>
              {companionSummary}
            </div>
          )}
        </div>
        <div className="mt-4 flex flex-wrap gap-2 border-t border-[#EDF1EA] pt-3">
          <Button type="button" variant="outline" onClick={() => setShowAvatarShop(true)}
            className="min-h-11 gap-2 text-[#133E30]"><ShoppingBag aria-hidden="true" className="size-4" /> Urus di Kedai</Button>
          <Button type="button" variant="outline" onClick={() => navigate("/profile")}
            className="min-h-11 gap-2 text-[#133E30]"><Users aria-hidden="true" className="size-4" /> Tukar Peneman</Button>
        </div>
      </section>

      <section aria-labelledby="student-history-title" className="rounded-2xl border border-[#DEE3D8] bg-white p-4 sm:p-6">
        <h2 id="student-history-title" className="flex items-center gap-2 font-heading text-lg font-bold text-[#10261F] sm:text-xl">
          <BookOpen aria-hidden="true" className="size-5 text-[#133E30]" /> Rekod Pengembaraan
        </h2>
        {history.length === 0 ? (
          <p className="mt-3 text-sm text-[#425850]">Rekod akan muncul selepas kamu belajar.</p>
        ) : (
          <ul className="mt-2 divide-y divide-[#EDF1EA]">
            {history.map((row) => (
              <li key={row.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3">
                <div className="min-w-0">
                  <p className="break-words text-sm font-bold text-[#10261F]">{row.title}</p>
                  <p className="text-sm text-[#425850]">{row.label}</p>
                </div>
                <span className="text-sm text-[#425850]">{malaysiaRecordDateTime(row.date) || "Waktu tidak direkodkan"}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <details className="group rounded-2xl border border-[#DEE3D8] bg-[#F7F9F5]">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-xl px-4 py-3 font-bold text-[#133E30] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#133E30] [&::-webkit-details-marker]:hidden">
          Bantuan Belajar
          <ChevronDown aria-hidden="true" className="size-5 shrink-0 group-open:rotate-180" />
        </summary>
        <div className="grid gap-4 px-3 pb-4 pt-1 sm:px-5">
          <Button type="button" variant="outline" onClick={() => navigate(diagnosticSession ? `/diagnostic/result/${diagnosticSession.id}` : "/diagnostic")}
            className="min-h-11 w-fit text-[#133E30]">
            {diagnosticSession ? "Lihat keputusan 3M" : "Buat aktiviti 3M"}
          </Button>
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
      {(showAvatarShop || catalogueFromWallet) && (
        <AvatarShop
          walletBalance={wallet?.balance || 0}
          ownedItems={ownedItems}
          equippedItems={equippedItems}
          onBuy={handleBuyItem}
          onEquip={handleEquipItem}
          browseOnly={catalogueFromWallet}
          onClose={() => {
            if (catalogueFromWallet) navigate("/wallet", { replace: true });
            else setShowAvatarShop(false);
          }}
        />
      )}
    </div>
  );
}