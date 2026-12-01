import React from "react";
import { Award, Lock, UserPlus, Check, KeyRound, GraduationCap } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { motion } from "framer-motion";
import { CREATURES } from "@/lib/avatarSystem";

const EDUCATION_LEVELS = [
  "Tahun 1", "Tahun 2", "Tahun 3", "Tahun 4", "Tahun 5", "Tahun 6",
  "Tingkatan 1", "Tingkatan 2", "Tingkatan 3", "Tingkatan 4", "Tingkatan 5"
];

const AVATAR_EMOJIS = ["🦖", "😊", "🤖", "⭐", "🐱", "🦸"];

export default function RoleSpecificStep({
  user,
  schoolName, setSchoolName,
  educationLevel, setEducationLevel,
  gradeYear, setGradeYear,
  age,
  // Parent-specific: Guardian PIN + First Child setup
  parentGatePin, setParentGatePin,
  addChildNow, setAddChildNow,
  childNickname, setChildNickname,
  childGrade, setChildGrade,
  childPin, setChildPin,
  childAvatar, setChildAvatar,
  childCreature, setChildCreature,
  // Teacher-specific (KIV)
  teachingSubjects, setTeachingSubjects,
  teachingLevel, setTeachingLevel
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -16 }}
      className="space-y-5"
    >
      {/* Student Fields */}
      {user?.app_role === "student" && (
        <>
          <div className="space-y-1.5">
            <Label htmlFor="school" className="text-xs font-semibold text-[#3C544B]">Nama Sekolah *</Label>
            <Input
              id="school"
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              placeholder="Cth: SK Taman Jaya"
              className="h-10 rounded-xl bg-[#F7F8F4] border-[#DEE3D8] text-sm focus-visible:ring-[#133E30]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="education" className="text-xs font-semibold text-[#3C544B]">Tahap Pendidikan *</Label>
              <Select value={educationLevel} onValueChange={setEducationLevel}>
                <SelectTrigger className="h-10 rounded-xl bg-[#F7F8F4] border-[#DEE3D8] text-sm">
                  <SelectValue placeholder="Pilih tahap" />
                </SelectTrigger>
                <SelectContent>
                  {EDUCATION_LEVELS.map((level) => (
                    <SelectItem key={level} value={level}>{level}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {age && !educationLevel && (
                <Card className="bg-[#EDF4F0] border-[#D4E2DA]">
                  <CardContent className="p-2.5">
                    <p className="text-xs text-[#133E30] font-medium flex items-center gap-1">
                      <Award className="w-3.5 h-3.5" />
                      Disyorkan untuk umur {age}: Tingkatan {Math.max(1, age - 12)}
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="grade" className="text-xs font-semibold text-[#3C544B]">Kelas (Pilihan)</Label>
              <Input
                id="grade"
                value={gradeYear}
                onChange={(e) => setGradeYear(e.target.value)}
                placeholder="Cth: 1 Jaya, 3 Bestari"
                className="h-10 rounded-xl bg-[#F7F8F4] border-[#DEE3D8] text-sm focus-visible:ring-[#133E30]"
              />
            </div>
          </div>
        </>
      )}

      {/* Parent Fields: Guardian PIN + Optional First Child Account Creation */}
      {user?.app_role === "parent" && (
        <div className="space-y-5">
          {/* Guardian Gate PIN Setup */}
          <div className="rounded-2xl border border-[#D4E2DA] bg-[#EDF4F0]/60 p-4 space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#133E30] text-white flex items-center justify-center shrink-0">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-sm text-[#10261F]">
                  Kunci Penjaga (PIN Mod Ibu Bapa 4-Digit) *
                </h3>
                <p className="text-xs text-[#3C544B] mt-0.5 leading-relaxed">
                  PIN ini menghalang anak keluar daripada Mod Murid atau membuka halaman langganan.
                </p>
              </div>
            </div>

            <div className="max-w-xs space-y-1">
              <Input
                id="parentGatePin"
                type="password"
                inputMode="numeric"
                maxLength={4}
                placeholder="••••"
                value={parentGatePin}
                onChange={(e) => setParentGatePin(e.target.value.replace(/\D/g, ""))}
                className="h-11 rounded-xl bg-white border-[#DEE3D8] text-center font-mono text-lg tracking-[0.4em] font-bold focus-visible:ring-[#133E30]"
              />
              <p className="text-[11px] text-[#586D65]">Masukkan 4 digit nombor rahsia ibu bapa.</p>
            </div>
          </div>

          {/* Toggle to create First Child Profile directly */}
          <div className="rounded-2xl border border-[#DEE3D8] bg-white p-4 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <Label htmlFor="add-child-toggle" className="font-heading font-bold text-sm text-[#10261F] cursor-pointer">
                    Sediakan Profil Anak Pertama Sekarang
                  </Label>
                  <p className="text-xs text-[#586D65] mt-0.5">
                    Cipta akaun anak terus atau matikan untuk tambah kemudian di Portal Ibu Bapa.
                  </p>
                </div>
              </div>
              <Switch
                id="add-child-toggle"
                checked={addChildNow}
                onCheckedChange={setAddChildNow}
              />
            </div>

            {addChildNow && (
              <div className="pt-3 border-t border-[#EDF1EA] space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <Label htmlFor="childNickname" className="text-xs font-semibold text-[#3C544B]">
                      Nama Panggilan Anak *
                    </Label>
                    <Input
                      id="childNickname"
                      value={childNickname}
                      onChange={(e) => setChildNickname(e.target.value)}
                      placeholder="Contoh: Adam, Aina"
                      className="h-10 rounded-xl bg-[#F7F8F4] border-[#DEE3D8] text-sm focus-visible:ring-[#133E30]"
                    />
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="childGrade" className="text-xs font-semibold text-[#3C544B] flex items-center gap-1">
                      <GraduationCap className="w-3.5 h-3.5 text-amber-600" /> Tahap Persekolahan *
                    </Label>
                    <Select value={childGrade} onValueChange={setChildGrade}>
                      <SelectTrigger className="h-10 rounded-xl bg-[#F7F8F4] border-[#DEE3D8] text-sm">
                        <SelectValue placeholder="Pilih tahun" />
                      </SelectTrigger>
                      <SelectContent>
                        {EDUCATION_LEVELS.map((level) => (
                          <SelectItem key={level} value={level}>{level}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
                  <div className="space-y-1">
                    <Label htmlFor="childPin" className="text-xs font-semibold text-[#3C544B] flex items-center gap-1">
                      <KeyRound className="w-3.5 h-3.5 text-[#133E30]" /> PIN Log Masuk Anak (4-Digit) *
                    </Label>
                    <Input
                      id="childPin"
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      placeholder="••••"
                      value={childPin}
                      onChange={(e) => setChildPin(e.target.value.replace(/\D/g, ""))}
                      className="h-10 rounded-xl bg-[#F7F8F4] border-[#DEE3D8] text-center font-mono text-base tracking-[0.35em] font-bold focus-visible:ring-[#133E30]"
                    />
                    <p className="text-[11px] text-[#586D65]">Digunakan anak di skrin Log Masuk Murid.</p>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-[#3C544B]">Avatar Profil Anak</Label>
                    <div className="grid grid-cols-6 gap-1.5">
                      {AVATAR_EMOJIS.map((emoji) => {
                        const selected = childAvatar === emoji;
                        return (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => setChildAvatar(emoji)}
                            className={`h-10 rounded-xl border text-lg flex items-center justify-center relative transition-colors ${
                              selected
                                ? "border-[#133E30] bg-[#EDF4F0]"
                                : "border-[#DEE3D8] bg-[#F7F8F4] hover:border-[#8BB5A2]"
                            }`}
                          >
                            <span>{emoji}</span>
                            {selected && (
                              <span className="absolute -top-1 -right-1 bg-[#133E30] text-white rounded-full p-0.5">
                                <Check className="w-2 h-2" />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-[#3C544B]">Pilih Makhluk Teman Belajar</Label>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {CREATURES.map((creature) => {
                      const active = childCreature === creature.id;
                      return (
                        <button
                          key={creature.id}
                          type="button"
                          onClick={() => setChildCreature(creature.id)}
                          className={`p-2 rounded-xl border text-center transition-colors ${
                            active
                              ? "border-[#133E30] bg-[#EDF4F0]"
                              : "border-[#DEE3D8] bg-[#F7F8F4] hover:border-[#8BB5A2]"
                          }`}
                        >
                          <div className="w-10 h-10 mx-auto rounded-lg overflow-hidden border border-[#DEE3D8] bg-white flex items-center justify-center">
                            {creature.imageUrl ? (
                              <img
                                src={creature.imageUrl}
                                alt={creature.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="text-xl leading-none">{creature.emoji}</span>
                            )}
                          </div>
                          <p className="text-[11px] font-semibold text-[#10261F] mt-1 truncate">{creature.name}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Teacher Fields (KIV) */}
      {user?.app_role === "teacher" && (
        <>
          <div className="space-y-1.5">
            <Label htmlFor="subjects" className="text-xs font-semibold text-[#3C544B]">Subjek Diajar *</Label>
            <Input
              id="subjects"
              value={teachingSubjects}
              onChange={(e) => setTeachingSubjects(e.target.value)}
              placeholder="Cth: Matematik, Sains, Bahasa Inggeris"
              className="h-10 rounded-xl bg-[#F7F8F4] border-[#DEE3D8] text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="teachingLevel" className="text-xs font-semibold text-[#3C544B]">Tahap Mengajar *</Label>
            <Select value={teachingLevel} onValueChange={setTeachingLevel}>
              <SelectTrigger className="h-10 rounded-xl bg-[#F7F8F4] border-[#DEE3D8] text-sm">
                <SelectValue placeholder="Pilih tahap" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="primary">Sekolah Rendah</SelectItem>
                <SelectItem value="secondary">Sekolah Menengah</SelectItem>
                <SelectItem value="both">Kedua-dua Tahap</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </>
      )}
    </motion.div>
  );
}