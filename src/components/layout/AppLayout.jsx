import { portraitUpdate, STUDENT_PORTRAIT_CHANGED } from "@/lib/studentPortrait.mjs";
import { getChildSessionToken } from "@/lib/childSessionToken";
import StudentPortrait from "@/components/avatar/StudentPortrait";
import { familyPortal, onPortalRefresh } from "@/lib/familyPortal";
import React, { useState, useEffect, useRef } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import * as Dialog from "@radix-ui/react-dialog";
import { parentPortalSection } from "@/lib/parentPortalNavigation.mjs";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useViewMode } from "@/lib/ViewModeContext";
import {
  Home, BookOpen, Trophy, Wallet, Bell, Users, Gift, CheckSquare,
  Menu, X, ChevronLeft, LogOut, UserRound, Lock, User, Crown, Award,
  Lightbulb, Map, BarChart3, Sparkles, FileBarChart
} from "lucide-react";
import BottomNav from "@/components/layout/BottomNav";
import BrandMark from "@/components/BrandMark";

const studentNav = [
  { path: "/dashboard", icon: Home, label: "Utama" },
  { path: "/study", icon: BookOpen, label: "Belajar" },
  { path: "/wallet", icon: Wallet, label: "Dompet" },
  { path: "/rewards", icon: Trophy, label: "Ganjaran" },
  { path: "/profile", icon: User, label: "Profil" },
];

const parentGroups = [
  { label: "Keluarga", items: [
    { path: "/parent", area: "home", icon: Home, label: "Utama" },
    { path: "/parent/children", area: "children", icon: Users, label: "Urus Anak" },
  ]},
  { label: "Ganjaran", items: [
    { path: "/parent/rewards", area: "rewards", icon: Gift, label: "Ganjaran Keluarga" },
    { path: "/parent/approvals", area: "approvals", icon: CheckSquare, label: "Kelulusan Ganjaran" },
  ]},
  { label: "Akaun & Bantuan", items: [
    { path: "/parent/profile", area: "profile", icon: User, label: "Profil Penjaga" },
    { path: "/parent/billing", area: "billing", icon: FileBarChart, label: "Pelan & Langganan" },
    { path: "/parent/tips", area: "tips", icon: Lightbulb, label: "Panduan Ibu Bapa" },
  ]},
];
const parentNav = parentGroups.flatMap(group => group.items);

const teacherNav = [
  { path: "/teacher", icon: BarChart3, label: "Analitis Kelas" },
  { path: "/admin/content-studio", icon: Sparkles, label: "Studio Misi AI" },
  { path: "/profile", icon: User, label: "Profil" },
];

const PAGE_TITLES = [
  { prefix: "/dashboard", title: "Papan Pengembaraan" },
  { prefix: "/study", title: "Peta Dunia Subjek" },
  { prefix: "/lessons", title: "Senarai Pelajaran" },
  { prefix: "/wallet", title: "Dompet Syiling" },
  { prefix: "/rewards", title: "Ganjaran & Hadiah" },
  { prefix: "/leaderboard", title: "Carta Juara" },
  { prefix: "/achievements", title: "Lencana Pencapaian" },
  { prefix: "/friends", title: "Rakan Belajar" },
  { prefix: "/missions", title: "Misi Harian" },
  { prefix: "/notifications", title: "Notifikasi" },
  { prefix: "/premium", title: "Pelan Premium" },
  { prefix: "/parent/children", title: "Urus Akaun Anak" },
  { prefix: "/parent/child", title: "Profil Anak" },
  { prefix: "/parent/billing", title: "Pelan & Langganan" },
  { prefix: "/parent/rewards", title: "Ganjaran Anak" },
  { prefix: "/parent/approvals", title: "Kelulusan Ganjaran" },
  { prefix: "/parent/tips", title: "Panduan Ibu Bapa" },
  { prefix: "/parent/profile", title: "Profil Penjaga" },
  { prefix: "/parent", title: "Portal Ibu Bapa" },
  { prefix: "/teacher", title: "Portal Bilik Darjah" },
  { prefix: "/profile", title: "Profil Saya" },
];

export default function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { activeViewMode, selectedChildProfile, returnToParentMode } = useViewMode();

  const [unreadCount, setUnreadCount] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(true);
  const drawerButton = useRef(null);
  const mainRef = useRef(null);
  const openMobileMenu = (event) => {
    drawerButton.current = event.currentTarget;
    setIsMobileMenuOpen(true);
  };
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    function closeAtDesktop(event) { if (event.matches) setIsMobileMenuOpen(false); }
    desktop.addEventListener("change", closeAtDesktop);
    return () => desktop.removeEventListener("change", closeAtDesktop);
  }, []);
  useEffect(() => {
    if (!location.pathname.startsWith("/parent") || location.hash) return;
    mainRef.current?.scrollTo({ top: 0, behavior: "instant" });
  }, [location.pathname, location.hash]);

  const userId = user?.id;
  const userAppRole = user?.app_role;
  useEffect(() => {
    let stopped = false;
    setUnreadCount(0);
    if (!userId) return;
    const studentId = activeViewMode === "child_mode" ? selectedChildProfile?.id : userAppRole === "student" ? userId : null;
    const options = studentId ? { viewer: "student", student_id: studentId } : {};
    const refresh = () => familyPortal("inbox", options).then(result => {
      if (!stopped) setUnreadCount(result.unread);
    }).catch(() => {});
    void refresh();
    const unsubscribe = onPortalRefresh(refresh);
    window.addEventListener("studyquest-inbox-changed", refresh);
    return () => { stopped = true; unsubscribe(); window.removeEventListener("studyquest-inbox-changed", refresh); };
  }, [userId, userAppRole, activeViewMode, selectedChildProfile?.id]);

  const effectiveRole = String(user?.app_role || user?.role || "").toLowerCase();
  const isParent = effectiveRole === "parent";
  const isTeacher = effectiveRole === "teacher";
  const isAdmin = effectiveRole === "admin" || Boolean(user?.is_admin);
  const isTeacherRoute = location.pathname.startsWith("/teacher");

  // Mode is driven by ViewModeContext, not stale localStorage flags
  const isChildMode = activeViewMode === "child_mode" && !!selectedChildProfile;
  const parentPortal = isParent && !isChildMode;
  const parentSection = parentPortal ? parentPortalSection(location.pathname) : null;

  // Navigation menu: teacher nav on teacher portal, parent nav in parent mode, student nav otherwise
  const nav = (isTeacher || (isAdmin && isTeacherRoute))
    ? (isAdmin ? teacherNav : teacherNav.filter((item) => item.path !== "/admin/content-studio"))
    : (isParent && !isChildMode)
      ? parentNav
      : studentNav;

  const homePath = (isTeacher || (isAdmin && isTeacherRoute))
    ? "/teacher"
    : (isParent && !isChildMode)
      ? "/parent"
      : "/dashboard";

  const displayProfileName = isChildMode
    ? (selectedChildProfile?.name || "Pelajar")
    : (user?.full_name || user?.nickname || (isParent ? "Ibu Bapa" : isTeacher ? "Guru" : "Pelajar"));

  const roleLabel = isChildMode
    ? "Mod Murid"
    : isTeacher
      ? "Portal Guru"
      : isParent
        ? "Portal Ibu Bapa"
        : isAdmin
          ? "Pentadbir"
          : "Murid";

  const currentSectionTitle =
    parentSection?.title || PAGE_TITLES.find((entry) => location.pathname.startsWith(entry.prefix))?.title || "StudyQuest";

  // Route guard: preserve strict parent vs student isolation without blocking teacher/admin routes
  useEffect(() => {
    if (!user) return;
    const studentPaths = ["/dashboard", "/study", "/quiz", "/wallet", "/rewards", "/lessons", "/lesson", "/leaderboard", "/achievements", "/friends", "/missions", "/diagnostic"];
    const parentPaths = ["/parent", "/premium"];

    const onStudentPath = studentPaths.some((p) => location.pathname.startsWith(p));
    const onParentPath = parentPaths.some((p) => location.pathname.startsWith(p));

    if (isParent && onStudentPath && !isChildMode) {
      navigate("/parent", { replace: true });
    } else if (isParent && isChildMode && onParentPath) {
      navigate("/dashboard", { replace: true });
    } else if (!isParent && !isAdmin && onParentPath) {
      navigate(isTeacher ? "/teacher" : "/dashboard", { replace: true });
    }
  }, [user, isParent, isTeacher, isAdmin, isChildMode, location.pathname, navigate]);

  const portraitIdentity = isChildMode ? selectedChildProfile : user;
  const portraitId = isChildMode || effectiveRole === "student" ? portraitIdentity?.id : null;
  const [livePortrait, setLivePortrait] = useState(null);
  useEffect(() => {
    setLivePortrait(null);
    if (!portraitId) return;
    let stopped = false;
    let sequence = 0;
    const refresh = async () => {
      const request = ++sequence;
      try {
        const response = await base44.functions.invoke("getStudentDashboardPackage", {
          student_id: portraitId, child_session_token: getChildSessionToken() || undefined,
        });
        const result = response?.data ?? response;
        const fields = result?.success === true && portraitUpdate(result.user, portraitId);
        if (!stopped && request === sequence && fields) setLivePortrait({ id: portraitId, fields });
      } catch { /* retain the last verified identity */ }
    };
    function changed(event) {
      if (event.detail === portraitId) void refresh();
    }
    function otherTab(event) {
      if (event.key !== STUDENT_PORTRAIT_CHANGED) return;
      try { if (JSON.parse(event.newValue)?.id === portraitId) void refresh(); } catch { /* stale signal */ }
    }
    void refresh();
    const unsubscribe = onPortalRefresh(refresh);
    window.addEventListener(STUDENT_PORTRAIT_CHANGED, changed);
    window.addEventListener("storage", otherTab);
    return () => {
      stopped = true;
      unsubscribe();
      window.removeEventListener(STUDENT_PORTRAIT_CHANGED, changed);
      window.removeEventListener("storage", otherTab);
    };
  }, [portraitId, user?.id]);
  const portraitProfile = portraitId && livePortrait?.id === portraitId
    ? { ...portraitIdentity, ...livePortrait.fields, avatar: livePortrait.fields.selected_avatar }
    : portraitIdentity;

  const RenderAvatar = ({ className = "w-9 h-9" }) => (
    <StudentPortrait profile={portraitProfile} placeholder={isChildMode || effectiveRole === "student" ? "🦧" : (displayProfileName || "S").slice(0, 1).toUpperCase()}
      className={className + " rounded-full border border-[#CFE0D7] text-base font-bold"} />
  );

  const handleLogout = async () => {
    try {
      await base44.auth.logout("/login");
    } catch {
      window.location.href = "/login";
    }
  };

  const renderSwitchModeButton = (compact = false, onNavigate) => {
    if (!isParent) return null;

    if (isChildMode) {
      return (
        <button
          onClick={() => { onNavigate?.(); returnToParentMode("/parent"); }}
          className={`inline-flex items-center justify-center gap-2 font-semibold text-[#133E30] bg-[#EDF4F0] hover:bg-[#DFECE5] rounded-xl border border-[#C6DDD1] transition-colors whitespace-nowrap shrink-0 ${
            compact ? "px-3 py-1.5 text-xs min-h-[36px]" : "px-4 py-2.5 text-xs w-full min-h-[42px]"
          }`}
        >
          <Lock className="w-3.5 h-3.5 shrink-0" />
          <span>{compact ? "Mod Penjaga" : "Buka Mod Ibu Bapa"}</span>
        </button>
      );
    }

    return (
      <button
        onClick={() => { onNavigate?.(); navigate("/parent/select-child"); }}
        className={`inline-flex items-center justify-center gap-2 font-semibold text-white bg-[#133E30] hover:bg-[#1A5240] rounded-xl transition-colors whitespace-nowrap shrink-0 ${
          compact ? "px-3 py-1.5 text-xs min-h-[36px]" : "px-4 py-2.5 text-xs w-full min-h-[42px]"
        }`}
      >
        <UserRound className="w-3.5 h-3.5 shrink-0" />
        <span>{compact ? "Mod Murid" : "Buka Mod Murid"}</span>
      </button>
    );
  };

  const isPathActive = (itemPath) =>
    location.pathname === itemPath ||
    (itemPath !== "/dashboard" && itemPath !== "/parent" && itemPath !== "/teacher" && location.pathname.startsWith(itemPath));

  const renderSidebarLinks = (onNavigate) => parentPortal ? (
    <nav aria-label="Navigasi Portal Ibu Bapa" className="space-y-5">
      {parentGroups.map(group => <div key={group.label}>
        <p className="mb-1.5 px-3 text-xs font-bold uppercase tracking-[0.1em] text-[#556D60]">{group.label}</p>
        <ul className="space-y-1">
          {group.items.map(item => {
            const selected = parentSection?.area === item.area;
            return <li key={item.path}>
              <Link to={item.path} onClick={onNavigate} aria-current={selected ? "page" : undefined}
                className={`flex min-h-11 items-center gap-2.5 rounded-xl px-3 text-sm font-bold outline-offset-2 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#26765A] ${selected ? "bg-[#133E30] text-white" : "text-[#345448] hover:bg-[#EDF5EF]"}`}>
                <item.icon aria-hidden="true" className={`size-[18px] shrink-0 ${selected ? "text-[#FFDC87]" : "text-[#476F5E]"}`}/>
                <span>{item.label}</span>
              </Link>
            </li>;
          })}
        </ul>
      </div>)}
    </nav>
  ) : (
    <>
      <nav className="space-y-1 flex-1" aria-label="Navigasi utama">
        {nav.map((item) => {
          const active = isPathActive(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={onNavigate}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
                active
                  ? "bg-[#133E30] text-white"
                  : "text-[#425850] hover:bg-[#EFF4F0] hover:text-[#10261F]"
              }`}
            >
              <item.icon className={`w-[18px] h-[18px] shrink-0 ${active ? "text-[#FBBF24]" : "text-[#6A8077]"}`} />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Secondary contextual section */}
      {!(isTeacher || (isAdmin && isTeacherRoute)) ? (
        <div className="pt-4 mt-4 border-t border-[#E6EBE1] space-y-1">
          <p className="px-3.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#748A82]">
            {!isParent || isChildMode ? "Eksplorasi" : "Akaun & Langganan"}
          </p>
          {(!isParent || isChildMode) ? (
            <>
              {[
                { path: "/leaderboard", icon: Crown, label: "Carta Juara" },
                { path: "/achievements", icon: Award, label: "Lencana" },
                { path: "/friends", icon: Users, label: "Rakan" },
                { path: "/missions", icon: Map, label: "Misi Harian" },
              ].map((link) => {
                const active = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={onNavigate}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                      active
                        ? "bg-[#EDF4F0] text-[#133E30] font-semibold"
                        : "text-[#536961] hover:bg-[#EFF4F0] hover:text-[#10261F]"
                    }`}
                  >
                    <link.icon className={`w-[18px] h-[18px] shrink-0 ${active ? "text-[#133E30]" : "text-[#7A8F87]"}`} />
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </>
          ) : (
            <>
              <Link
                to="/parent/billing"
                onClick={onNavigate}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                  location.pathname === "/parent/billing"
                    ? "bg-[#EDF4F0] text-[#133E30] font-semibold"
                    : "text-[#536961] hover:bg-[#EFF4F0] hover:text-[#10261F]"
                }`}
              >
                <FileBarChart className="w-[18px] h-[18px] shrink-0 text-[#D97706]" />
                <span>Pelan &amp; Langganan</span>
              </Link>
              <Link
                to="/parent/profile"
                onClick={onNavigate}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                  location.pathname === "/parent/profile"
                    ? "bg-[#EDF4F0] text-[#133E30] font-semibold"
                    : "text-[#536961] hover:bg-[#EFF4F0] hover:text-[#10261F]"
                }`}
              >
                <User className="w-[18px] h-[18px] shrink-0 text-[#7A8F87]" />
                <span>Profil Penjaga</span>
              </Link>
            </>
          )}
        </div>
      ) : isAdmin && (
        <div className="pt-4 mt-4 border-t border-[#E6EBE1] space-y-1">
          <p className="px-3.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#748A82]">
            Pentadbir
          </p>
          <Link
            to="/admin"
            onClick={onNavigate}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#536961] hover:bg-[#EFF4F0] hover:text-[#10261F] transition-colors whitespace-nowrap"
          >
            <Crown className="w-[18px] h-[18px] shrink-0 text-[#D97706]" />
            <span>Papan Pentadbir</span>
          </Link>
        </div>
      )}
    </>
  );

  return (
    <div className="flex h-dvh overflow-hidden font-body bg-[#F7F8F4] text-[#10261F]">
      {/* DESKTOP SIDEBAR */}
      <aside
        className={`hidden md:flex flex-col z-20 transition-all duration-200 ease-out border-r bg-white border-[#DEE3D8] ${
          isDesktopSidebarOpen ? "w-64" : "w-0 -translate-x-full border-r-0 overflow-hidden"
        }`}
      >
        <div className="p-5 flex-1 overflow-y-auto flex flex-col">
          <div className="flex items-center justify-between mb-7">
            <Link to={homePath} className="focus:outline-none">
              <BrandMark variant="light" subtitle={roleLabel} />
            </Link>
          </div>

          {renderSidebarLinks()}

          {/* Sidebar Footer Actions */}
          <div className="mt-5 pt-4 border-t border-[#E6EBE1] space-y-2">
            {renderSwitchModeButton()}
            {!isChildMode && (
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors w-full whitespace-nowrap text-[#63766F] hover:bg-rose-50 hover:text-rose-700"
              >
                <LogOut className="w-[18px] h-[18px] shrink-0" />
                <span>Log Keluar</span>
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile menu traps focus only while open and closes on Escape. */}
      <Dialog.Root open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[60] bg-[#10261F]/45 backdrop-blur-[2px] md:hidden"/>
          <Dialog.Content
            className="fixed inset-y-0 left-0 z-[70] flex w-[min(86vw,21rem)] flex-col overflow-hidden border-r border-[#DEE3D8] bg-white text-[#10261F] shadow-xl focus:outline-none md:hidden"
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              drawerButton.current?.focus();
            }}>
            <Dialog.Title className="sr-only">Menu navigasi {roleLabel}</Dialog.Title>
            <Dialog.Description className="sr-only">Pilih halaman atau tutup menu untuk kembali.</Dialog.Description>
            <div className="flex min-h-16 shrink-0 items-center justify-between gap-2 border-b border-[#E6EBE1] px-4">
              <BrandMark subtitle={roleLabel} />
              <Dialog.Close className="grid size-11 shrink-0 place-items-center rounded-lg text-[#3B5B4D] hover:bg-[#EDF5EF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#26765A]" aria-label="Tutup menu">
                <X aria-hidden="true" className="size-5"/>
              </Dialog.Close>
            </div>
            <div className="flex-1 overflow-y-auto p-4">{renderSidebarLinks(() => setIsMobileMenuOpen(false))}</div>
            <div className="space-y-2 border-t border-[#E6EBE1] p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              {renderSwitchModeButton(false, () => setIsMobileMenuOpen(false))}
              {!isChildMode && (
                <button type="button" onClick={() => { setIsMobileMenuOpen(false); void handleLogout(); }}
                  className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-[#4A5F54] hover:bg-rose-50 hover:text-rose-700">
                  <LogOut aria-hidden="true" className="size-[18px]" /><span>Log Keluar</span>
                </button>
              )}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* MAIN CONTENT VIEWPORT */}
      <div className="flex-1 flex flex-col overflow-hidden relative min-w-0">
        {/* Unified 3-Zone Top Bar */}
        <header className="h-16 px-3 sm:px-4 md:px-6 border-b flex items-center justify-between gap-2 sm:gap-4 z-30 shrink-0 bg-white/95 border-[#DEE3D8] backdrop-blur-md">
          {/* Zone 1: Navigation Trigger + Contextual Title */}
          <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
            <button
              onClick={() => setIsDesktopSidebarOpen(!isDesktopSidebarOpen)}
              aria-label={isDesktopSidebarOpen ? "Sembunyikan menu sisi" : "Buka menu sisi"}
              className="hidden md:inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#DEE3D8] text-[#4C635B] hover:bg-[#F1F5F1] hover:text-[#10261F] transition-colors shrink-0"
            >
              {isDesktopSidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

            <button
              onClick={openMobileMenu}
              aria-label="Buka menu navigasi"
              aria-expanded={isMobileMenuOpen}
              aria-haspopup="dialog"
              className="md:hidden inline-flex items-center justify-center w-11 h-11 -ml-1 rounded-lg text-[#133E30] hover:bg-[#EFF4F0] transition-colors shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 min-w-0">
              {!isDesktopSidebarOpen && (
                <div className="hidden md:block shrink-0">
                  <BrandMark compact variant="light" />
                </div>
              )}
              <div className="min-w-0">
                <p className="font-heading font-bold text-sm sm:text-base tracking-tight truncate text-[#10261F]">
                  {currentSectionTitle}
                </p>
                <p className="hidden sm:block text-[11px] font-medium truncate text-[#637870]">
                  StudyQuest · {roleLabel}
                </p>
              </div>
            </div>
          </div>

          {/* Zone 3: Compact Actions + Profile */}
          <div className="flex items-center gap-2.5 shrink-0">
            {!isTeacherRoute && (
              <Link
                to="/notifications"
                aria-label={unreadCount > 0 ? `Notifikasi, ${unreadCount} belum dibaca` : "Notifikasi"}
                className="relative inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#556B63] hover:bg-[#EFF4F0] hover:text-[#133E30] transition-colors shrink-0"
              >
                <Bell className="w-[18px] h-[18px]" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-[#D97706] text-white text-[10px] font-bold rounded-full flex items-center justify-center tabular-metric">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </Link>
            )}

            {isChildMode && <div className="md:hidden shrink-0">{renderSwitchModeButton(true)}</div>}

            <Link
              to={parentPortal ? "/parent/profile" : "/profile"}
              aria-label={parentPortal ? "Profil Penjaga" : "Profil Saya"}
              className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-xl transition-colors shrink-0 hover:bg-[#F2F5F0]"
            >
              <RenderAvatar className="w-8 h-8" />
              <div className="hidden md:block text-left min-w-0">
                <p className="text-xs font-semibold leading-tight max-w-[132px] truncate text-[#10261F]">
                  {displayProfileName}
                </p>
                <p className="text-[11px] leading-tight mt-0.5 text-[#627870]">
                  {roleLabel}
                </p>
              </div>
            </Link>
          </div>
        </header>

        <main ref={mainRef} className="flex-1 overflow-y-auto px-3 py-4 sm:px-4 md:px-7 md:py-7 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-10">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>

      <BottomNav nav={nav} parentPortal={parentPortal} onMore={openMobileMenu} menuOpen={isMobileMenuOpen} />
    </div>
  );
}