import {KEDUDUKAN_PATH} from "../base44/shared/kp2027KedudukanRelease.mjs";
import Kp2027KedudukanDraft from "@/components/lesson/Kp2027KedudukanDraft";
import {SUSUNAN_PATH} from "../base44/shared/kp2027SusunanRelease.mjs";
import Kp2027SusunanDraft from "@/components/lesson/Kp2027SusunanDraft";
import { KP2027_KENALI_SLOT } from "@/lib/kp2027KenaliRoute.mjs";
import SukuActionGuide from "@/components/lesson/SukuActionGuide";
// src/App.jsx
import React, { Suspense } from 'react';
import { Toaster } from "@/components/ui/toaster";
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClientInstance } from '@/lib/query-client';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/lib/AuthContext';

// Core structural elements
import PageNotFound from './lib/PageNotFound';
import ScrollToTop from './components/ScrollToTop';
import ProtectedRoute from '@/components/ProtectedRoute';
import RoleRoute from '@/components/RoleRoute';
import ProfileCompleteRoute from '@/components/ProfileCompleteRoute';
import AdminRoute from '@/components/AdminRoute';
import AppLayout from '@/components/layout/AppLayout';
import { ViewModeProvider } from '@/lib/ViewModeContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';

// Lazy-loaded Admin Page Imports
const AdminDashboard = React.lazy(() => import("@/pages/AdminDashboard"));

// Lazy-loaded public & auth pages
const Login = React.lazy(() => import('@/pages/Login'));
const Register = React.lazy(() => import('@/pages/Register'));
const ForgotPassword = React.lazy(() => import('@/pages/ForgotPassword'));
const ResetPassword = React.lazy(() => import('@/pages/ResetPassword'));
const ChildLogin = React.lazy(() => import('@/pages/ChildLogin'));
const RoleSetup = React.lazy(() => import('@/pages/RoleSetup'));
const CompleteProfile = React.lazy(() => import('@/pages/CompleteProfile'));
const Home = React.lazy(() => import('@/pages/Home'));
const NotificationsPage = React.lazy(() => import('@/pages/NotificationsPage'));
const ProfilePage = React.lazy(() => import('@/pages/ProfilePage'));
const PremiumPage = React.lazy(() => import('@/pages/PremiumPage'));

// Lazy-loaded Student & Learning Pages
const StudentDashboard = React.lazy(() => import('@/pages/StudentDashboard'));
const PecahanStudent = React.lazy(() => import("@/pages/PecahanStudent"));
const WangStudent = React.lazy(() => import("@/pages/WangStudent"));
const Bentuk3dStudent = React.lazy(() => import("@/pages/Bentuk3dStudent"));
const AdminWangPreview = React.lazy(() => import("@/pages/AdminWangPreview"));
const StudyPage = React.lazy(() => import('@/pages/StudyPage'));
import {BANDING_PATH} from "../base44/shared/kp2027CompareRelease.mjs";
const LessonPage = React.lazy(() => import('@/pages/LessonPage'));
const AdventurePreviewPage = React.lazy(() => import('@/pages/AdventurePreviewPage'));
const QuizPage = React.lazy(() => import('@/pages/QuizPage'));
const QuizResult = React.lazy(() => import('@/pages/QuizResult'));
const WalletPage = React.lazy(() => import('@/pages/WalletPage'));
const RewardsPage = React.lazy(() => import('@/pages/RewardsPage'));
const GameHub = React.lazy(() => import('@/pages/GameHub'));
const DiagnosticIntro = React.lazy(() => import('@/pages/DiagnosticIntro'));
const DiagnosticAssessment = React.lazy(() => import('@/pages/DiagnosticAssessment'));
const DiagnosticResult = React.lazy(() => import('@/pages/DiagnosticResult'));

// Lazy-loaded Parent Pages
const ParentDashboard = React.lazy(() => import('@/pages/ParentDashboard'));
const MyChildrenPage = React.lazy(() => import('@/pages/MyChildrenPage'));
const ChildProfilePage = React.lazy(() => import('@/pages/ChildProfilePage'));
const ParentRewards = React.lazy(() => import('@/pages/ParentRewards'));
const ParentApprovals = React.lazy(() => import('@/pages/ParentApprovals'));
const ParentProfilePage = React.lazy(() => import('@/pages/ParentProfilePage'));
const ParentBilling = React.lazy(() => import('@/pages/ParentBilling'));
const ParentTips = React.lazy(() => import('@/pages/ParentTips'));
const ChildSelectionPage = React.lazy(() => import('@/pages/ChildSelectionPage'));

// Lazy-loaded Teacher Pages
const TeacherDashboard = React.lazy(() => import('@/pages/TeacherDashboard'));

// Lazy-loaded Extra Pages
const Leaderboard = React.lazy(() => import('@/pages/Leaderboard'));
const Achievements = React.lazy(() => import('@/pages/Achievements'));
const Friends = React.lazy(() => import('@/pages/Friends'));
const Missions = React.lazy(() => import('@/pages/Missions'));

// Lazy-loaded Admin Pages
const TextbookUpload = React.lazy(() => import('@/pages/TextbookUpload'));
const AdminPremiumAccess = React.lazy(() => import('@/pages/AdminPremiumAccess'));
const AdminContentStudio = React.lazy(() => import('@/pages/AdminContentStudio'));
const AdminPadananPreview = React.lazy(() => import('@/pages/AdminPadananPreview'));
const AdminIslandPreview = React.lazy(() => import('@/pages/AdminIslandPreview'));
const AdminAddSubPreview = React.lazy(() => import('@/pages/AdminAddSubPreview'));
const AdminEnginePilotSusunan = React.lazy(() => import('@/pages/AdminEnginePilotSusunan'));
const AdminEnginePilotIkatan = React.lazy(() => import('@/pages/AdminEnginePilotIkatan'));

// ============================================================================
// LOADING SPINNER
// ============================================================================
const LoadingSpinner = ({ message = "Otan sedang bersiap..." }) => (
  <div className="fixed inset-0 flex items-center justify-center bg-[#F7F8F4] text-[#10261F] z-50">
    <div className="text-center flex flex-col items-center gap-3">
      <div className="text-4xl rounded-2xl bg-[#EDF4F0] w-16 h-16 flex items-center justify-center border border-[#D4E2DA] shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
        🦧
      </div>
      <p className="text-sm font-medium text-[#3C544B]">
        {message}
      </p>
    </div>
  </div>
);

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return <LoadingSpinner message="Membuka pintu akademi..." />;
  }

  if (authError && authError.type === 'user_not_registered') {
    return <UserNotRegisteredError />;
  }

  return (
    <ViewModeProvider>
    <Suspense fallback={<LoadingSpinner message="Melompat ke dahan baru..." />}>
      <Routes>
        {/* Public auth routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/child-login" element={<ChildLogin />} />

        {/* Authenticated routes */}
        <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
          {/* Role setup & Profile completion */}
          <Route path="/role-setup" element={<RoleSetup />} />
          <Route path="/complete-profile" element={<CompleteProfile />} />

          {/* Admin-only routes */}
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/textbooks" element={<TextbookUpload />} />
            <Route path="/admin/lesson-resources" element={<Navigate to="/admin/content-studio" replace />} />
            <Route path="/admin/lesson-builder" element={<Navigate to="/admin/content-studio" replace />} />
            <Route path="/admin/edit-lesson" element={<Navigate to="/admin/content-studio" replace />} />
            <Route path="/admin/premium-access" element={<AdminPremiumAccess />} />
            <Route path="/admin/content-studio" element={<AdminContentStudio />} />
            <Route path="/admin/content-studio/kedudukan-kp2027" element={<Kp2027KedudukanDraft />} />
            <Route path="/admin/content-studio/susunan-kp2027" element={<Kp2027SusunanDraft />} />
            <Route path="/admin/content-studio/engine-pilot/susunan-kp2027" element={<AdminEnginePilotSusunan />} />
            <Route path="/admin/content-studio/engine-pilot/ikatan-kp2027" element={<AdminEnginePilotIkatan />} />
            <Route path="/admin/content-studio/banyak-sedikit-pilot" element={<SukuActionGuide><AdminPadananPreview /></SukuActionGuide>} />
            <Route path="/admin/content-studio/peta-pulau" element={<AdminIslandPreview />} />
            <Route path="/admin/content-studio/wang" element={<SukuActionGuide><AdminWangPreview /></SukuActionGuide>} />
            <Route path="/admin/content-studio/tambah-dan-tolak" element={<SukuActionGuide><AdminAddSubPreview /></SukuActionGuide>} />
            <Route path="/adventure-sandbox" element={<AdventurePreviewPage />} />
          </Route>

          {/* Shared layout routes */}
          <Route element={<AppLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/premium" element={<PremiumPage />} />

            {/* Student & Learning Routes (Allows parents in Child Mode too) */}
            <Route element={<ProfileCompleteRoute />}>
              <Route element={<RoleRoute allowedRoles={["student", "parent"]} />}>
                <Route path="/dashboard" element={<StudentDashboard />} />

                {/* Canonical Study Routes */}
                <Route path="/study" element={<StudyPage />} />
                <Route path="/study/kp2027/susunan-nombor" element={<Navigate to={SUSUNAN_PATH} replace />} />
                <Route path="/study/kp2027/kedudukan-nombor" element={<Navigate to={KEDUDUKAN_PATH} replace />} />
                <Route path="/study/kp2027/banding-hingga-100" element={<Navigate to={BANDING_PATH} replace />} />
                <Route path="/study/kp2027/kenali-1-9" element={<Navigate to={KP2027_KENALI_SLOT} replace />} />
                <Route path="/study/pecahan" element={<SukuActionGuide><PecahanStudent /></SukuActionGuide>} />
                <Route path="/study/wang" element={<SukuActionGuide><WangStudent /></SukuActionGuide>} />
                <Route path="/study/bentuk" element={<SukuActionGuide><Bentuk3dStudent /></SukuActionGuide>} />
                <Route path="/study/:subjectId" element={<StudyPage />} />
                <Route path="/study/:subjectId/:topicId" element={<SukuActionGuide><LessonPage /></SukuActionGuide>} />

                {/* Legacy Route Redirects / Aliases */}
                <Route path="/lessons" element={<Navigate to="/study" replace />} />
                <Route path="/lessons/:subjectId" element={<StudyPage />} />
                <Route path="/lesson/:subjectId/:topicId" element={<SukuActionGuide><LessonPage /></SukuActionGuide>} />
                <Route path="/home" element={<Navigate to="/dashboard" replace />} />
                <Route path="/adventure" element={<Navigate to="/dashboard" replace />} />
                <Route path="/adventure-home" element={<Navigate to="/dashboard" replace />} />
                <Route path="/onboarding" element={<Navigate to="/diagnostic" replace />} />

                <Route path="/quiz/:quizId" element={<QuizPage />} />
                <Route path="/quiz-result/:attemptId" element={<QuizResult />} />
                <Route path="/games/:subjectId/:topicId" element={<GameHub />} />
                <Route path="/wallet" element={<WalletPage />} />
                <Route path="/rewards" element={<RewardsPage />} />

                <Route path="/leaderboard" element={<Leaderboard />} />
                <Route path="/achievements" element={<Achievements />} />
                <Route path="/friends" element={<Friends />} />
                <Route path="/missions" element={<Missions />} />

                {/* Diagnostic Routes */}
                <Route path="/diagnostic" element={<DiagnosticIntro />} />
                <Route path="/diagnostic/assessment" element={<DiagnosticAssessment />} />
                <Route path="/diagnostic/result/:sessionId" element={<DiagnosticResult />} />
              </Route>
            </Route>

            {/* Parent Portal Routes */}
            <Route element={<ProfileCompleteRoute />}>
              <Route element={<RoleRoute allowedRoles={["parent"]} />}>
                <Route path="/parent" element={<ParentDashboard />} />
                <Route path="/parent/select-child" element={<ChildSelectionPage />} />
                <Route path="/parent/children" element={<MyChildrenPage />} />
                
                {/* Child Profile Management Routes */}
                <Route path="/parent/children/:childId" element={<ChildProfilePage />} />
                <Route path="/parent/child/:childId" element={<ChildProfilePage />} />

                <Route path="/parent/rewards" element={<ParentRewards />} />
                <Route path="/parent/approvals" element={<ParentApprovals />} />
                <Route path="/parent/profile" element={<ParentProfilePage />} />
                <Route path="/parent/billing" element={<ParentBilling />} />
                <Route path="/parent/tips" element={<ParentTips />} />
              </Route>
            </Route>

            {/* Teacher Portal Routes */}
            <Route element={<ProfileCompleteRoute />}>
              <Route element={<RoleRoute allowedRoles={["teacher", "admin"]} />}>
                <Route path="/teacher" element={<TeacherDashboard />} />
                <Route path="/teacher/dashboard" element={<TeacherDashboard />} />
              </Route>
            </Route>

          </Route>
        </Route>

        <Route path="*" element={<PageNotFound />} />
      </Routes>
    </Suspense>
    </ViewModeProvider>
  );
};

export default function App() {
  return (
    <QueryClientProvider client={queryClientInstance}>
      <AuthProvider>
        <Router>
          <ScrollToTop />
          <AuthenticatedApp />
          <Toaster />
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
}