// src/pages/ChildProfilePage.jsx
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft, Key, Sparkles, Check, Loader2, ArrowUpRight, X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import ProfileForm from "@/components/profile/ProfileForm";
import StudentIdSection from "@/components/profile/StudentIdSection";
import ChildCredentialManager from "@/components/parent/ChildCredentialManager";
import ChildLearningReport from "@/components/parent/ChildLearningReport";
import { useViewMode } from "@/lib/ViewModeContext";
import { CREATURES, CSS_AVATAR_PRESETS, resolveCssAvatar } from "@/lib/avatarSystem";

const EMOJI_AVATARS = ["🦖", "😊", "🤖", "⭐", "🐱", "🦸", "🦉", "🦊"];

export default function ChildProfilePage() {
  const params = useParams();
  const routeChildId = params.childId || params.id;

  const navigate = useNavigate();
  const { toast } = useToast();
  const { enterChildMode } = useViewMode();

  const [childUser, setChildUser] = useState(null);
  const [activeChildId, setActiveChildId] = useState(null);
  const [progress, setProgress] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [totalQuizzes, setTotalQuizzes] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [showAvatar, setShowAvatar] = useState(false);
  const [openCredentialManager, setOpenCredentialManager] = useState(false);
  const [uploading, setUploading] = useState(false);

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

  const syncFormDataFromUser = (u) => {
    const eduLevel = u.education_level || u.school_year || "";
    setFormData({
      full_name: u.full_name || "",
      nickname: u.nickname || "",
      school_year: eduLevel,
      education_level: eduLevel,
      school_name: u.school_name || "",
      class_name: u.class_name || "",
      gender: u.gender || "",
      date_of_birth: u.date_of_birth || "",
      country: u.country || "Malaysia",
      state: u.state || "",
      district: u.district || "",
    });
  };

  const loadChildData = async () => {
    try {
      setLoading(true);

      const targetId =
        routeChildId ||
        localStorage.getItem("selected_child_id") ||
        localStorage.getItem("active_child_session") ||
        localStorage.getItem("active_student_id");

      if (!targetId) {
        toast({ title: "Mod Profil Anak", description: "Sila pilih anak dari senarai.", variant: "destructive" });
        navigate("/parent/children");
        return;
      }

      let fetchedUser = null;
      fetchedUser = await base44.entities.User.get(targetId).catch(() => null);

      if (!fetchedUser) {
        const matches = await base44.entities.User.filter({ student_id: targetId }).catch(() => []);
        if (matches && matches.length > 0) {
          fetchedUser = matches[0];
        }
      }

      if (!fetchedUser) {
        try {
          const res = await base44.functions.invoke("fetchParentChildren");
          const children = res?.data?.children || [];
          fetchedUser = children.find((c) => c.id === targetId || c.student_id === targetId);
        } catch (e) {
          console.warn("Edge function child fetch fallback skipped:", e);
        }
      }

      if (!fetchedUser) {
        try {
          const cachedMap = JSON.parse(localStorage.getItem("cached_children") || "{}");
          fetchedUser = cachedMap[targetId] || null;
        } catch {}
      }

      if (!fetchedUser) {
        toast({
          title: "Profil Tidak Ditemui",
          description: "Data murid tidak dapat dimuat turun dari pangkalan data.",
          variant: "destructive"
        });
        return;
      }

      const confirmedPkId = fetchedUser.id || targetId;
      setActiveChildId(confirmedPkId);
      setChildUser(fetchedUser);
      syncFormDataFromUser(fetchedUser);

      const [progs, wallets, attempts] = await Promise.all([
        base44.entities.Progress.filter({ student_id: confirmedPkId }).catch(() => []),
        base44.entities.Wallet.filter({ student_id: confirmedPkId }).catch(() => []),
        base44.entities.QuizAttempt.filter({ student_id: confirmedPkId }).catch(() => []),
      ]);

      setProgress(progs?.[0] || { level: 1, total_xp: 0 });
      setWallet(wallets?.[0] || { balance: 0 });
      setTotalQuizzes(attempts?.length || 0);
    } catch (err) {
      console.error("Error loading child profile:", err);
      toast({ title: "Ralat Sistem", description: "Gagal memuat turun profil murid.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadChildData();
  }, [routeChildId]);

  const handleSaveProfile = async () => {
    const targetId = activeChildId || childUser?.id || routeChildId;
    if (!targetId) return;

    setSaving(true);
    try {
      const resolvedGrade = formData.school_year || formData.education_level || "";
      const response = await base44.functions.invoke("updateChildProfile", {
        child_id: targetId,
        nickname: formData.nickname,
        full_name: formData.full_name,
        education_level: resolvedGrade,
        school_year: resolvedGrade,
        school_name: formData.school_name,
        gender: formData.gender,
        date_of_birth: formData.date_of_birth,
        state: formData.state || "",
        district: formData.district || "",
        class_name: formData.class_name || "",
        country: formData.country || "Malaysia",
      });

      const resPayload = response?.data || response;
      if (resPayload?.success !== true || resPayload?.user?.id !== targetId) {
        throw new Error(resPayload?.error || "Gagal mengemaskini profil anak.");
      }

      if (resPayload?.user) {
        setChildUser(resPayload.user);
        syncFormDataFromUser(resPayload.user);
        const cachedChildren = JSON.parse(localStorage.getItem("cached_children") || "{}");
        cachedChildren[targetId] = { ...cachedChildren[targetId], ...resPayload.user };
        localStorage.setItem("cached_children", JSON.stringify(cachedChildren));
      }

      setEditing(false);
      toast({ title: "Profil Disimpan!", description: "Maklumat anak telah dikemas kini di pangkalan data." });
    } catch (err) {
      toast({ title: "Gagal Menyimpan", description: err.message || "Ralat pelayan", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    if (childUser) syncFormDataFromUser(childUser);
    setEditing(false);
  };

  const handleSaveEmojiAvatar = async (emoji) => {
    setUploading(true);
    try {
      const targetId = activeChildId || childUser?.id;
      await base44.functions.invoke("updateChildProfile", {
        child_id: targetId,
        selected_avatar: emoji,
        clear_profile_picture: true,
      });

      setChildUser((prev) => ({
        ...prev,
        selected_avatar: emoji,
        avatar_emoji: emoji,
        profile_picture_url: ""
      }));
      toast({ title: "Avatar Ditukar!", description: "Avatar emoji baharu telah disimpan." });
    } catch {
      toast({ title: "Gagal", description: "Sila cuba lagi.", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const handleSelectCssAvatar = async (presetId) => {
    setUploading(true);
    const cssUrl = `css-avatar:${presetId}`;
    try {
      const targetId = activeChildId || childUser?.id;
      await base44.functions.invoke("updateChildProfile", {
        child_id: targetId,
        profile_picture_url: cssUrl,
      });

      setChildUser((prev) => ({ ...prev, profile_picture_url: cssUrl }));
      toast({ title: "Avatar Ditukar!", description: "Gaya avatar baharu telah dikemas kini." });
    } catch {
      toast({ title: "Gagal", description: "Tidak dapat menukar avatar.", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const handleGuardianPhoto = async (file, remove = false) => {
    const childId = activeChildId || childUser?.id;
    if (!childId || (!remove && !file)) return;
    if (!remove && (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024)) {
      toast({ title: "Pilih gambar JPG, PNG atau WebP di bawah 5 MB.", variant: "destructive" });
      return;
    }
    setUploading(true);
    try {
      const uploaded = remove ? null : await base44.integrations.Core.UploadFile({ file });
      const photo = remove ? "" : uploaded?.file_url;
      if (!remove && !photo) throw new Error("Gambar belum dimuat naik.");
      const response = await base44.functions.invoke("updateChildProfile", { child_id: childId, profile_picture_url: photo });
      const data = response?.data || response;
      if (data?.success !== true || data.user?.id !== childId ||
          (data.user?.profile_picture_url || "") !== photo) throw new Error("Perubahan belum disahkan.");
      setChildUser((previous) => ({ ...previous, ...data.user }));
      toast({ title: remove ? "Foto profil ditanggalkan." : "Foto profil disimpan." });
    } catch {
      toast({ title: "Foto belum dikemas kini. Cuba lagi.", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const handleSelectCreature = async (creatureId) => {
    setUploading(true);
    try {
      const targetId = activeChildId || childUser?.id;
      await base44.functions.invoke("updateChildProfile", {
        child_id: targetId,
        selected_creature: creatureId,
      });
      setChildUser((prev) => ({ ...prev, selected_creature: creatureId }));
      toast({ title: "Makhluk Teman Ditukar!", description: "Teman belajar anak berjaya dikemas kini." });
    } catch {
      toast({ title: "Gagal", description: "Tidak dapat menukar teman belajar.", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-9 h-9 text-[#133E30] animate-spin" />
        <p className="mt-3 text-xs font-semibold text-[#586D65] uppercase tracking-wider">Memuat turun profil anak...</p>
      </div>
    );
  }

  const childDisplayName = childUser?.nickname || childUser?.full_name || "Pelajar";
  const resolvedCssAvatar = resolveCssAvatar(childUser?.profile_picture_url);
  const currentCreature = CREATURES.find((c) => c.id === childUser?.selected_creature) || CREATURES[0];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 text-[#10261F]">
      {/* BACK & TOP ACTIONS */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="outline"
          onClick={() => navigate("/parent/children")}
          className="rounded-xl text-xs font-semibold bg-white border-[#DEE3D8] text-[#133E30] hover:bg-[#EFF4F0] whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" /> Kembali ke Senarai Anak
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          {childUser && (
            <Button
              variant="outline"
              onClick={() => enterChildMode(childUser)}
              className="rounded-xl text-xs font-semibold bg-white border-[#DEE3D8] text-[#133E30] hover:bg-[#EFF4F0] whitespace-nowrap"
            >
              <span>Buka Skrin Anak</span>
              <ArrowUpRight className="w-3.5 h-3.5 ml-1.5 text-amber-600" />
            </Button>
          )}
          <Button
            onClick={() => setOpenCredentialManager(true)}
            className="bg-[#133E30] hover:bg-[#1A5240] text-white rounded-xl text-xs font-semibold whitespace-nowrap"
          >
            <Key className="w-3.5 h-3.5 mr-1.5" /> Pengurusan PIN &amp; Log Masuk
          </Button>
        </div>
      </div>

      {/* BANNER HEADER */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-[#133E30] p-6 md:p-8 text-white shadow-sm"
      >
        <div className="relative flex flex-col md:flex-row items-center justify-between gap-6 z-10">
          <div className="flex flex-col md:flex-row items-center gap-5 text-center md:text-left">
            <div className="w-24 h-24 rounded-2xl bg-white/15 flex items-center justify-center overflow-hidden border border-white/25 shrink-0">
              {resolvedCssAvatar ? (
                <div className={`w-full h-full bg-gradient-to-br ${resolvedCssAvatar.bg} flex items-center justify-center text-4xl`}>
                  {resolvedCssAvatar.emoji}
                </div>
              ) : childUser?.profile_picture_url ? (
                <img src={childUser.profile_picture_url} alt={childDisplayName} className="w-full h-full object-cover" />
              ) : (
                <span className="text-4xl select-none">{childUser?.selected_avatar || childUser?.avatar_emoji || "🦧"}</span>
              )}
            </div>

            <div className="space-y-1">
              <h1 className="text-2xl md:text-3xl font-heading font-bold tracking-tight">{childDisplayName}</h1>
              <p className="text-[#C7DCD2] font-medium text-sm">
                {formData.school_year || formData.education_level || "Murid StudyQuest"} · Teman: {currentCreature.emoji} {currentCreature.name}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAvatar(!showAvatar)}
              className="text-white bg-white/10 hover:bg-white/20 rounded-xl text-xs h-10 px-4 font-semibold whitespace-nowrap"
            >
              {showAvatar ? "Tutup Avatar" : "Tukar Avatar & Teman"}
            </Button>

            {editing && (
              <Button
                variant="ghost"
                size="sm"
                disabled={saving}
                onClick={handleCancelEdit}
                className="text-white bg-white/10 hover:bg-white/20 rounded-xl text-xs h-10 px-3 font-semibold whitespace-nowrap"
              >
                <X className="w-3.5 h-3.5 mr-1" /> Batal
              </Button>
            )}

            <Button
              size="sm"
              disabled={saving}
              onClick={() => (editing ? handleSaveProfile() : setEditing(true))}
              className={`text-xs h-10 px-4 font-semibold rounded-xl transition-colors whitespace-nowrap ${
                editing ? "bg-[#F59E0B] hover:bg-[#D97706] text-[#10261F]" : "bg-white text-[#133E30] hover:bg-[#EFF4F0]"
              }`}
            >
              {saving ? "Menyimpan..." : editing ? "Simpan Profil" : "Kemaskini Profil"}
            </Button>
          </div>
        </div>
      </motion.div>

      {/* MAIN CONTENT GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* LEFT COLUMN: METRICS & STUDENT ID */}
        <div className="lg:col-span-1 space-y-5">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-3 gap-3">
            <Card className="border-[#DEE3D8] bg-white rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
              <CardContent className="p-4 text-center">
                <p className="text-xl font-heading font-bold text-[#10261F] tabular-metric">{totalQuizzes}</p>
                <p className="text-[11px] text-[#586D65] uppercase font-semibold">Kuiz</p>
              </CardContent>
            </Card>
            <Card className="border-[#DEE3D8] bg-white rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
              <CardContent className="p-4 text-center">
                <p className="text-xl font-heading font-bold text-[#133E30] tabular-metric">Lv {progress?.level || 1}</p>
                <p className="text-[11px] text-[#586D65] uppercase font-semibold">Tahap</p>
              </CardContent>
            </Card>
            <Card className="border-[#DEE3D8] bg-white rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
              <CardContent className="p-4 text-center">
                <p className="text-xl font-heading font-bold text-amber-600 tabular-metric">{wallet?.balance || 0}</p>
                <p className="text-[11px] text-[#586D65] uppercase font-semibold">Syiling</p>
              </CardContent>
            </Card>
          </motion.div>

          <div className="bg-white rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)] border border-[#DEE3D8] overflow-hidden">
            {childUser?.is_child_account === true ? (
              <div className="space-y-2 p-4 sm:p-5">
                <h2 className="font-heading text-base font-bold">Akaun Murid</h2>
                <p className="text-sm text-[#425A50]">ID Murid</p>
                <p className="break-all font-mono text-base font-bold text-[#10261F]">{childUser.student_id || "Semak pada Pengurusan PIN & Log Masuk"}</p>
                <Button type="button" variant="outline" onClick={() => setOpenCredentialManager(true)}
                  className="min-h-11 w-full text-[#133E30]">Urus PIN dan log masuk</Button>
              </div>
            ) : <StudentIdSection user={childUser} />}
          </div>
        </div>

        {/* RIGHT COLUMN: PROFILE FORM & AVATAR/CREATURE SELECTOR */}
        <div className="lg:col-span-2 space-y-5">
          <AnimatePresence>
            {showAvatar && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden bg-white rounded-2xl border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)] p-6 space-y-5"
              >
                {childUser?.is_child_account === true && (
                  <div className="space-y-2 rounded-xl border border-[#D8E5D8] bg-[#F6F9F5] p-4">
                    <h3 className="font-heading text-base font-bold">Foto profil anak</h3>
                    <p className="text-sm text-[#425A50]">Foto boleh muncul pada paparan profil StudyQuest. Gunakan avatar jika anda tidak mahu menggunakan foto sebenar.</p>
                    <label className="block text-sm font-semibold" htmlFor="guardian-child-photo">Pilih gambar</label>
                    <input id="guardian-child-photo" type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading}
                      className="block w-full text-sm file:mr-3 file:min-h-10 file:rounded-lg file:border file:border-[#C6DAD0] file:bg-white file:px-3 file:text-sm file:font-bold"
                      onChange={event => {
                        const file = event.target.files?.[0];
                        event.target.value = "";
                        if (file) void handleGuardianPhoto(file);
                      }} />
                    {childUser.profile_picture_url && !resolveCssAvatar(childUser.profile_picture_url) && (
                      <Button type="button" variant="outline" disabled={uploading} onClick={() => handleGuardianPhoto(null, true)}
                        className="min-h-11">Tanggalkan foto</Button>
                    )}
                  </div>
                )}
                {/* Emoji Avatars */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="w-4 h-4 text-[#133E30]" />
                    <h3 className="text-sm font-heading font-bold text-[#10261F]">Avatar Emoji Pantas</h3>
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
                    {EMOJI_AVATARS.map((emoji) => {
                      const isSelected = !childUser?.profile_picture_url && (childUser?.selected_avatar === emoji || childUser?.avatar_emoji === emoji);
                      return (
                        <button
                          key={emoji}
                          type="button"
                          disabled={uploading}
                          onClick={() => handleSaveEmojiAvatar(emoji)}
                          className={`aspect-square rounded-2xl border-2 text-2xl flex items-center justify-center transition-colors ${
                            isSelected ? "border-[#133E30] bg-[#EDF4F0]" : "border-[#DEE3D8] bg-[#F7F8F4] hover:border-[#8BB5A2]"
                          }`}
                        >
                          {emoji}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Preset CSS Avatars */}
                <div>
                  <h3 className="text-sm font-heading font-bold text-[#10261F] mb-3">Gaya Avatar Berwarna</h3>
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                    {CSS_AVATAR_PRESETS.slice(0, 12).map((preset) => {
                      const isSelected = childUser?.profile_picture_url === `css-avatar:${preset.id}`;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handleSelectCssAvatar(preset.id)}
                          disabled={uploading}
                          className={`relative aspect-square rounded-2xl border-2 transition-all overflow-hidden bg-gradient-to-br ${preset.bg} flex items-center justify-center text-2xl ${
                            isSelected
                              ? "border-[#133E30] ring-2 ring-[#133E30]/30"
                              : "border-[#DEE3D8] hover:border-[#133E30]/50"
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

                {/* Companion Creature */}
                <div>
                  <h3 className="text-sm font-heading font-bold text-[#10261F] mb-3">Penjaga RPG &amp; Teman Belajar</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {CREATURES.map((creature) => {
                      const active = childUser?.selected_creature === creature.id;
                      return (
                        <button
                          key={creature.id}
                          type="button"
                          disabled={uploading}
                          onClick={() => handleSelectCreature(creature.id)}
                          className={`p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition-colors ${
                            active ? "border-[#133E30] bg-[#EDF4F0]" : "border-[#DEE3D8] bg-[#F7F8F4] hover:border-[#8BB5A2]"
                          }`}
                        >
                          <div className="w-10 h-10 rounded-xl overflow-hidden border border-[#DEE3D8] bg-white shrink-0 flex items-center justify-center">
                            {creature.imageUrl ? (
                              <img
                                src={creature.imageUrl}
                                alt={creature.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="text-xl">{creature.emoji}</span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#10261F] truncate">{creature.name}</p>
                            <p className="text-[11px] text-[#586D65] truncate">{creature.rpgClass}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <Card className="border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)] rounded-2xl overflow-hidden bg-white">
            <CardContent className="p-6 md:p-8">
              <ProfileForm
                user={childUser}
                editing={editing}
                formData={formData}
                setFormData={setFormData}
                isStudent={true}
              />
            </CardContent>
          </Card>
        </div>
      </div>

      {routeChildId && activeChildId && (
        <ChildLearningReport key={activeChildId} childId={activeChildId} childName={childUser?.nickname || childUser?.full_name} />
      )}

      {/* CREDENTIAL MANAGER MODAL */}
      {childUser && (
        <ChildCredentialManager
          open={openCredentialManager}
          onOpenChange={setOpenCredentialManager}
          child={childUser}
          onCredentialsUpdated={loadChildData}
        />
      )}
    </div>
  );
}