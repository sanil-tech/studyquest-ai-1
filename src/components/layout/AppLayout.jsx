import React, { useState, useEffect } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useViewMode } from "@/lib/ViewModeContext";
import {
  Home, BookOpen, Trophy, Wallet, Bell, Users, Gift, CheckSquare,
  Menu, X, ChevronLeft, LogOut, UserRound, Moon, User, Crown, Award,
  Lightbulb, Map, BarChart3, Sparkles, FileBarChart
} from "lucide-react";
import BottomNav from "@/components/layout/BottomNav";
import BrandMark from "@/components/BrandMark";
import { resolveCssAvatar } from "@/lib/avatarSystem";

const studentNav = [
  { path: "/dashboard", icon: Home, label: "Utama" },
  { path: "/study", icon: BookOpen, label: "Belajar" },
  { path: "/wallet", icon: Wallet, label: "Dompet" },
  { path: "/rewards", icon: Trophy, label: "Ganjaran" },
  { path: "/profile", icon: User, label: "Profil" },
];

const parentNav = [
  { path: "/parent", icon: Home, label: "Utama" },
  { path: "/parent/children", icon: Users, label: "Anak" },
  { path: "/parent/report", icon: FileBarChart, label: "Laporan" },
  { path: "/parent/rewards", icon: Gift, label: "Ganjaran" },
  { path: "/parent/approvals", icon: CheckSquare, label: "Kelulusan" },
];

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
  { prefix: "/parent/children", title: "Urus Akaun Anak" },
  { prefix: "/parent/report", title: "Laporan Akademik" },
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

  useEffect(() => {
    if (!user) return;
    base44.entities.Notification.filter({ user_id: user.id, read: false })
      .then((n) => setUnreadCount(n.length))
      .catch(() => {});
  }, [user, location]);

  const effectiveRole = String(user?.app_role || user?.role || "").toLowerCase();
  const isParent = effectiveRole === "parent";
  const isTeacher = effectiveRole === "teacher";
  const isAdmin = effectiveRole === "admin" || Boolean(user?.is_admin);
  const isTeacherRoute = location.pathname.startsWith("/teacher");

  // Mode is driven by ViewModeContext, not stale localStorage flags
  const isChildMode = activeViewMode === "child_mode" && !!selectedChildProfile;

  // Navigation menu: teacher nav on teacher portal, parent nav in parent mode, student nav otherwise
  const nav = (isTeacher || (isAdmin && isTeacherRoute))
    ? teacherNav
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
        : "Murid";

  const currentSectionTitle =
    PAGE_TITLES.find((entry) => location.pathname.startsWith(entry.prefix))?.title || "StudyQuest";

  // Route guard: preserve strict parent vs student isolation without blocking teacher/admin routes
  useEffect(() => {
    if (!user) return;
    const studentPaths = ["/dashboard", "/study", "/quiz", "/wallet", "/rewards", "/lessons", "/lesson", "/leaderboard", "/achievements", "/friends", "/missions"];
    const parentPaths = ["/parent"];

    const onStudentPath = studentPaths.some((p) => location.pathname.startsWith(p));
    const onParentPath = parentPaths.some((p) => location.pathname.startsWith(p));

    if (isParent && onStudentPath && !isChildMode) {
      navigate("/parent", { replace: true });
    } else if (!isParent && !isAdmin && onParentPath) {
      navigate(isTeacher ? "/teacher" : "/dashboard", { replace: true });
    }
  }, [user, isParent, isTeacher, isAdmin, isChildMode, location.pathname, navigate]);

  const RenderAvatar = ({ className = "w-9 h-9" }) => {
    const profile = isChildMode ? selectedChildProfile : user;
    const picUrl = profile?.profile_picture_url;
    const emojiVal = profile?.avatar_emoji || profile?.selected_avatar || profile?.avatar;
    const cssAvatar = resolveCssAvatar(picUrl) || resolveCssAvatar(emojiVal);
    const initials = (displayProfileName || "S").slice(0, 1).toUpperCase();

    return (
      <div
        className={`${className} rounded-full overflow-hidden border border-[#CFE0D7] flex items-center justify-center shrink-0 ${
          cssAvatar ? `bg-gradient-to-br ${cssAvatar.bg}` : "bg-[#EAF3EE] text-[#133E30]"
        }`}
      >
        {cssAvatar ? (
          <span className="text-base select-none">{cssAvatar.emoji}</span>
        ) : picUrl ? (
          <img
            src={picUrl}
            alt={displayProfileName}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover bg-white"
          />
        ) : emojiVal ? (
          <span className="text-base select-none">{emojiVal}</span>
        ) : (
          <span className="font-heading font-bold text-sm">{initials}</span>
        )}
      </div>
    );
  };

  const handleLogout = async () => {
    try {
      await base44.auth.logout("/login");
    } catch {
      window.location.href = "/login";
    }
  };

  const renderSwitchModeButton = (compact = false) => {
    if (!isParent) return null;

    if (isChildMode) {
      return (
        <button
          onClick={returnToParentMode}
          className={`inline-flex items-center justify-center gap-2 font-semibold text-[#133E30] bg-[#EDF4F0] hover:bg-[#DFECE5] rounded-xl border border-[#C6DDD1] transition-colors whitespace-nowrap shrink-0 ${
            compact ? "px-3 py-1.5 text-xs min-h-[36px]" : "px-4 py-2.5 text-xs w-full min-h-[42px]"
          }`}
        >
          <Moon className="w-3.5 h-3.5 shrink-0" />
          <span>{compact ? "Mod Penjaga" : "Kembali ke Mod Ibu Bapa"}</span>
        </button>
      );
    }

    return (
      <button
        onClick={() => navigate("/parent/select-child")}
        className={`inline-flex items-center justify-center gap-2 font-semibold text-white bg-[#133E30] hover:bg-[#1A5240] rounded-xl transition-colors whitespace-nowrap shrink-0 ${
          compact ? "px-3 py-1.5 text-xs min-h-[36px]" : "px-4 py-2.5 text-xs w-full min-h-[42px]"
        }`}
      >
        <UserRound className="w-3.5 h-3.5 shrink-0" />
        <span>{compact ? "Mod Murid" : "Masuk Mod Murid"}</span>
      </button>
    );
  };

  const isPathActive = (itemPath) =>
    location.pathname === itemPath ||
    (itemPath !== "/dashboard" && itemPath !== "/parent" && itemPath !== "/teacher" && location.pathname.startsWith(itemPath));

  const renderSidebarLinks = (onNavigate) => (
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
      {!(isTeacher || (isAdmin && isTeacherRoute)) && (
        <div className="pt-4 mt-4 border-t border-[#E6EBE1] space-y-1">
          <p className="px-3.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#748A82]">
            {!isParent || isChildMode ? "Eksplorasi" : "Rujukan"}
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
                to="/parent/tips"
                onClick={onNavigate}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                  location.pathname === "/parent/tips"
                    ? "bg-[#EDF4F0] text-[#133E30] font-semibold"
                    : "text-[#536961] hover:bg-[#EFF4F0] hover:text-[#10261F]"
                }`}
              >
                <Lightbulb className="w-[18px] h-[18px] shrink-0 text-[#D97706]" />
                <span>Tips Ibu Bapa</span>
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
      )}
    </>
  );

  // Use cohesive dark studio chrome when inside Teacher Portal
  const isDarkWorkspace = isTeacherRoute;

  return (
    <div
      className={`flex h-screen overflow-hidden font-body ${
        isDarkWorkspace ? "bg-[#0B1210] text-[#F1F5F2]" : "bg-[#F7F8F4] text-[#10261F]"
      }`}
    >
      {/* DESKTOP SIDEBAR */}
      <aside
        className={`hidden md:flex flex-col z-20 transition-all duration-200 ease-out border-r ${
          isDarkWorkspace
            ? "bg-[#101916] border-[#1F2E29]"
            : "bg-white border-[#DEE3D8]"
        } ${isDesktopSidebarOpen ? "w-64" : "w-0 -translate-x-full border-r-0 overflow-hidden"}`}
      >
        <div className="p-5 flex-1 overflow-y-auto flex flex-col">
          <div className="flex items-center justify-between mb-7">
            <Link to={homePath} className="focus:outline-none">
              <BrandMark
                variant={isDarkWorkspace ? "dark" : "light"}
                subtitle={roleLabel}
              />
            </Link>
          </div>

          {isDarkWorkspace ? (
            <nav className="space-y-1 flex-1" aria-label="Navigasi guru">
              {nav.map((item) => {
                const active = isPathActive(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? "bg-[#1A3B2F] text-[#F4F7F4] border border-[#2A5948]"
                        : "text-[#95ABA3] hover:bg-[#16231F] hover:text-white"
                    }`}
                  >
                    <item.icon className={`w-[18px] h-[18px] shrink-0 ${active ? "text-[#F59E0B]" : "text-[#6D857D]"}`} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          ) : (
            renderSidebarLinks()
          )}

          {/* Sidebar Footer Actions */}
          <div
            className={`mt-5 pt-4 border-t space-y-2 ${
              isDarkWorkspace ? "border-[#1F2E29]" : "border-[#E6EBE1]"
            }`}
          >
            {renderSwitchModeButton()}
            <button
              onClick={handleLogout}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors w-full whitespace-nowrap ${
                isDarkWorkspace
                  ? "text-[#9AB0A8] hover:bg-[#1E2B27] hover:text-rose-300"
                  : "text-[#63766F] hover:bg-rose-50 hover:text-rose-700"
              }`}
            >
              <LogOut className="w-[18px] h-[18px] shrink-0" />
              <span>Log Keluar</span>
            </button>
          </div>
        </div>
      </aside>

      {/* MOBILE SIDEBAR DRAWER */}
      {isMobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 bg-[#0B1210]/40 backdrop-blur-[2px] z-[60]"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <aside
        className={`md:hidden fixed inset-y-0 left-0 w-72 bg-white border-r border-[#DEE3D8] shadow-xl z-[70] transform transition-transform duration-200 ease-out flex flex-col ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="px-5 h-16 border-b border-[#E6EBE1] flex items-center justify-between">
          <BrandMark subtitle={roleLabel} />
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            aria-label="Tutup menu"
            className="p-2 text-[#5A6E67] rounded-lg hover:bg-[#EFF4F0] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 flex-1 overflow-y-auto flex flex-col">
          {renderSidebarLinks(() => setIsMobileMenuOpen(false))}
        </div>

        <div className="p-4 border-t border-[#E6EBE1] space-y-2">
          {renderSwitchModeButton()}
          <button
            onClick={() => {
              setIsMobileMenuOpen(false);
              handleLogout();
            }}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#63766F] hover:bg-rose-50 hover:text-rose-700 transition-colors w-full"
          >
            <LogOut className="w-[18px] h-[18px]" />
            <span>Log Keluar</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT VIEWPORT */}
      <div className="flex-1 flex flex-col overflow-hidden relative min-w-0">
        {/* 3-Zone Top Bar */}
        <header
          className={`h-16 px-4 md:px-6 border-b flex items-center justify-between gap-4 z-30 shrink-0 ${
            isDarkWorkspace
              ? "bg-[#101916]/95 border-[#1F2E29] backdrop-blur-md"
              : "bg-white/95 border-[#DEE3D8] backdrop-blur-md"
          }`}
        >
          {/* Zone 1: Navigation Trigger + Contextual Title */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setIsDesktopSidebarOpen(!isDesktopSidebarOpen)}
              aria-label={isDesktopSidebarOpen ? "Sembunyikan menu sisi" : "Buka menu sisi"}
              className={`hidden md:inline-flex items-center justify-center w-9 h-9 rounded-lg border transition-colors shrink-0 ${
                isDarkWorkspace
                  ? "border-[#253630] text-[#95ABA3] hover:bg-[#182621] hover:text-white"
                  : "border-[#DEE3D8] text-[#4C635B] hover:bg-[#F1F5F1] hover:text-[#10261F]"
              }`}
            >
              {isDesktopSidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Buka menu navigasi"
              className={`md:hidden inline-flex items-center justify-center w-9 h-9 -ml-1 rounded-lg transition-colors shrink-0 ${
                isDarkWorkspace
                  ? "text-[#95ABA3] hover:bg-[#182621]"
                  : "text-[#133E30] hover:bg-[#EFF4F0]"
              }`}
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 min-w-0">
              {!isDesktopSidebarOpen && (
                <div className="hidden md:block shrink-0">
                  <BrandMark compact variant={isDarkWorkspace ? "dark" : "light"} />
                </div>
              )}
              <div className="min-w-0">
                <p
                  className={`font-heading font-bold text-sm sm:text-base tracking-tight truncate ${
                    isDarkWorkspace ? "text-[#F4F7F4]" : "text-[#10261F]"
                  }`}
                >
                  {currentSectionTitle}
                </p>
                <p
                  className={`hidden sm:block text-[11px] font-medium truncate ${
                    isDarkWorkspace ? "text-[#7F988F]" : "text-[#637870]"
                  }`}
                >
                  StudyQuest · {roleLabel}
                </p>
              </div>
            </div>
          </div>

          {/* Zone 3: Compact Actions + Profile */}
          <div className="flex items-center gap-2.5 shrink-0">
            {(!isParent || isChildMode) && !isTeacherRoute && (
              <Link
                to="/notifications"
                aria-label="Notifikasi"
                className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#556B63] hover:bg-[#EFF4F0] hover:text-[#133E30] transition-colors shrink-0"
              >
                <Bell className="w-[18px] h-[18px]" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-[#D97706] text-white text-[10px] font-bold rounded-full flex items-center justify-center tabular-metric">
                    {unreadCount}
                  </span>
                )}
              </Link>
            )}

            <div className="md:hidden shrink-0">
              {renderSwitchModeButton(true)}
            </div>

            <Link
              to={isParent && !isChildMode ? "/parent/profile" : "/profile"}
              className={`flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-xl transition-colors shrink-0 ${
                isDarkWorkspace
                  ? "hover:bg-[#172420]"
                  : "hover:bg-[#F2F5F0]"
              }`}
            >
              <RenderAvatar className="w-8 h-8" />
              <div className="hidden md:block text-left min-w-0">
                <p
                  className={`text-xs font-semibold leading-tight max-w-[132px] truncate ${
                    isDarkWorkspace ? "text-[#EFF4F0]" : "text-[#10261F]"
                  }`}
                >
                  {displayProfileName}
                </p>
                <p
                  className={`text-[11px] leading-tight mt-0.5 ${
                    isDarkWorkspace ? "text-[#87A097]" : "text-[#627870]"
                  }`}
                >
                  {roleLabel}
                </p>
              </div>
            </Link>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-4 py-5 md:px-7 md:py-7 pb-24 md:pb-10 scroll-smooth">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>

      {!isTeacherRoute && <BottomNav nav={nav} />}
    </div>
  );
}