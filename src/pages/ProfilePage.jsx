// src/pages/ProfilePage.jsx
import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { 
  LogOut, Trophy, Coins, Check, Sparkles, Lock, Loader2, X
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/components/ui/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import ManagedStudentProfile from "@/components/profile/ManagedStudentProfile";
import ProfilePhotoSection from "@/components/profile/ProfilePhotoSection";
import ProfileForm from "@/components/profile/ProfileForm";
import StudentIdSection from "@/components/profile/StudentIdSection";
import CreatureCompanionSection from "@/components/profile/CreatureCompanionSection";
import { useStudentData } from "@/hooks/useStudentData";
import { CSS_AVATAR_PRESETS, resolveCssAvatar } from "@/lib/avatarSystem";
import { useAuth } from "@/lib/AuthContext";
import { useViewMode } from "@/lib/ViewModeContext";
import { getChildSessionToken } from "@/lib/childSessionToken";

const FREE_CSS_AVATARS = CSS_AVATAR_PRESETS.slice(0, 12);
const LOCKED_CSS_AVATARS = CSS_AVATAR_PRESETS.slice(12, 18).map((item, i) => ({
  ...item,
  cost: (i + 1) * 100,
  label: ["Siber", "Angkasa", "Mistik", "Rubah", "Naga", "Lagenda"][i] || "Eksklusif",
}));

export default function ProfilePage() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [user, setUser] = useState(null);
  const [targetStudentId, setTargetStudentId] = useState(null);
  const [progress, setProgress] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [totalQuizzes, setTotalQuizzes] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showAvatar, setShowAvatar] = useState(false);
  const [editing, setEditing] = useState(false);
  
  const [formData, setFormData] = useState({
    full_name: "", 
    nickname: "", 
    school_year: "", 
    education_level: "",
    school_name: "",
    class_name: "", 
    gender: "", 
    date_of_birth: "", 
    country: "Malaysia", 
    state: "",
    district: "",
  });

  const [avatarMode, setAvatarMode] = useState("emoji");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);
  const { data, loading: hookLoading, studentUser, studentId: hookStudentId } = useStudentData();
  const { checkUserAuth, loginAsChild, logout, user: authUser } = useAuth();
  const { selectedChildProfile, updateSelectedChildProfile, isChildMode, returnToParentMode } = useViewMode();

  // Helper: refresh header avatar after any avatar change
  const syncHeaderAvatar = (updatedFields) => {
    // If parent is in child mode, update the ViewModeContext profile
    if (selectedChildProfile) {
      const childUpdates = {};
      if (updatedFields.profile_picture_url !== undefined) childUpdates.profile_picture_url = updatedFields.profile_picture_url;
      if (updatedFields.avatar_emoji !== undefined || updatedFields.selected_avatar !== undefined) {
        childUpdates.avatar = updatedFields.selected_avatar || updatedFields.avatar_emoji || selectedChildProfile.avatar;
      }
      updateSelectedChildProfile(childUpdates);
    } else {
      // Direct login: refresh AuthContext so the header user updates
      checkUserAuth();
    }
  };

  useEffect(() => {
    setLoading(hookLoading);

    // Primary path: useStudentData returned full data
    if (data && data.user) {
      const profileUser = data.user;
      setUser(profileUser);
      setTargetStudentId(hookStudentId);
      setProgress(data.progress || { level: 1, total_xp: 0 });
      setWallet(data.wallet || { balance: 0 });
      setTotalQuizzes(data.quizAttempts?.length || 0);

      const eduLevel = profileUser.education_level || profileUser.school_year || "";
      setFormData({
        full_name: profileUser.full_name || "",
        nickname: profileUser.nickname || "",
        school_year: eduLevel,
        education_level: eduLevel,
        school_name: profileUser.school_name || "",
        class_name: profileUser.class_name || "",
        gender: profileUser.gender || "",
        date_of_birth: profileUser.date_of_birth || "",
        country: profileUser.country || "Malaysia",
        state: profileUser.state || "",
        district: profileUser.district || "",
      });
      return;
    }

    // Fallback: if useStudentData failed but parent is in child mode, use selectedChildProfile
    if (!data && selectedChildProfile?.id) {
      const childId = selectedChildProfile.id;
      setTargetStudentId(childId);
      setUser(selectedChildProfile);
      setProgress({ level: 1, total_xp: 0 });
      setWallet({ balance: 0 });
      setTotalQuizzes(0);

      const eduLevel = selectedChildProfile.education_level || "";
      setFormData((prev) => ({
        ...prev,
        full_name: prev.full_name || selectedChildProfile.name || "",
        nickname: prev.nickname || selectedChildProfile.name || "",
        education_level: eduLevel,
        school_year: eduLevel,
      }));
    }
  }, [data, hookLoading, studentUser, hookStudentId, selectedChildProfile]);

  const handleLogout = () => {
    localStorage.clear();
    base44.auth.logout("/login");
  };

  const handleCreatureChanged = (newCreatureId) => {
    setUser((prev) => ({ ...prev, selected_creature: newCreatureId }));
  };

  const handleSaveAvatar = async (emoji) => {
    try {
      const childId = user?.id || targetStudentId;
      if (childId) {
        await base44.functions.invoke("updateChildProfile", {
          child_id: childId,
          child_session_token: getChildSessionToken() || undefined,
          selected_avatar: emoji,
        });
      } else {
        await base44.auth.updateMe({ avatar_emoji: emoji, profile_picture_url: null });
      }
      setUser((prev) => ({ ...prev, avatar_emoji: emoji, selected_avatar: emoji, profile_picture_url: null }));
      syncHeaderAvatar({ avatar_emoji: emoji, selected_avatar: emoji, profile_picture_url: null });
      toast({ title: "Avatar Ditukar! 🎨", description: "Avatar baharu anda telah disimpan." });
    } catch (err) {
      toast({ title: "Gagal", description: "Sila cuba lagi.", variant: "destructive" });
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const result = await base44.integrations.Core.UploadFile({ file });
      const childId = user?.id || targetStudentId;
      if (childId) {
        await base44.functions.invoke("updateChildProfile", {
          child_id: childId,
          child_session_token: getChildSessionToken() || undefined,
          profile_picture_url: result.file_url,
        });
      } else {
        await base44.auth.updateMe({ profile_picture_url: result.file_url, avatar_emoji: null });
      }
      setUser((prev) => ({ ...prev, profile_picture_url: result.file_url, avatar_emoji: null }));
      syncHeaderAvatar({ profile_picture_url: result.file_url, avatar_emoji: null });
      setAvatarMode("photo");
      toast({ title: "Gambar dimuat naik!", description: "Profil anda telah dikemas kini." });
    } catch (err) {
      toast({ title: "Gagal", description: "Sila cuba lagi.", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const handleRemovePhoto = async () => {
    try {
      const childId = user?.id || targetStudentId;
      if (childId) {
        await base44.functions.invoke("updateChildProfile", {
          child_id: childId,
          child_session_token: getChildSessionToken() || undefined,
          profile_picture_url: null,
        });
      } else {
        await base44.auth.updateMe({ profile_picture_url: null });
      }
      setUser((prev) => ({ ...prev, profile_picture_url: null }));
      syncHeaderAvatar({ profile_picture_url: null });
      setAvatarMode("emoji");
    } catch (err) {
      toast({ title: "Gagal", description: "Tidak dapat memadam gambar.", variant: "destructive" });
    }
  };

  const handleSelectPresetAvatar = async (url) => {
    setUploading(true);
    try {
      const childId = user?.id || targetStudentId;
      if (childId) {
        await base44.functions.invoke("updateChildProfile", {
          child_id: childId,
          child_session_token: getChildSessionToken() || undefined,
          profile_picture_url: url,
        });
      } else {
        await base44.auth.updateMe({ profile_picture_url: url, avatar_emoji: null });
      }
      setUser((prev) => ({ ...prev, profile_picture_url: url, avatar_emoji: null }));
      syncHeaderAvatar({ profile_picture_url: url, avatar_emoji: null });
      setAvatarMode("photo");
      toast({ title: "Avatar Ditukar! 🌟", description: "Avatar baru anda kelihatan sangat hebat!" });
    } catch (err) {
      toast({ title: "Gagal", description: "Tidak dapat menukar avatar.", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const handlePurchaseAvatar = () => {
    toast({
      title: "Fungsi Akan Datang! 🚀",
      description: "Pembelian avatar premium sedang dibina. Teruskan kumpul syiling anda!",
    });
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const childId = user?.id || targetStudentId;

      const resolvedGrade = formData.school_year || formData.education_level || "";
      const payload = {
        child_id: childId,
        child_session_token: getChildSessionToken() || undefined,
        nickname: formData.nickname || user?.nickname || "",
        full_name: formData.full_name || user?.full_name || "",
        education_level: resolvedGrade,
        school_year: resolvedGrade,
        school_name: formData.school_name || "",
        gender: formData.gender || "",
        date_of_birth: formData.date_of_birth || "",
        state: formData.state || "",
        district: formData.district || "",
        class_name: formData.class_name || "",
        country: formData.country || "Malaysia",
      };

      if (childId) {
        const response = await base44.functions.invoke("updateChildProfile", payload);
        const resPayload = response?.data || response;

        if (resPayload?.success === false) {
          throw new Error(resPayload?.error || "Gagal mengemaskini profil anak.");
        }

        if (resPayload?.user) {
          setUser(resPayload.user);
          const cachedChildren = JSON.parse(localStorage.getItem("cached_children") || "{}");
          cachedChildren[childId] = { ...cachedChildren[childId], ...resPayload.user };
          localStorage.setItem("cached_children", JSON.stringify(cachedChildren));
        }
      } else {
        await base44.auth.updateMe({
          full_name: formData.full_name,
          nickname: formData.nickname,
          education_level: formData.education_level || formData.school_year,
          school_name: formData.school_name,
          gender: formData.gender,
          date_of_birth: formData.date_of_birth,
          state: formData.state,
          district: formData.district,
          class_name: formData.class_name,
          country: formData.country || "Malaysia",
        });
        const updatedMe = await base44.auth.me();
        setUser(updatedMe);
      }

      setEditing(false);
      toast({ title: "Profil disimpan! ✓", description: "Maklumat profil telah dikemas kini." });
    } catch (err) {
      toast({ title: "Gagal menyimpan", description: err.message || "Ralat pelayan", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] bg-[#F7F8F4]">
        <Loader2 className="w-10 h-10 text-[#133E30] animate-spin" />
        <p className="mt-3 text-xs font-semibold text-[#586D65]">Memuat turun profil...</p>
      </div>
    );
  }

  const isStudent = user?.app_role === "student" || Boolean(targetStudentId);
  const childToken = getChildSessionToken();
  const managedView = isStudent && (isChildMode || user?.is_child_account === true || Boolean(childToken));
  if (managedView && user?.id) {
    return (
      <ManagedStudentProfile
        key={user.id}
        user={user}
        progress={progress}
        firstMissionCompleted={data?.firstMissionCompleted === true}
        isChildMode={isChildMode}
        onExit={() => returnToParentMode("/parent")}
        onLogout={() => { logout(false); navigate("/child-login", { replace: true }); }}
        onUpdate={(saved, kind) => {
          setUser((previous) => ({ ...previous, ...saved }));
          if (kind !== "avatar") return;
          const avatarFields = {
            profile_picture_url: saved.profile_picture_url || "",
            selected_avatar: saved.selected_avatar,
            avatar_emoji: saved.avatar_emoji || saved.selected_avatar,
          };
          if (isChildMode) updateSelectedChildProfile({ ...avatarFields, avatar: saved.selected_avatar });
          else if (childToken && authUser?.id === saved.id) loginAsChild({ ...authUser, ...avatarFields }, childToken);
        }}
      />
    );
  }


  return (
    <div className="min-h-screen bg-[#F7F8F4] text-[#10261F]">
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* HEADER KAD PROFIL */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }} 
        animate={{ opacity: 1, y: 0 }} 
        className="relative overflow-hidden rounded-2xl bg-[#133E30] border border-[#1E5845] p-6 md:p-8 text-white shadow-[0_1px_2px_rgba(16,38,31,0.06)]"
      >
        <div className="relative flex flex-col md:flex-row items-center justify-between gap-6 z-10">
          <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
            <div className="relative group">
              {(() => {
                const cssAvatar = resolveCssAvatar(user?.profile_picture_url) || resolveCssAvatar(user?.avatar_emoji) || resolveCssAvatar(user?.selected_avatar);
                const realPhoto = user?.profile_picture_url && !cssAvatar ? user.profile_picture_url : null;
                const fallbackEmoji = user?.selected_avatar || user?.avatar_emoji || "🦧";
                return (
                  <div className={`w-24 h-24 rounded-full flex items-center justify-center overflow-hidden border-2 border-white/25 ${
                    cssAvatar ? `bg-gradient-to-br ${cssAvatar.bg}` : "bg-white/10"
                  }`}>
                    {cssAvatar ? (
                      <span className="text-4xl select-none">{cssAvatar.emoji}</span>
                    ) : realPhoto ? (
                      <img src={realPhoto} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-4xl select-none">{fallbackEmoji}</span>
                    )}
                  </div>
                );
              })()}
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 text-xs font-medium text-[#CFE2D7]">
                <span>{formData.education_level ? `Tahap: ${formData.education_level}` : "Penjelajah StudyQuest"}</span>
                {isChildMode && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#FBBF24] font-semibold">Mod Anak</span>
                  </>
                )}
              </div>
              <h1 className="font-heading text-2xl md:text-3xl font-bold tracking-tight text-white">
                {user?.nickname || user?.full_name || "Pelajar"}
              </h1>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {isStudent && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setShowAvatar(!showAvatar)} 
                className="text-white bg-white/10 hover:bg-white/20 hover:text-white border border-white/20 rounded-xl text-xs h-10 px-4 font-semibold whitespace-nowrap shrink-0"
              >
                {showAvatar ? "Tutup Tetapan" : "Tukar Avatar/Gambar"}
              </Button>
            )}
            {editing && (
              <Button
                variant="ghost"
                size="sm"
                disabled={saving}
                onClick={() => setEditing(false)}
                className="text-white bg-white/10 hover:bg-white/20 rounded-xl text-xs h-10 px-3 font-semibold whitespace-nowrap shrink-0"
              >
                <X className="w-3.5 h-3.5 mr-1" /> Batal
              </Button>
            )}
            <Button 
              size="sm" 
              variant={editing ? "secondary" : "default"} 
              disabled={saving} 
              onClick={() => editing ? handleSaveProfile() : setEditing(true)} 
              className={`text-xs h-10 px-4 font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 ${
                editing ? "bg-[#F59E0B] hover:bg-[#D97706] text-[#10261F]" : "bg-white text-[#133E30] hover:bg-[#EFF4F0]"
              }`}
            >
              {saving ? "Menyimpan..." : editing ? "Simpan Profil" : "Kemaskini"}
            </Button>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* SIDEBAR KIRI */}
        <div className="lg:col-span-1 space-y-6">
          {isStudent && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-3 gap-3">
              <Card className="bg-white border border-[#DEE3D8] rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
                <CardContent className="p-4 text-center">
                  <p className="text-xl font-bold text-[#10261F] tabular-metric">{totalQuizzes}</p>
                  <p className="text-xs text-[#586D65] font-medium mt-0.5">Kuiz</p>
                </CardContent>
              </Card>
              <Card className="bg-white border border-[#DEE3D8] rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
                <CardContent className="p-4 text-center">
                  <p className="text-xl font-bold text-[#133E30] tabular-metric">Lv {progress?.level || 1}</p>
                  <p className="text-xs text-[#586D65] font-medium mt-0.5">Tahap</p>
                </CardContent>
              </Card>
              <Card className="bg-white border border-[#DEE3D8] rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
                <CardContent className="p-4 text-center">
                  <p className="text-xl font-bold text-[#B45309] tabular-metric">{wallet?.balance || 0}</p>
                  <p className="text-xs text-[#586D65] font-medium mt-0.5">Syiling</p>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {isStudent && (
            <div className="bg-white rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)] border border-[#DEE3D8] overflow-hidden">
              <StudentIdSection user={user} />
            </div>
          )}

          {isChildMode ? (
            <Button 
              variant="outline" 
              onClick={() => returnToParentMode("/parent")} 
              className="w-full rounded-xl h-11 text-[#133E30] border-[#D4E2DA] bg-[#EDF4F0] hover:bg-[#DDECE4] font-semibold whitespace-nowrap"
            >
              <Lock className="w-4 h-4 mr-2" /> Kunci &amp; Kembali ke Mod Ibu Bapa
            </Button>
          ) : (
            <Button 
              variant="outline" 
              onClick={handleLogout} 
              className="w-full rounded-xl h-11 text-rose-700 border-rose-200 bg-rose-50 hover:bg-rose-100 font-semibold whitespace-nowrap"
            >
              <LogOut className="w-4 h-4 mr-2" /> Log Keluar Akaun
            </Button>
          )}
        </div>

        {/* BAHAGIAN KANAN */}
        <div className="lg:col-span-2 space-y-6">
          
          <AnimatePresence>
            {showAvatar && isStudent && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }} 
                animate={{ opacity: 1, height: "auto" }} 
                exit={{ opacity: 0, height: 0 }} 
                className="overflow-hidden bg-white rounded-2xl border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)]"
              >
                <div className="p-1 border-b border-[#DEE3D8]">
                  <ProfilePhotoSection
                    user={user} 
                    avatarMode={avatarMode} 
                    setAvatarMode={setAvatarMode}
                    uploading={uploading} 
                    setUploading={setUploading} 
                    fileInputRef={fileInputRef}
                    handlePhotoUpload={handlePhotoUpload} 
                    handleRemovePhoto={handleRemovePhoto}
                    handleSaveAvatar={handleSaveAvatar} 
                    showAvatar={showAvatar} 
                    setShowAvatar={setShowAvatar}
                  />
                </div>

                <div className="p-6 bg-[#F7F8F4]">
                  <div className="flex items-center gap-2 mb-4">
                    <Sparkles className="w-5 h-5 text-[#133E30]" />
                    <h3 className="text-sm font-bold text-[#10261F]">Koleksi Avatar Percuma</h3>
                  </div>
                  
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-4">
                    {FREE_CSS_AVATARS.map((preset) => {
                      const cssValue = `css-avatar:${preset.id}`;
                      const isSelected = user?.profile_picture_url === cssValue;
                      return (
                        <button
                          key={preset.id}
                          onClick={() => handleSelectPresetAvatar(cssValue)}
                          disabled={uploading}
                          className={`relative aspect-square rounded-2xl border-2 transition-all overflow-hidden bg-gradient-to-br ${preset.bg} flex items-center justify-center text-2xl ${
                            isSelected 
                              ? "border-[#133E30] ring-2 ring-[#133E30]/20 scale-105" 
                              : "border-[#DEE3D8] hover:border-[#133E30]/50 hover:scale-105"
                          }`}
                        >
                          <span>{preset.emoji}</span>
                          {isSelected && (
                            <div className="absolute top-1 right-1 bg-white rounded-full p-0.5">
                              <Check className="w-3.5 h-3.5 text-[#133E30]" />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="p-6 bg-amber-50/60 border-t border-[#DEE3D8]">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Trophy className="w-5 h-5 text-[#B45309]" />
                      <h3 className="text-sm font-bold text-[#92400E]">Avatar Eksklusif (Akan Datang)</h3>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm font-bold text-[#B45309] tabular-metric">
                      <Coins className="w-4 h-4 text-[#D97706]" />
                      <span>{wallet?.balance || 0}</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                    {LOCKED_CSS_AVATARS.map((avatar) => (
                      <button
                        key={avatar.id}
                        onClick={handlePurchaseAvatar}
                        className="relative flex flex-col items-center p-2.5 rounded-2xl border border-[#DEE3D8] bg-white hover:border-[#D97706] transition-all overflow-hidden"
                      >
                        <div className={`relative w-full aspect-square rounded-xl overflow-hidden mb-2 bg-gradient-to-br ${avatar.bg} flex items-center justify-center text-2xl`}>
                          <span>{avatar.emoji}</span>
                          <div className="absolute inset-0 bg-[#10261F]/45 flex items-center justify-center">
                            <Lock className="w-5 h-5 text-white" />
                          </div>
                        </div>
                        <div className="text-center w-full">
                          <p className="text-xs font-bold text-[#10261F] truncate">{avatar.label}</p>
                          <div className="flex items-center justify-center gap-1 mt-0.5 text-xs font-semibold text-[#586D65] tabular-metric">
                            <Coins className="w-3 h-3 text-[#D97706]" />
                            {avatar.cost}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

              </motion.div>
            )}
          </AnimatePresence>

          {isStudent && (
            <CreatureCompanionSection
              user={user}
              xp={progress?.total_xp || 0}
              targetStudentId={targetStudentId}
              onCreatureChanged={handleCreatureChanged}
            />
          )}

          <Card className="border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)] rounded-2xl overflow-hidden bg-white">
            <CardContent className="p-6 md:p-8">
              <ProfileForm 
                user={user} 
                editing={editing} 
                formData={formData} 
                setFormData={setFormData} 
                isStudent={isStudent} 
              />
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
    </div>
  );
}