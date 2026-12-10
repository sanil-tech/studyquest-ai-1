import React from "react";
import { Award } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";

const EDUCATION_LEVELS = [
  "Tahun 1", "Tahun 2", "Tahun 3", "Tahun 4", "Tahun 5", "Tahun 6",
  "Tingkatan 1", "Tingkatan 2", "Tingkatan 3", "Tingkatan 4", "Tingkatan 5"
];


export default function RoleSpecificStep({
  user,
  schoolName, setSchoolName,
  educationLevel, setEducationLevel,
  gradeYear, setGradeYear,
  age,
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