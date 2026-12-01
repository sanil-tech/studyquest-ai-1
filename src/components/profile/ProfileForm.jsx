import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getDistrictsForState, MALAYSIA_STATES } from "@/lib/malaysiaDistricts";

const GENDER_LABELS = {
  male: "Lelaki",
  female: "Perempuan",
  other: "Lain-lain",
  prefer_not_to_say: "Tidak mahu nyatakan",
};

const GRADE_OPTIONS = [
  "Tahun 1", "Tahun 2", "Tahun 3", "Tahun 4", "Tahun 5", "Tahun 6",
  "Tingkatan 1", "Tingkatan 2", "Tingkatan 3", "Tingkatan 4", "Tingkatan 5"
];

export default function ProfileForm({ user, editing, formData, setFormData, isStudent }) {
  const currentGradeValue = formData.school_year || formData.education_level || "";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
    >
      <Card className="border-0 shadow-none bg-transparent">
        <CardHeader className="px-0 pt-0 pb-4 border-b border-[#EDF1EA]">
          <CardTitle className="font-heading font-bold text-base text-[#10261F]">
            {isStudent ? "Profil Murid & Sekolah" : "Butiran Peribadi"}
          </CardTitle>
        </CardHeader>
        <CardContent className="px-0 pb-0 pt-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-xs font-semibold text-[#586D65]">Nama Penuh</Label>
              {editing ? (
                <Input
                  value={formData.full_name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, full_name: e.target.value }))}
                  placeholder="Nama penuh murid"
                  className="mt-1 h-10 rounded-xl bg-[#F7F8F4] border-[#DEE3D8] text-sm"
                />
              ) : (
                <div className="mt-1 p-2.5 bg-[#F7F8F4] rounded-xl border border-[#DEE3D8]">
                  <p className="text-sm font-medium text-[#10261F]">{user?.full_name || "Tidak ditetapkan"}</p>
                </div>
              )}
            </div>

            <div>
              <Label className="text-xs font-semibold text-[#586D65]">Nama Panggilan</Label>
              {editing ? (
                <Input
                  value={formData.nickname}
                  onChange={(e) => setFormData((prev) => ({ ...prev, nickname: e.target.value }))}
                  placeholder="Nama panggilan"
                  className="mt-1 h-10 rounded-xl bg-[#F7F8F4] border-[#DEE3D8] text-sm"
                />
              ) : (
                <p className="text-sm font-medium text-[#10261F] mt-1.5">{user?.nickname || "Tidak ditetapkan"}</p>
              )}
            </div>

            {isStudent && (
              <>
                <div>
                  <Label className="text-xs font-semibold text-[#586D65]">Tahap Persekolahan</Label>
                  {editing ? (
                    <Select
                      value={currentGradeValue}
                      onValueChange={(v) => setFormData((prev) => ({ ...prev, school_year: v, education_level: v }))}
                    >
                      <SelectTrigger className="mt-1 h-10 rounded-xl bg-[#F7F8F4] border-[#DEE3D8] text-sm">
                        <SelectValue placeholder="Pilih tahap" />
                      </SelectTrigger>
                      <SelectContent>
                        {GRADE_OPTIONS.map((g) => (
                          <SelectItem key={g} value={g}>{g}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <p className="text-sm font-medium text-[#10261F] mt-1.5">
                      {user?.education_level || user?.school_year || "Tidak ditetapkan"}
                    </p>
                  )}
                </div>

                <div>
                  <Label className="text-xs font-semibold text-[#586D65]">Kelas</Label>
                  {editing ? (
                    <Input
                      value={formData.class_name}
                      onChange={(e) => setFormData((prev) => ({ ...prev, class_name: e.target.value }))}
                      placeholder="Cth: 1A, 3 Bestari"
                      className="mt-1 h-10 rounded-xl bg-[#F7F8F4] border-[#DEE3D8] text-sm"
                    />
                  ) : (
                    <p className="text-sm font-medium text-[#10261F] mt-1.5">{user?.class_name || "Tidak ditetapkan"}</p>
                  )}
                </div>
              </>
            )}

            <div>
              <Label className="text-xs font-semibold text-[#586D65]">Nama Sekolah</Label>
              {editing ? (
                <Input
                  value={formData.school_name}
                  onChange={(e) => setFormData((prev) => ({ ...prev, school_name: e.target.value }))}
                  placeholder={isStudent ? "Cth: SK Taman Jaya" : "Sekolah/institusi anda"}
                  className="mt-1 h-10 rounded-xl bg-[#F7F8F4] border-[#DEE3D8] text-sm"
                />
              ) : (
                <p className="text-sm font-medium text-[#10261F] mt-1.5">{user?.school_name || "Tidak ditetapkan"}</p>
              )}
            </div>

            <div>
              <Label className="text-xs font-semibold text-[#586D65]">Jantina</Label>
              {editing ? (
                <Select
                  value={formData.gender}
                  onValueChange={(v) => setFormData((prev) => ({ ...prev, gender: v }))}
                >
                  <SelectTrigger className="mt-1 h-10 rounded-xl bg-[#F7F8F4] border-[#DEE3D8] text-sm">
                    <SelectValue placeholder="Pilih jantina" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Lelaki</SelectItem>
                    <SelectItem value="female">Perempuan</SelectItem>
                    <SelectItem value="other">Lain-lain</SelectItem>
                    <SelectItem value="prefer_not_to_say">Tidak mahu nyatakan</SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                <p className="text-sm font-medium text-[#10261F] mt-1.5">{GENDER_LABELS[user?.gender] || "Tidak ditetapkan"}</p>
              )}
            </div>

            <div>
              <Label className="text-xs font-semibold text-[#586D65]">Tarikh Lahir</Label>
              {editing ? (
                <Input
                  type="date"
                  value={formData.date_of_birth}
                  onChange={(e) => setFormData((prev) => ({ ...prev, date_of_birth: e.target.value }))}
                  className="mt-1 h-10 rounded-xl bg-[#F7F8F4] border-[#DEE3D8] text-sm"
                />
              ) : (
                <p className="text-sm font-medium text-[#10261F] mt-1.5">
                  {user?.date_of_birth ? new Date(user.date_of_birth).toLocaleDateString("ms-MY") : "Tidak ditetapkan"}
                </p>
              )}
            </div>

            <div>
              <Label className="text-xs font-semibold text-[#586D65]">Negara</Label>
              {editing ? (
                <Input
                  value={formData.country}
                  onChange={(e) => setFormData((prev) => ({ ...prev, country: e.target.value }))}
                  placeholder="Negara"
                  className="mt-1 h-10 rounded-xl bg-[#F7F8F4] border-[#DEE3D8] text-sm"
                />
              ) : (
                <p className="text-sm font-medium text-[#10261F] mt-1.5">{user?.country || "Tidak ditetapkan"}</p>
              )}
            </div>

            <div>
              <Label className="text-xs font-semibold text-[#586D65]">Negeri</Label>
              {editing ? (
                <Select
                  value={formData.state}
                  onValueChange={(v) => setFormData((prev) => ({ ...prev, state: v, district: "" }))}
                >
                  <SelectTrigger className="mt-1 h-10 rounded-xl bg-[#F7F8F4] border-[#DEE3D8] text-sm">
                    <SelectValue placeholder="Pilih negeri" />
                  </SelectTrigger>
                  <SelectContent>
                    {MALAYSIA_STATES.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <p className="text-sm font-medium text-[#10261F] mt-1.5">{user?.state || "Tidak ditetapkan"}</p>
              )}
            </div>

            <div>
              <Label className="text-xs font-semibold text-[#586D65]">Kawasan / Daerah</Label>
              {editing ? (
                <Select
                  value={formData.district}
                  onValueChange={(v) => setFormData((prev) => ({ ...prev, district: v }))}
                  disabled={!formData.state}
                >
                  <SelectTrigger className="mt-1 h-10 rounded-xl bg-[#F7F8F4] border-[#DEE3D8] text-sm">
                    <SelectValue placeholder={formData.state ? "Pilih kawasan" : "Pilih negeri dahulu"} />
                  </SelectTrigger>
                  <SelectContent>
                    {getDistrictsForState(formData.state).map((d) => (
                      <SelectItem key={d} value={d}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <p className="text-sm font-medium text-[#10261F] mt-1.5">{user?.district || "Tidak ditetapkan"}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}