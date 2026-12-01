import React from "react";
import { Target, CheckCircle } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { motion } from "framer-motion";

const favoriteSubjects = [
  "Matematik", "Sains", "Bahasa Inggeris", "Bahasa Melayu", "Sejarah",
  "Geografi", "Seni Visual", "Muzik", "Pendidikan Jasmani", "Sains Komputer"
];

export default function PreferencesStep({
  user,
  preferredLanguage, setPreferredLanguage,
  dailyGoalMinutes, setDailyGoalMinutes,
  favoriteSubjectsList, toggleFavoriteSubject,
  difficultyPreference, setDifficultyPreference,
  emailNotifications, setEmailNotifications,
  progressReports, setProgressReports,
  weeklySummary, setWeeklySummary,
  learningAlerts, setLearningAlerts
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -16 }}
      className="space-y-5"
    >
      {/* Student Learning Preferences */}
      {user?.app_role === "student" && (
        <>
          <div className="space-y-1.5">
            <Label htmlFor="language" className="text-xs font-semibold text-[#3C544B]">Bahasa Pilihan</Label>
            <Select value={preferredLanguage} onValueChange={setPreferredLanguage}>
              <SelectTrigger className="h-10 rounded-xl bg-[#F7F8F4] border-[#DEE3D8] text-sm">
                <SelectValue placeholder="Pilih bahasa" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ms">Bahasa Melayu</SelectItem>
                <SelectItem value="en">Bahasa Inggeris</SelectItem>
                <SelectItem value="zh">Bahasa Cina</SelectItem>
                <SelectItem value="ta">Bahasa Tamil</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-semibold text-[#3C544B]">Matlamat Belajar Harian</Label>
            <div className="grid grid-cols-4 gap-2">
              {[10, 20, 30, 60].map((minutes) => {
                const active = dailyGoalMinutes === minutes;
                return (
                  <button
                    key={minutes}
                    type="button"
                    onClick={() => setDailyGoalMinutes(minutes)}
                    className={`flex flex-col items-center py-3 rounded-xl border transition-colors ${
                      active
                        ? "bg-[#133E30] border-[#133E30] text-white"
                        : "bg-[#F7F8F4] border-[#DEE3D8] text-[#10261F] hover:border-[#133E30]/50"
                    }`}
                  >
                    <Target className="w-4 h-4 mb-1" />
                    <span className="text-xs font-bold tabular-metric">{minutes} min</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-semibold text-[#3C544B]">Subjek Kegemaran (pilih semua yang berkenaan)</Label>
            <div className="grid grid-cols-2 gap-2">
              {favoriteSubjects.map((subject) => {
                const selected = favoriteSubjectsList.includes(subject);
                return (
                  <button
                    key={subject}
                    type="button"
                    onClick={() => toggleFavoriteSubject(subject)}
                    className={`flex items-center gap-2 text-left text-xs font-semibold px-3 py-2.5 rounded-xl border transition-colors ${
                      selected
                        ? "bg-[#EDF4F0] border-[#133E30] text-[#133E30]"
                        : "bg-[#F7F8F4] border-[#DEE3D8] text-[#3C544B] hover:border-[#8BB5A2]"
                    }`}
                  >
                    {selected && <CheckCircle className="w-3.5 h-3.5 shrink-0 text-[#133E30]" />}
                    <span className="truncate">{subject}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-[#3C544B]">Keutamaan Tahap Kesukaran</Label>
            <Select value={difficultyPreference} onValueChange={setDifficultyPreference}>
              <SelectTrigger className="h-10 rounded-xl bg-[#F7F8F4] border-[#DEE3D8] text-sm">
                <SelectValue placeholder="Pilih tahap kesukaran" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="easy">Mudah — Bina keyakinan dahulu</SelectItem>
                <SelectItem value="medium">Sederhana — Cabaran seimbang</SelectItem>
                <SelectItem value="hard">Sukar — Pelajar lanjutan</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </>
      )}

      {/* Parent/Teacher Notifications */}
      {(user?.app_role === "parent" || user?.app_role === "teacher") && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-[#F7F8F4] border border-[#DEE3D8]">
            <div className="flex-1">
              <Label htmlFor="email-notif" className="cursor-pointer font-semibold text-sm text-[#10261F]">
                Pemberitahuan E-mel
              </Label>
              <p className="text-xs text-[#586D65] mt-0.5">Terima kemas kini penting akaun melalui e-mel</p>
            </div>
            <Switch id="email-notif" checked={emailNotifications} onCheckedChange={setEmailNotifications} />
          </div>

          {user?.app_role === "parent" && (
            <>
              <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-[#F7F8F4] border border-[#DEE3D8]">
                <div className="flex-1">
                  <Label htmlFor="progress-reports" className="cursor-pointer font-semibold text-sm text-[#10261F]">
                    Laporan Kemajuan Anak
                  </Label>
                  <p className="text-xs text-[#586D65] mt-0.5">Ringkasan pencapaian DSKP dan kuiz setiap minggu</p>
                </div>
                <Switch id="progress-reports" checked={progressReports} onCheckedChange={setProgressReports} />
              </div>

              <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-[#F7F8F4] border border-[#DEE3D8]">
                <div className="flex-1">
                  <Label htmlFor="weekly-summary" className="cursor-pointer font-semibold text-sm text-[#10261F]">
                    Ringkasan Mingguan
                  </Label>
                  <p className="text-xs text-[#586D65] mt-0.5">Sorotan pencapaian dan topik yang perlu dibantu</p>
                </div>
                <Switch id="weekly-summary" checked={weeklySummary} onCheckedChange={setWeeklySummary} />
              </div>

              <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-[#F7F8F4] border border-[#DEE3D8]">
                <div className="flex-1">
                  <Label htmlFor="learning-alerts" className="cursor-pointer font-semibold text-sm text-[#10261F]">
                    Peringatan Belajar
                  </Label>
                  <p className="text-xs text-[#586D65] mt-0.5">Notifikasi apabila anak mencapai streak atau ganjaran</p>
                </div>
                <Switch id="learning-alerts" checked={learningAlerts} onCheckedChange={setLearningAlerts} />
              </div>
            </>
          )}

          {user?.app_role === "teacher" && (
            <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-[#F7F8F4] border border-[#DEE3D8]">
              <div className="flex-1">
                <Label htmlFor="learning-alerts" className="cursor-pointer font-semibold text-sm text-[#10261F]">
                  Amaran Pembelajaran
                </Label>
                <p className="text-xs text-[#586D65] mt-0.5">Peringatan untuk aktiviti kelas</p>
              </div>
              <Switch id="learning-alerts" checked={learningAlerts} onCheckedChange={setLearningAlerts} />
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}