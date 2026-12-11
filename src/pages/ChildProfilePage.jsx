import { notifyStudentPortrait, portraitUpdate } from "@/lib/studentPortrait.mjs";
import StudentPortrait from "@/components/avatar/StudentPortrait";
// src/pages/ChildProfilePage.jsx
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { prepareStudentNameVoice } from "@/lib/studentNameVoice";
import { Link, useLocation, useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft, Key, Sparkles, Check, Loader2, ArrowUpRight, X, BookOpen, ChevronDown, Coins, GraduationCap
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
  const { hash, search } = useLocation();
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

  useEffect(() => {
    if (!loading && childUser && activeChildId && hash === "#laporan") {
      document.getElementById("laporan")?.scrollIntoView({ block: "start" });
    }
  }, [activeChildId, childUser, hash, loading]);

  useEffect(() => {
    if (loading || !childUser?.id || !activeChildId) return;
    const step = new URLSearchParams(search).get("complete");
    if (step === "pin") setOpenCredentialManager(true);
    else if (step === "level") setEditing(true);
    if (step === "pin" || step === "level") navigate("/parent/children/" + encodeURIComponent(activeChildId), { replace:true });
  }, [activeChildId, childUser?.id, loading, navigate, search]);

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
        void prepareStudentNameVoice(targetId);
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

  const savePortrait = async (fields, matches, title) => {
    const id = childUser?.id;
    if (!id || uploading) return;
    setUploading(true);
    try {
      const response = await base44.functions.invoke("updateChildProfile", { child_id: id, ...fields });
      const data = response?.data ?? response;
      const saved = data?.success === true && portraitUpdate(data.user, id);
      if (!saved || !matches(saved)) throw new Error("Perubahan belum disahkan.");
      setChildUser(prev => prev?.id === id ? { ...prev, ...saved } : prev);
      notifyStudentPortrait(id);
      toast({ title });
    } catch {
      toast({ title: "Gambar profil belum disimpan.", description: "Cuba lagi.", variant: "destructive" });
    } finally { setUploading(false); }
  };

  const handleSaveEmojiAvatar = emoji => savePortrait(
    { selected_avatar: emoji, clear_profile_picture: true },
    saved => saved.selected_avatar === emoji && !saved.profile_picture_url,
    "Avatar emoji disimpan."
  );
  const handleSelectCssAvatar = presetId => {
    const value = "css-avatar:" + presetId;
    return savePortrait({ profile_picture_url: value }, saved => saved.profile_picture_url === value, "Gaya avatar disimpan.");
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
      setChildUser((previous) => previous?.id === childId ? { ...previous, ...data.user } : previous);
      notifyStudentPortrait(childId);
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
      <div role="status" className="m-4 flex min-h-40 items-center justify-center gap-2 rounded-2xl border border-[#DAE6DA] bg-white p-5 text-sm font-semibold text-[#39574A]">
        <Loader2 aria-hidden="true" className="size-5 animate-spin motion-reduce:animate-none" /> Memuatkan profil anak…
      </div>
    );
  }

  const childDisplayName = childUser?.nickname || childUser?.full_name || "Pelajar";
  const currentCreature = CREATURES.find((c) => c.id === childUser?.selected_creature) || CREATURES[0];

  if (!childUser) {
    return <section className="m-4 space-y-3 rounded-2xl border border-[#DAE6DA] bg-white p-5">
      <h1 className="font-heading text-xl font-bold text-[#122D21]">Profil anak tidak dapat dimuatkan</h1>
      <Button asChild variant="outline" className="min-h-11 rounded-xl"><Link to="/parent/children"><ArrowLeft aria-hidden="true" className="mr-2 size-4" /> Kembali ke Anak Saya</Link></Button>
    </section>;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-3 py-4 text-[#122D21] sm:space-y-6 sm:px-6">
      <Link to="/parent/children" className="inline-flex min-h-11 items-center gap-2 rounded-xl px-2 text-sm font-semibold text-[#285544] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#08765A]">
        <ArrowLeft aria-hidden="true" className="size-4" /> Kembali ke Anak Saya
      </Link>
      <header className="relative isolate overflow-hidden rounded-[1.75rem] border border-[#35634D] bg-[radial-gradient(ellipse_at_90%_5%,#397453_0%,transparent_60%),linear-gradient(130deg,#0D3024,#19533B)] p-4 text-white shadow-sm sm:p-7">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 opacity-20 [background-image:radial-gradient(#EBDD9F_1px,transparent_1px)] [background-size:16px_16px] [mask-image:linear-gradient(110deg,transparent_20%,#000)]" />
        <p className="text-xs font-bold uppercase tracking-[.16em] text-[#FFE3A1]">Profil anak · Portal Ibu Bapa</p>
        <div className="mt-3 flex items-center gap-3.5 sm:gap-5">
          <StudentPortrait profile={childUser} className="size-14 rounded-2xl border border-white/30 text-2xl sm:size-[4.5rem] sm:text-3xl" />
          <div className="min-w-0">
            <h1 className="break-words font-heading text-2xl font-extrabold tracking-tight text-[#FFF9E9] sm:text-4xl">{childDisplayName}</h1>
            <p className="mt-1 text-sm font-semibold text-[#E6F4E9]">{childUser.school_year || childUser.education_level || "Tahun belum ditetapkan"}</p>
          </div>
        </div>
        <div className="mt-4 grid gap-2 sm:flex sm:flex-wrap">
          <Button type="button" onClick={() => enterChildMode(childUser)} className="min-h-11 justify-center gap-2 rounded-xl bg-[#FFDC8D] px-4 text-sm font-bold text-[#412C10] hover:bg-[#FFEABD]">
            Masuk Mod Anak <ArrowUpRight aria-hidden="true" className="size-4" />
          </Button>
          <Button type="button" variant="outline" onClick={() => setOpenCredentialManager(true)}
            className="min-h-11 justify-center gap-2 rounded-xl border-[#F1E1BC]/50 bg-transparent px-4 text-sm font-bold text-[#FFF5D9] hover:bg-white/15 hover:text-white">
            <Key aria-hidden="true" className="size-4" /> Urus PIN Murid
          </Button>
          {routeChildId && activeChildId && <a href="#laporan" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-[#FFF5D9] hover:bg-white/15 focus-visible:outline focus-visible:outline-2">
            <BookOpen aria-hidden="true" className="size-4" /> Lihat laporan
          </a>}
        </div>
      </header>

      <dl className="grid grid-cols-3 gap-2 rounded-[1.4rem] border border-[#DAE6DA] bg-white p-3 text-sm shadow-sm sm:gap-4 sm:p-4">
        {[
          { label: "Kuiz", value: totalQuizzes, icon: BookOpen },
          { label: "Tahap", value: progress?.level ?? "–", icon: GraduationCap },
          { label: "Syiling", value: wallet?.balance ?? "–", icon: Coins },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="min-w-0 rounded-xl bg-[#F4F8F3] p-2 text-center sm:p-3">
            <dt className="flex items-center justify-center gap-1 text-xs font-semibold text-[#496257] sm:text-sm"><Icon aria-hidden="true" className="size-3.5 shrink-0 text-[#2E694D]" />{label}</dt>
            <dd className="mt-0.5 break-words font-heading text-lg font-extrabold tabular-nums sm:text-xl">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(15rem,1fr)_minmax(0,2fr)]">
        <aside className="min-w-0 space-y-4">
          <section className="rounded-[1.4rem] border border-[#DAE6DA] bg-white p-4 shadow-sm sm:p-5">
            <h2 className="font-heading text-lg font-extrabold">Akaun Murid</h2>
            {childUser.is_child_account === true ? (
              <dl className="mt-3 space-y-3 text-sm">
                <div><dt className="font-semibold text-[#496257]">Nama pengguna</dt><dd className="break-all font-mono text-[#122D21]">{childUser.username || "Tidak tersedia"}</dd></div>
                <div><dt className="font-semibold text-[#496257]">ID murid</dt><dd className="break-all font-mono text-[#122D21]">{childUser.student_id || "Tidak tersedia"}</dd></div>
              </dl>
            ) : <StudentIdSection user={childUser} />}
          </section>
          <section className="space-y-3 rounded-[1.4rem] border border-[#DAE6DA] bg-white p-4 shadow-sm sm:p-5">
            <div><h2 className="font-heading text-lg font-extrabold">Avatar &amp; peneman</h2>
              <p className="mt-1 text-sm text-[#496257]">Peneman sekarang: {currentCreature.emoji} {currentCreature.name}</p>
            </div>
            <Button type="button" variant="outline" aria-expanded={showAvatar} aria-controls="child-appearance"
              onClick={() => setShowAvatar((shown) => !shown)} className="min-h-11 w-full justify-between gap-2 whitespace-normal rounded-xl border-[#D7E5DA] text-sm font-semibold text-[#194832] hover:bg-[#EDF6EE]">
              {showAvatar ? "Tutup pilihan rupa" : "Urus rupa & peneman"} <ChevronDown aria-hidden="true" className={`size-4 shrink-0 ${showAvatar ? "rotate-180" : ""}`} />
            </Button>
          </section>
        </aside>

        <div className="min-w-0 space-y-4">
          <Card className="rounded-[1.4rem] border-[#DAE6DA] bg-white shadow-sm">
            <CardContent className="space-y-4 p-4 sm:p-6">
              <ProfileForm user={childUser} editing={editing} formData={formData} setFormData={setFormData} isStudent />
              <div className="flex flex-wrap justify-end gap-2 border-t border-[#E3EBE1] pt-4">
                {editing && <Button type="button" variant="outline" disabled={saving} onClick={handleCancelEdit} className="min-h-11 rounded-xl text-sm font-semibold"><X aria-hidden="true" className="mr-1 size-4" /> Batal</Button>}
                <Button type="button" disabled={saving} onClick={() => (editing ? handleSaveProfile() : setEditing(true))}
                  className="min-h-11 rounded-xl bg-[#164532] text-sm font-bold text-white hover:bg-[#225740]">
                  {saving ? "Menyimpan…" : editing ? "Simpan Profil" : "Sunting Profil"}
                </Button>
              </div>
            </CardContent>
          </Card>

          <AnimatePresence>
            {showAvatar && (
              <motion.div
                id="child-appearance"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="min-w-0 space-y-5 overflow-hidden rounded-[1.4rem] border border-[#DAE6DA] bg-white p-4 shadow-sm sm:p-6"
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
                    <h3 className="text-sm font-heading font-bold text-[#10261F]">Pilih avatar emoji</h3>
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
                    {EMOJI_AVATARS.map((emoji) => {
                      const isSelected = !childUser?.profile_picture_url && (childUser?.selected_avatar === emoji || childUser?.avatar_emoji === emoji);
                      return (
                        <button
                          key={emoji}
                          type="button"
                          aria-label={"Pilih avatar " + emoji}
                          aria-pressed={isSelected}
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
                          aria-label={"Pilih gaya avatar " + (preset.name || preset.emoji)}
                          aria-pressed={isSelected}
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
                  <h3 className="text-sm font-heading font-bold text-[#10261F] mb-3">Peneman belajar</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {CREATURES.map((creature) => {
                      const active = childUser?.selected_creature === creature.id;
                      return (
                        <button
                          key={creature.id}
                          type="button"
                          aria-pressed={active}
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

        </div>
      </div>

      {routeChildId && activeChildId && (
        <section id="laporan" className="scroll-mt-24" aria-label="Laporan pembelajaran anak">
          <ChildLearningReport key={activeChildId} childId={activeChildId} childName={childDisplayName} autoOpen={hash === "#laporan"} />
        </section>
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