// src/components/ClassAnalyticsDashboard.jsx
// Teacher Class Analytics & Diagnostic Dashboard (Live Data Connected)
// Displays real DSKP TP1-TP6 mastery metrics, detected misconceptions, and real adaptive remediation dispatch.

import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import {
  Users,
  Award,
  AlertCircle,
  CheckCircle2,
  Send,
  BarChart3,
  ShieldAlert,
  RefreshCw,
  Flame
} from "lucide-react";

const TP_META = [
  { tp: "TP1", label: "Tahu", bg: "bg-rose-500", text: "text-rose-400" },
  { tp: "TP2", label: "Faham", bg: "bg-amber-500", text: "text-amber-400" },
  { tp: "TP3", label: "Menguasai", bg: "bg-cyan-500", text: "text-cyan-400" },
  { tp: "TP4", label: "Menguasai dengan Beradab", bg: "bg-emerald-500", text: "text-emerald-400" },
  { tp: "TP5", label: "Beradab Terpuji", bg: "bg-purple-500", text: "text-purple-400" },
  { tp: "TP6", label: "Beradab Mithali", bg: "bg-yellow-400", text: "text-yellow-300" }
];

function scoreToTpLabel(score, totalStudents) {
  if (!totalStudents) return "Tiada Data";
  if (score >= 90) return `TP6 (${score}%)`;
  if (score >= 80) return `TP5 (${score}%)`;
  if (score >= 70) return `TP4 (${score}%)`;
  if (score >= 55) return `TP3 (${score}%)`;
  if (score >= 40) return `TP2 (${score}%)`;
  return `TP1 (${score}%)`;
}

export default function ClassAnalyticsDashboard({
  classId = "",
  classInsights = null,
  availableClasses = [],
  onClassChange,
  onMissionDispatched,
}) {
  const { toast } = useToast();
  const [dispatchingKey, setDispatchingKey] = useState(null);
  const [dispatchedKeys, setDispatchedKeys] = useState([]);

  const summary = classInsights?.class_summary || {};
  const totalStudents = summary.total_students ?? 0;
  const avgScore = summary.class_mastery_average ?? 0;
  const completionRate = summary.completion_rate ?? 0;
  const rawTp = classInsights?.tp_distribution || {};
  const misconceptions = Array.isArray(classInsights?.common_misconceptions)
    ? classInsights.common_misconceptions
    : [];
  const supportStudents = Array.isArray(classInsights?.students_needing_support)
    ? classInsights.students_needing_support
    : [];

  const tpDistribution = useMemo(() => {
    const totalTpCount = TP_META.reduce((acc, m) => acc + (Number(rawTp[m.tp]) || 0), 0);
    return TP_META.map((meta) => {
      const count = Number(rawTp[meta.tp]) || 0;
      const percentage = totalTpCount > 0 ? Math.round((count / totalTpCount) * 100) : 0;
      return { ...meta, count, percentage };
    });
  }, [rawTp]);

  const handleDispatchRemediation = async (item, itemKey) => {
    const targetStudentIds =
      Array.isArray(item.affected_student_ids) && item.affected_student_ids.length > 0
        ? item.affected_student_ids
        : supportStudents.map((s) => s.student_id).filter(Boolean);

    if (targetStudentIds.length === 0) {
      toast({
        title: "Tiada Murid Terjejas",
        description: "Tiada rekod murid yang memerlukan pemulihan bagi topik ini.",
        variant: "destructive",
      });
      return;
    }

    setDispatchingKey(itemKey);
    try {
      const results = await Promise.allSettled(
        targetStudentIds.map((studentId) =>
          base44.functions.invoke("createAdaptiveLearningMission", {
            student_id: studentId,
            subject: summary.subject || "Matematik",
            learning_standard_id: item.concept || "PEMULIHAN_DSKP",
            form_level: summary.year_level || "Tahun 4",
          })
        )
      );

      const successCount = results.filter(
        (r) => r.status === "fulfilled" && r.value?.data?.success
      ).length;

      if (successCount === 0) {
        throw new Error("Gagal mencipta misi pemulihan di pelayan.");
      }

      setDispatchedKeys((prev) => Array.from(new Set([...prev, itemKey])));
      toast({
        title: "⚡ Modul Pemulihan Berjaya Dihantar!",
        description: `Misi adaptif bagi ${item.concept} telah ditugaskan kepada ${successCount} murid.`,
      });
      onMissionDispatched?.();
    } catch (err) {
      toast({
        title: "Gagal Menghantar Pemulihan",
        description: err?.message || "Sila cuba sebentar lagi.",
        variant: "destructive",
      });
    } finally {
      setDispatchingKey(null);
    }
  };

  return (
    <div className="space-y-8 bg-stone-950 text-stone-100 font-sans">
      {/* HEADER BAR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-800 pb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-indigo-600 flex items-center justify-center text-2xl shadow-lg">
            📊
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2 flex-wrap">
              Papan Analitis & Diagnostik Kelas
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                {summary.class_name || "Kelas Semasa"}
              </span>
            </h2>
            <p className="text-xs text-stone-400">
              {summary.subject || "Matematik"} • {summary.year_level || "Tahun 4"} — Analisis Tahap Penguasaan DSKP (TP1–TP6) masa nyata
            </p>
          </div>
        </div>

        {availableClasses.length > 0 && onClassChange && (
          <div className="flex items-center gap-3">
            <select
              value={classId || summary.class_id || ""}
              onChange={(e) => onClassChange(e.target.value)}
              className="h-10 px-3 bg-stone-900 border border-stone-800 rounded-xl text-xs font-bold text-stone-200 focus:border-amber-500 outline-none"
            >
              {availableClasses.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.class_name} ({cls.subject} {cls.year_level})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* SECTION 1: KEY METRIC SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-stone-900/90 border-stone-800 shadow-xl">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-300 shrink-0">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">Jumlah Murid Aktif</span>
              <h3 className="text-xl font-black text-white">{totalStudents} Murid</h3>
              <span className="text-[10px] font-semibold text-cyan-400">
                {totalStudents > 0 ? "Berdaftar dalam kelas" : "Belum ada murid dipautkan"}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-stone-900/90 border-stone-800 shadow-xl">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-300 shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">Purata Penguasaan Kelas</span>
              <h3 className="text-xl font-black text-white">{scoreToTpLabel(avgScore, totalStudents)}</h3>
              <span className="text-[10px] font-semibold text-emerald-400">Standard PBD KSSR</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-stone-900/90 border-stone-800 shadow-xl">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-300 shrink-0">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">Isu Miskonsepsi Dikesan</span>
              <h3 className="text-xl font-black text-white">{misconceptions.length} Isu</h3>
              <span className="text-[10px] font-semibold text-rose-400">
                {supportStudents.length} murid perlukan bimbingan
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-stone-900/90 border-stone-800 shadow-xl">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">Kadar Penyelesaian Modul</span>
              <h3 className="text-xl font-black text-white">{completionRate}%</h3>
              <span className="text-[10px] font-semibold text-amber-400">Berdasarkan rekod sebenar</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* SECTION 2: TP LEVEL DISTRIBUTION (TP1 – TP6) */}
      <Card className="bg-stone-900/90 border-stone-800 shadow-xl">
        <CardHeader className="border-b border-stone-800/60 pb-3">
          <CardTitle className="text-sm font-black text-amber-400 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-amber-400" /> Taburan Tahap Penguasaan DSKP (TP1 hingga TP6)
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
            {tpDistribution.map((item) => (
              <div key={item.tp} className="p-3 bg-stone-950 rounded-2xl border border-stone-800 space-y-2 text-center">
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-black ${item.text}`}>{item.tp}</span>
                  <span className="text-[10px] font-bold text-stone-400">{item.count} Rekod</span>
                </div>

                <div className="w-full bg-stone-900 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${item.bg} transition-all duration-500`}
                    style={{ width: `${item.count > 0 ? Math.max(item.percentage, 8) : 0}%` }}
                  />
                </div>

                <span className="text-[9px] font-bold text-stone-400 block truncate" title={item.label}>
                  {item.label} ({item.percentage}%)
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* SECTION 3: MISCONCEPTION HEATMAP & REAL REMEDIATION DISPATCH */}
      <Card className="bg-stone-900/90 border-stone-800 shadow-xl">
        <CardHeader className="border-b border-stone-800/60 pb-3">
          <CardTitle className="text-sm font-black text-rose-400 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-400" /> Peta Miskonsepsi & Tindakan Pemulihan Adaptif
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5 space-y-4">
          {misconceptions.length === 0 ? (
            <div className="p-6 rounded-2xl bg-stone-950 border border-stone-800 text-center space-y-2">
              <p className="text-sm font-bold text-stone-300">
                {totalStudents === 0
                  ? "Belum ada murid yang dipautkan ke kelas ini."
                  : "Tiada miskonsepsi kritikal dikesan buat masa ini!"}
              </p>
              <p className="text-xs text-stone-500">
                {totalStudents === 0
                  ? "Apabila murid menyelesaikan pelajaran dan penilaian, miskonsepsi lazim akan dipaparkan secara automatik di sini."
                  : "Murid berada pada landasan penguasaan yang baik. Anda masih boleh menugaskan misi cabaran di tab Gambaran Keseluruhan."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {misconceptions.map((item, idx) => {
                const itemKey = `${item.concept}_${idx}`;
                const isDispatched = dispatchedKeys.includes(itemKey);
                const affectedCount = item.affected_students_count || 1;
                const pct = totalStudents > 0 ? Math.min(100, Math.round((affectedCount / totalStudents) * 100)) : 0;

                return (
                  <div
                    key={itemKey}
                    className="p-5 bg-gradient-to-br from-rose-950/40 via-stone-950 to-stone-900 border-2 border-rose-500/30 rounded-3xl space-y-4 shadow-lg text-left"
                  >
                    <div className="flex items-center justify-between border-b border-rose-500/20 pb-3">
                      <span className="text-[10px] font-black uppercase text-rose-400 tracking-wider flex items-center gap-1">
                        <Flame className="w-3.5 h-3.5 text-rose-400" /> {item.concept}
                      </span>
                      <span className="px-2.5 py-0.5 text-[10px] font-black uppercase rounded-full bg-rose-950 text-rose-300 border border-rose-500/40">
                        {affectedCount} Murid {pct > 0 ? `(${pct}%)` : ""}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <p className="text-xs text-rose-200/90 leading-relaxed font-semibold">
                        💡 Diagnosis: "{item.misconception}"
                      </p>
                    </div>

                    <Button
                      onClick={() => handleDispatchRemediation(item, itemKey)}
                      disabled={dispatchingKey === itemKey || isDispatched}
                      className={`w-full h-12 rounded-2xl font-black text-xs transition-all flex items-center justify-center gap-2 ${
                        isDispatched
                          ? "bg-emerald-950 text-emerald-400 border border-emerald-500/40"
                          : "bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-400 hover:to-amber-400 text-stone-950 border-b-4 border-rose-700 active:scale-[0.99]"
                      }`}
                    >
                      {dispatchingKey === itemKey ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin text-stone-950" />
                          <span>Menugaskan Misi Adaptif...</span>
                        </>
                      ) : isDispatched ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          <span>Misi Pemulihan Dihantar ✓</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4 text-stone-950" />
                          <span>⚡ Hantar Misi Pemulihan ({affectedCount} Murid)</span>
                        </>
                      )}
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
