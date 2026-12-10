import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import {
  ChevronLeft, ChevronRight, User, Settings, Loader2
} from "lucide-react";
import ProfileStep from "@/components/profile/ProfileStep";
import RoleSpecificStep from "@/components/profile/RoleSpecificStep";
import PreferencesStep from "@/components/profile/PreferencesStep";
import { Navigate } from "react-router-dom";
import GuardianSetup from "@/components/parent/GuardianSetup";

export default function CompleteProfile() {
  const { toast } = useToast();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Profile fields
  const [nickname, setNickname] = useState("");
  const [gender, setGender] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [country, setCountry] = useState("Malaysia");
  const [state, setState] = useState("");
  const [profilePictureUrl, setProfilePictureUrl] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");

  // Student-specific
  const [schoolName, setSchoolName] = useState("");
  const [educationLevel, setEducationLevel] = useState("");
  const [gradeYear, setGradeYear] = useState("");
  const [preferredLanguage, setPreferredLanguage] = useState("ms");
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(20);
  const [favoriteSubjectsList, setFavoriteSubjectsList] = useState([]);
  const [difficultyPreference, setDifficultyPreference] = useState("medium");

  // Teacher-specific (KIV)
  const [teachingSubjects, setTeachingSubjects] = useState("");
  const [teachingLevel, setTeachingLevel] = useState("");

  // Notifications (parent/teacher)
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [progressReports, setProgressReports] = useState(true);
  const [weeklySummary, setWeeklySummary] = useState(true);
  const [learningAlerts, setLearningAlerts] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const me = await base44.auth.me();
        setUser(me);
        if (me?.nickname) setNickname(me.nickname);
        else if (me?.full_name) setNickname(me.full_name.split(" ")[0]);
        if (me?.gender) setGender(me.gender);
        if (me?.date_of_birth) setDateOfBirth(me.date_of_birth);
        if (me?.country) setCountry(me.country);
        if (me?.state) setState(me.state);
        if (me?.profile_picture_url) setProfilePictureUrl(me.profile_picture_url);
        if (me?.phone || me?.phone_number) setPhoneNumber(me.phone || me.phone_number);
      } catch (err) {
        console.error("Failed to load user:", err);
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, []);

  const toggleFavoriteSubject = (subject) => {
    setFavoriteSubjectsList((prev) =>
      prev.includes(subject) ? prev.filter((s) => s !== subject) : [...prev, subject]
    );
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setProfilePictureUrl(file_url);
      toast({ title: "Foto berjaya dimuat naik", duration: 1500 });
    } catch (err) {
      toast({ title: "Gagal memuat naik", description: err.message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const validateStep = (step) => {
    if (step === 1) {
      if (user?.app_role === "student" && !dateOfBirth) {
        toast({ title: "Tarikh lahir diperlukan", variant: "destructive" });
        return false;
      }
      if ((user?.app_role === "parent" || user?.app_role === "teacher") && !nickname.trim()) {
        toast({ title: "Sila masukkan nama paparan anda", variant: "destructive" });
        return false;
      }
      return true;
    }
    if (step === 2) {
      if (user?.app_role === "student") {
        if (!schoolName || !educationLevel) {
          toast({ title: "Sila lengkapkan butiran sekolah", variant: "destructive" });
          return false;
        }
      } else if (user?.app_role === "teacher") {
        if (!teachingSubjects || !teachingLevel) {
          toast({ title: "Sila lengkapkan butiran pengajaran", variant: "destructive" });
          return false;
        }
      }
      return true;
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep(currentStep)) return;
    setCurrentStep((prev) => Math.min(prev + 1, 3));
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return;

    setSaving(true);
    try {
      const updateData = {
        nickname: nickname.trim(),
        gender,
        date_of_birth: dateOfBirth || undefined,
        country,
        state,
        profile_picture_url: profilePictureUrl,
        preferred_language: preferredLanguage,
        profile_completed: true,
      };

      if (user.app_role === "student") {
        updateData.school_name = schoolName;
        updateData.education_level = educationLevel;
        updateData.grade_year = gradeYear;
        updateData.school_year = educationLevel;
        updateData.learning_preferences = {
          daily_goal_minutes: dailyGoalMinutes,
          favorite_subjects: favoriteSubjectsList,
          difficulty_preference: difficultyPreference,
        };
      } else if (user.app_role === "parent") {
        updateData.phone = phoneNumber;
        updateData.phone_number = phoneNumber;
        updateData.notification_preferences = {
          email_notifications: emailNotifications,
          parent_progress_reports: progressReports,
          weekly_achievement_summary: weeklySummary,
          quiz_reminders: learningAlerts,
        };
      } else if (user.app_role === "teacher") {
        updateData.teaching_subjects = teachingSubjects;
        updateData.teaching_level = teachingLevel;
        updateData.notification_preferences = {
          email_notifications: emailNotifications,
          quiz_reminders: learningAlerts,
        };
      }

      await base44.auth.updateMe(updateData);

      const refreshedUser = await base44.auth.me();
      const finalRole = refreshedUser?.app_role || user?.app_role;

      if (finalRole === "student") {
        try {
          const wallets = await base44.entities.Wallet.filter({ student_id: user.id });
          if (wallets.length === 0) {
            await base44.entities.Wallet.create({ student_id: user.id, balance: 0 });
          }
          const progress = await base44.entities.Progress.filter({ student_id: user.id });
          if (progress.length === 0) {
            await base44.entities.Progress.create({
              student_id: user.id,
              total_xp: 0,
              level: 1,
              streak_days: 0,
              total_study_time: 0,
            });
          }
        } catch (entityErr) {
          console.error("Gagal mencipta entiti tambahan:", entityErr);
        }
      }

      toast({
        title: "Profil Selesai!",
        description: "Selamat datang ke StudyQuest.",
        duration: 2000,
      });

      setTimeout(() => {
        const targetPath =
          finalRole === "student"
            ? "/dashboard"
            : finalRole === "parent"
              ? "/parent"
              : finalRole === "teacher"
                ? "/teacher"
                : "/login";
        globalThis.location.href = targetPath;
      }, 400);
    } catch (err) {
      toast({
        title: "Gagal Menyimpan",
        description: err.message || "Sila cuba sebentar lagi.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F8F4]">
        <Loader2 className="w-8 h-8 animate-spin text-[#133E30]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F8F4]">
        <p className="text-[#586D65] text-sm">Tidak dapat memuatkan profil. Sila muat semula.</p>
      </div>
    );
  }

  if (user.app_role === "parent") {
    return user.profile_completed === true ? <Navigate to="/parent" replace /> : <GuardianSetup guardian={user} />;
  }

  const steps =
 [
          { num: 1, title: "Profil", icon: User },
          { num: 2, title: "Sekolah", icon: ShieldCheck },
          { num: 3, title: "Keutamaan", icon: Settings },
        ];

  return (
    <div className="min-h-screen bg-[#F7F8F4] text-[#10261F] py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-7">
          <h1 className="text-2xl font-heading font-bold text-[#10261F]">
            {user.app_role === "parent" ? "Sediakan Akaun Keluarga" : "Lengkapkan Profil Anda"}
          </h1>
          <p className="text-sm text-[#586D65] mt-1">
            Selamat datang, {user.full_name?.split(" ")[0] || "sahabat"}! Mari lengkapkan persediaan awal.
          </p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center justify-center gap-2 mb-7">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            const isActive = currentStep === step.num;
            const isComplete = currentStep > step.num;
            return (
              <React.Fragment key={step.num}>
                <div className="flex flex-col items-center gap-1.5">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-colors ${
                      isActive
                        ? "bg-[#133E30] border-[#133E30] text-white"
                        : isComplete
                          ? "bg-[#EDF4F0] border-[#133E30]/30 text-[#133E30]"
                          : "bg-white border-[#DEE3D8] text-[#586D65]"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className={`text-[11px] font-semibold ${isActive ? "text-[#10261F]" : "text-[#586D65]"}`}>
                    {step.title}
                  </span>
                </div>
                {idx < steps.length - 1 && (
                  <div className={`h-0.5 w-8 sm:w-12 mb-4 ${currentStep > step.num ? "bg-[#133E30]" : "bg-[#DEE3D8]"}`} />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Step Content */}
        <Card className="bg-white border-[#DEE3D8] rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
          <CardHeader className="border-b border-[#EDF1EA] pb-4">
            <CardTitle className="font-heading font-bold text-base text-[#10261F]">
              Langkah {currentStep} daripada 3 — {steps[currentStep - 1]?.title}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <AnimatePresence mode="wait">
              {currentStep === 1 && (
                <ProfileStep
                  key="step1"
                  user={user}
                  nickname={nickname} setNickname={setNickname}
                  gender={gender} setGender={setGender}
                  dateOfBirth={dateOfBirth} setDateOfBirth={setDateOfBirth}
                  country={country} setCountry={setCountry}
                  state={state} setState={setState}
                  profilePictureUrl={profilePictureUrl} setProfilePictureUrl={setProfilePictureUrl}
                  phoneNumber={phoneNumber} setPhoneNumber={setPhoneNumber}
                  uploading={uploading} setUploading={setUploading}
                  handleFileUpload={handleFileUpload}
                />
              )}
              {currentStep === 2 && (
                <RoleSpecificStep
                  key="step2"
                  user={user}
                  schoolName={schoolName} setSchoolName={setSchoolName}
                  educationLevel={educationLevel} setEducationLevel={setEducationLevel}
                  gradeYear={gradeYear} setGradeYear={setGradeYear}
                  age={null}

                  teachingSubjects={teachingSubjects} setTeachingSubjects={setTeachingSubjects}
                  teachingLevel={teachingLevel} setTeachingLevel={setTeachingLevel}
                />
              )}
              {currentStep === 3 && (
                <PreferencesStep
                  key="step3"
                  user={user}
                  preferredLanguage={preferredLanguage} setPreferredLanguage={setPreferredLanguage}
                  dailyGoalMinutes={dailyGoalMinutes} setDailyGoalMinutes={setDailyGoalMinutes}
                  favoriteSubjectsList={favoriteSubjectsList} toggleFavoriteSubject={toggleFavoriteSubject}
                  difficultyPreference={difficultyPreference} setDifficultyPreference={setDifficultyPreference}
                  emailNotifications={emailNotifications} setEmailNotifications={setEmailNotifications}
                  progressReports={progressReports} setProgressReports={setProgressReports}
                  weeklySummary={weeklySummary} setWeeklySummary={setWeeklySummary}
                  learningAlerts={learningAlerts} setLearningAlerts={setLearningAlerts}
                />
              )}
            </AnimatePresence>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={handleBack}
            disabled={currentStep === 1 || saving}
            className="gap-1.5 rounded-xl border-[#DEE3D8] bg-white hover:bg-[#EFF4F0] text-[#133E30] h-10 px-4 text-xs font-semibold"
          >
            <ChevronLeft className="w-4 h-4" /> Kembali
          </Button>

          {currentStep < 3 ? (
            <Button
              type="button"
              onClick={handleNext}
              className="gap-1.5 rounded-xl bg-[#133E30] hover:bg-[#1A5240] text-white h-10 px-5 text-xs font-semibold"
            >
              Seterusnya <ChevronRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={saving}
              className="gap-2 rounded-xl bg-[#133E30] hover:bg-[#1A5240] text-white h-10 px-5 text-xs font-semibold"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Menyimpan...
                </>
              ) : (
                "Lengkapkan Persediaan"
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}