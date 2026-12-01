// src/components/parent/AddChildModal.jsx
import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import {
  Loader2, UserPlus, Sparkles, Key, GraduationCap, Check, Copy, ArrowUpRight
} from "lucide-react";
import { CREATURES } from "@/lib/avatarSystem";
import { useViewMode } from "@/lib/ViewModeContext";

const GRADE_OPTIONS = [
  "Tahun 1", "Tahun 2", "Tahun 3", "Tahun 4", "Tahun 5", "Tahun 6",
  "Tingkatan 1", "Tingkatan 2", "Tingkatan 3", "Tingkatan 4", "Tingkatan 5"
];

const AVATAR_OPTIONS = [
  { id: "dino", emoji: "🦖" },
  { id: "happy", emoji: "😊" },
  { id: "robot", emoji: "🤖" },
  { id: "star", emoji: "⭐" },
  { id: "cat", emoji: "🐱" },
  { id: "hero", emoji: "🦸" }
];

export default function AddChildModal({ open, onOpenChange, onChildAdded }) {
  const { toast } = useToast();
  const { enterChildMode } = useViewMode();

  const [formData, setFormData] = useState({
    nickname: "",
    fullName: "",
    grade: "Tahun 1",
    schoolName: "",
    pin: "",
    selectedAvatar: "🦖",
    selectedCreature: "mat"
  });

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [createdStudent, setCreatedStudent] = useState(null);
  const [copiedField, setCopiedField] = useState(null);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errorMessage) setErrorMessage("");
  };

  const resetForm = () => {
    setFormData({
      nickname: "",
      fullName: "",
      grade: "Tahun 1",
      schoolName: "",
      pin: "",
      selectedAvatar: "🦖",
      selectedCreature: "mat"
    });
    setErrorMessage("");
    setCreatedStudent(null);
    setCopiedField(null);
  };

  const copyText = async (value, key) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(key);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const cleanNickname = formData.nickname.trim();
    const cleanPin = formData.pin.trim();

    if (!cleanNickname) {
      setErrorMessage("Sila masukkan nama panggilan anak.");
      return;
    }

    if (!cleanPin || cleanPin.length !== 4 || !/^\d{4}$/.test(cleanPin)) {
      setErrorMessage("PIN mestilah tepat 4 digit nombor.");
      return;
    }

    setLoading(true);
    setErrorMessage("");

    try {
      const response = await base44.functions.invoke("createChildAccount", {
        nickname: cleanNickname,
        fullName: formData.fullName.trim() || cleanNickname,
        grade: formData.grade,
        school_name: formData.schoolName.trim() || undefined,
        pin: cleanPin,
        selectedAvatar: formData.selectedAvatar,
        selectedCreature: formData.selectedCreature
      });

      const result = response?.data || response;
      if (!result || result.success === false) {
        throw new Error(result?.error || "Gagal mendaftarkan profil anak.");
      }

      const student = result?.student || {};
      setCreatedStudent(student);

      toast({
        title: "Profil Anak Dicipta!",
        description: `Profil ${cleanNickname} (${student.student_id || student.username || "baharu"}) berjaya didaftarkan.`,
      });

      if (onChildAdded) {
        onChildAdded(student);
      }
    } catch (err) {
      console.error("AddChildModal Error:", err);
      setErrorMessage(err.message || "Pendaftaran gagal. Sila cuba lagi.");
      toast({
        title: "Pendaftaran Gagal",
        description: err.message || "Ralat pelayan tidak dijangka.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchChildNow = () => {
    if (!createdStudent) return;
    const studentToEnter = createdStudent;
    resetForm();
    onOpenChange(false);
    enterChildMode(studentToEnter);
  };

  return (
    <Dialog open={open} onOpenChange={(val) => { if (!loading) { if (!val) resetForm(); onOpenChange(val); } }}>
      <DialogContent className="sm:max-w-md bg-white rounded-2xl p-6 shadow-xl border border-[#DEE3D8] max-h-[90vh] overflow-y-auto">
        {createdStudent ? (
          <div className="space-y-4">
            <DialogHeader className="text-center space-y-1.5">
              <div className="w-12 h-12 rounded-2xl bg-[#EDF4F0] border border-[#D4E2DA] flex items-center justify-center mx-auto text-2xl">
                {createdStudent.selected_avatar || "🦖"}
              </div>
              <DialogTitle className="font-heading text-xl font-bold text-[#10261F]">
                Profil {createdStudent.nickname} Sedia!
              </DialogTitle>
              <DialogDescription className="text-xs text-[#586D65]">
                Simpan maklumat log masuk anak ini jika mereka log masuk dari peranti lain.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-2.5">
              <div className="rounded-xl bg-[#F7F8F4] border border-[#DEE3D8] p-3 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold text-[#586D65] uppercase">ID Murid</p>
                  <p className="font-mono text-sm font-bold text-[#133E30] tabular-metric">
                    {createdStudent.student_id || "-"}
                  </p>
                </div>
                {createdStudent.student_id && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => copyText(createdStudent.student_id, "sid")}
                    className="h-8 px-2.5 text-[#133E30] hover:bg-[#EDF4F0]"
                  >
                    {copiedField === "sid" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                )}
              </div>

              <div className="rounded-xl bg-[#F7F8F4] border border-[#DEE3D8] p-3 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold text-[#586D65] uppercase">Username</p>
                  <p className="font-mono text-sm font-bold text-[#10261F]">
                    {createdStudent.username || "-"}
                  </p>
                </div>
                {createdStudent.username && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => copyText(createdStudent.username, "uname")}
                    className="h-8 px-2.5 text-[#133E30] hover:bg-[#EDF4F0]"
                  >
                    {copiedField === "uname" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                )}
              </div>

              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold text-amber-800 uppercase">PIN &amp; Tahap</p>
                  <p className="font-mono text-sm font-bold text-amber-900 tabular-metric">
                    {createdStudent.child_login_pin} · {createdStudent.education_level}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <Button
                type="button"
                onClick={handleSwitchChildNow}
                className="w-full h-10 rounded-xl bg-[#133E30] hover:bg-[#1A5240] text-white text-xs font-semibold whitespace-nowrap"
              >
                <span>Buka Skrin {createdStudent.nickname} Sekarang</span>
                <ArrowUpRight className="w-4 h-4 ml-1.5 text-[#FBBF24]" />
              </Button>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetForm}
                  className="h-9 rounded-xl border-[#DEE3D8] text-[#133E30] hover:bg-[#EFF4F0] text-xs font-semibold"
                >
                  Tambah Anak Lain
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => { resetForm(); onOpenChange(false); }}
                  className="h-9 rounded-xl border-[#DEE3D8] text-[#586D65] hover:bg-[#F7F8F4] text-xs font-semibold"
                >
                  Selesai
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <>
            <DialogHeader className="space-y-1">
              <DialogTitle className="font-heading text-xl font-bold text-[#10261F] flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[#133E30]" /> Tambah Profil Anak Baharu
              </DialogTitle>
              <DialogDescription className="text-xs text-[#586D65] font-medium">
                Sediakan profil pembelajaran, teman belajar, dan PIN 4-digit untuk anak anda.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4 pt-2">
              {errorMessage && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-semibold text-rose-800">
                  {errorMessage}
                </div>
              )}

              {/* AVATAR SELECTOR */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-[#3C544B] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Pilih Avatar Profil
                </Label>
                <div className="grid grid-cols-6 gap-2">
                  {AVATAR_OPTIONS.map((item) => {
                    const isSelected = formData.selectedAvatar === item.emoji;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleInputChange("selectedAvatar", item.emoji)}
                        className={`aspect-square rounded-2xl border-2 flex items-center justify-center text-xl transition-colors relative bg-[#F7F8F4] ${
                          isSelected ? "border-[#133E30] bg-[#EDF4F0]" : "border-[#DEE3D8] hover:border-[#8BB5A2]"
                        }`}
                      >
                        <span>{item.emoji}</span>
                        {isSelected && (
                          <div className="absolute -top-1 -right-1 bg-[#133E30] text-white rounded-full p-0.5">
                            <Check className="w-2.5 h-2.5" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* COMPANION CREATURE SELECTOR */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-[#3C544B]">
                  Makhluk Teman Belajar
                </Label>
                <div className="grid grid-cols-3 gap-2">
                  {CREATURES.map((creature) => {
                    const active = formData.selectedCreature === creature.id;
                    return (
                      <button
                        key={creature.id}
                        type="button"
                        onClick={() => handleInputChange("selectedCreature", creature.id)}
                        className={`p-2 rounded-xl border text-left flex items-center gap-2 transition-colors ${
                          active
                            ? "border-[#133E30] bg-[#EDF4F0]"
                            : "border-[#DEE3D8] bg-[#F7F8F4] hover:border-[#8BB5A2]"
                        }`}
                      >
                        <div className="w-8 h-8 rounded-lg overflow-hidden border border-[#DEE3D8] bg-white shrink-0 flex items-center justify-center">
                          {creature.imageUrl ? (
                            <img
                              src={creature.imageUrl}
                              alt={creature.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-base leading-none">{creature.emoji}</span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#10261F] truncate">{creature.name}</p>
                          <p className="text-[10px] text-[#586D65] truncate">{creature.rpgClass}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* NICKNAME FIELD */}
              <div className="space-y-1">
                <Label htmlFor="nickname" className="text-xs font-semibold text-[#3C544B]">
                  Nama Panggilan <span className="text-rose-600">*</span>
                </Label>
                <Input
                  id="nickname"
                  placeholder="Contoh: Adam, Sarah"
                  value={formData.nickname}
                  onChange={(e) => handleInputChange("nickname", e.target.value)}
                  className="rounded-xl bg-[#F7F8F4] border-[#DEE3D8] text-[#10261F] font-medium text-xs h-10 focus:border-[#133E30]"
                  disabled={loading}
                  required
                />
              </div>

              {/* FULL NAME + SCHOOL */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="fullName" className="text-xs font-semibold text-[#3C544B]">
                    Nama Penuh (Pilihan)
                  </Label>
                  <Input
                    id="fullName"
                    placeholder="Nama penuh anak"
                    value={formData.fullName}
                    onChange={(e) => handleInputChange("fullName", e.target.value)}
                    className="rounded-xl bg-[#F7F8F4] border-[#DEE3D8] text-[#10261F] font-medium text-xs h-10 focus:border-[#133E30]"
                    disabled={loading}
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="schoolName" className="text-xs font-semibold text-[#3C544B]">
                    Nama Sekolah (Pilihan)
                  </Label>
                  <Input
                    id="schoolName"
                    placeholder="Cth: SK Taman Jaya"
                    value={formData.schoolName}
                    onChange={(e) => handleInputChange("schoolName", e.target.value)}
                    className="rounded-xl bg-[#F7F8F4] border-[#DEE3D8] text-[#10261F] font-medium text-xs h-10 focus:border-[#133E30]"
                    disabled={loading}
                  />
                </div>
              </div>

              {/* GRADE & PIN */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="grade" className="text-xs font-semibold text-[#3C544B] flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-amber-600" /> Tahap Persekolahan
                  </Label>
                  <select
                    id="grade"
                    value={formData.grade}
                    onChange={(e) => handleInputChange("grade", e.target.value)}
                    disabled={loading}
                    className="w-full h-10 px-3 rounded-xl border border-[#DEE3D8] font-semibold text-xs bg-[#F7F8F4] text-[#10261F] focus:outline-none focus:border-[#133E30]"
                  >
                    {GRADE_OPTIONS.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="pin" className="text-xs font-semibold text-[#3C544B] flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5 text-[#133E30]" /> PIN 4-Digit <span className="text-rose-600">*</span>
                  </Label>
                  <Input
                    id="pin"
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="••••"
                    value={formData.pin}
                    onChange={(e) => handleInputChange("pin", e.target.value.replace(/\D/g, ""))}
                    className="rounded-xl bg-[#F7F8F4] border-[#DEE3D8] text-[#10261F] font-mono font-bold text-center tracking-widest text-sm h-10 focus:border-[#133E30]"
                    disabled={loading}
                    required
                  />
                </div>
              </div>

              <DialogFooter className="pt-2 flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                  disabled={loading}
                  className="rounded-xl text-xs font-semibold border-[#DEE3D8] text-[#133E30] hover:bg-[#EFF4F0] h-10 px-4 whitespace-nowrap"
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  disabled={loading}
                  className="rounded-xl text-xs font-semibold bg-[#133E30] hover:bg-[#1A5240] text-white h-10 px-5 whitespace-nowrap"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> Mendaftarkan...
                    </>
                  ) : (
                    "Daftar Anak"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}