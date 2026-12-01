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
  { tp: "TP1", label: "Tahu", bg: "bg-rose-600", text: "text-rose-700" },
  { tp: "TP2", label: "Faham", bg: "bg-amber-600", text: "text-amber-700" },
  { tp: "TP3", label: "Menguasai", bg: "bg-amber-500", text: "text-amber-700" },
  { tp: "TP4", label: "Menguasai dengan Beradab", bg: "bg-emerald-600", text: "text-emerald-700" },
  { tp: "TP5", label: "Beradab Terpuji", bg: "bg-[#1A5240]", text: "text-[#133E30]" },
  { tp: "TP6", label: "Beradab Mithali", bg: "bg-[#133E30]", text: "text-[#133E30]" }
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
    <div className="space-y-6 text-[#10261F]">
      {/* HEADER BAR */}
      <div className="bg-white border border-[#DEE3D8] rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[#133E30] flex items-center justify-center text-white shrink-0">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-heading text-lg sm:text-xl font-bold text-[#10261F] flex items-center gap-2 flex-wrap">
              Papan Analitis &amp; Diagnostik Kelas
            </h2>
            <p className="text-xs text-[#586D65] mt-0.5">
              {summary.class_name || "Kelas Semasa"} · {summary.subject || "Matematik"} · {summary.year_level || "Tahun 4"} · Analisis DSKP (TP1–TP6) masa nyata
            </p>
          </div>
        </div>

        {availableClasses.length > 0 && onClassChange && (
          <div className="flex items-center gap-3">
            <select
              value={classId || summary.class_id || ""}
              onChange={(e) => onClassChange(e.target.value)}
              className="h-10 px-3 bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl text-xs font-semibold text-[#10261F] focus:border-[#133E30] outline-none"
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
        <Card className="bg-white border-[#DEE3D8] rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#EDF4F0] border border-[#D4E2DA] flex items-center justify-center text-[#133E30] shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-[#586D65] uppercase tracking-wider block">Jumlah Murid Aktif</span>
              <h3 className="text-xl font-extrabold text-[#10261F] tabular-metric">{totalStudents} Murid</h3>
              <span className="text-[11px] font-medium text-[#133E30]">
                {totalStudents > 0 ? "Berdaftar dalam kelas" : "Belum ada murid dipautkan"}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-[#DEE3D8] rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-[#586D65] uppercase tracking-wider block">Purata Penguasaan Kelas</span>
              <h3 className="text-xl font-extrabold text-[#10261F] tabular-metric">{scoreToTpLabel(avgScore, totalStudents)}</h3>
              <span className="text-[11px] font-medium text-emerald-700">Standard PBD KSSR</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-[#DEE3D8] rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-700 shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-[#586D65] uppercase tracking-wider block">Isu Miskonsepsi Dikesan</span>
              <h3 className="text-xl font-extrabold text-[#10261F] tabular-metric">{misconceptions.length} Isu</h3>
              <span className="text-[11px] font-medium text-rose-700">
                {supportStudents.length} murid perlukan bimbingan
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-[#DEE3D8] rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-[#B45309] shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-[#586D65] uppercase tracking-wider block">Kadar Penyelesaian Modul</span>
              <h3 className="text-xl font-extrabold text-[#10261F] tabular-metric">{completionRate}%</h3>
              <span className="text-[11px] font-medium text-[#B45309]">Berdasarkan rekod sebenar</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* SECTION 2: TP LEVEL DISTRIBUTION (TP1 – TP6) */}
      <Card className="bg-white border-[#DEE3D8] rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
        <CardHeader className="border-b border-[#DEE3D8] pb-3">
          <CardTitle className="text-sm font-bold text-[#10261F] flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#133E30]" /> Taburan Tahap Penguasaan DSKP (TP1 hingga TP6)
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
            {tpDistribution.map((item) => (
              <div key={item.tp} className="p-3 bg-[#F7F8F4] rounded-xl border border-[#DEE3D8] space-y-2 text-center">
                <div className="flex items-center justify-between">
                  <span className={`text-xs font-extrabold ${item.text}`}>{item.tp}</span>
                  <span className="text-[11px] font-semibold text-[#586D65] tabular-metric">{item.count} Rekod</span>
                </div>

                <div className="w-full bg-[#E5EBE3] h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${item.bg} transition-all duration-500`}
                    style={{ width: `${item.count > 0 ? Math.max(item.percentage, 8) : 0}%` }}
                  />
                </div>

                <span className="text-[11px] font-medium text-[#586D65] block truncate tabular-metric" title={item.label}>
                  {item.label} ({item.percentage}%)
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* SECTION 3: MISCONCEPTION HEATMAP & REAL REMEDIATION DISPATCH */}
      <Card className="bg-white border-[#DEE3D8] rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
        <CardHeader className="border-b border-[#DEE3D8] pb-3">
          <CardTitle className="text-sm font-bold text-[#10261F] flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-700" /> Peta Miskonsepsi &amp; Tindakan Pemulihan Adaptif
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5 space-y-4">
          {misconceptions.length === 0 ? (
            <div className="p-6 rounded-2xl bg-[#F7F8F4] border border-[#DEE3D8] text-center space-y-2">
              <p className="text-sm font-bold text-[#10261F]">
                {totalStudents === 0
                  ? "Belum ada murid yang dipautkan ke kelas ini."
                  : "Tiada miskonsepsi kritikal dikesan buat masa ini!"}
              </p>
              <p className="text-xs text-[#586D65]">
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
                    className="p-5 bg-[#F7F8F4] border border-[#DEE3D8] rounded-2xl space-y-4 text-left"
                  >
                    <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-3 gap-2">
                      <span className="text-xs font-bold uppercase text-rose-700 tracking-wider flex items-center gap-1.5">
                        <Flame className="w-3.5 h-3.5 text-rose-600" /> {item.concept}
                      </span>
                      <span className="text-xs font-semibold text-[#586D65] tabular-metric shrink-0">
                        {affectedCount} Murid {pct > 0 ? `(${pct}%)` : ""}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <p className="text-xs text-[#3C544B] leading-relaxed font-medium">
                        Diagnosis: &ldquo;{item.misconception}&rdquo;
                      </p>
                    </div>

                    <Button
                      onClick={() => handleDispatchRemediation(item, itemKey)}
                      disabled={dispatchingKey === itemKey || isDispatched}
                      className={`w-full h-11 rounded-xl font-semibold text-xs transition-colors flex items-center justify-center gap-2 ${
                        isDispatched
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-50"
                          : "bg-[#133E30] hover:bg-[#1A5240] text-white"
                      }`}
                    >
                      {dispatchingKey === itemKey ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Menugaskan Misi Adaptif...</span>
                        </>
                      ) : isDispatched ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                          <span>Misi Pemulihan Dihantar</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>Hantar Misi Pemulihan ({affectedCount} Murid)</span>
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
