import React, { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, RefreshCw, BarChart3, LayoutDashboard } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

import AITeacherCoach from "@/components/teacher/AITeacherCoach";
import ClassMasteryOverview from "@/components/teacher/ClassMasteryOverview";
import StudentSupportList from "@/components/teacher/StudentSupportList";
import TeacherMissionLauncher from "@/components/teacher/TeacherMissionLauncher";
import ClassAnalyticsDashboard from "@/components/ClassAnalyticsDashboard";

export default function TeacherDashboard() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [classInsights, setClassInsights] = useState(null);
  const [availableClasses, setAvailableClasses] = useState([]);
  const [activeClassId, setActiveClassId] = useState("");
  const [activeTab, setActiveTab] = useState("ANALYTICS");

  const loadTeacherInsights = useCallback(
    async (classId) => {
      try {
        setLoading(true);
        const targetId = classId !== undefined ? classId : activeClassId;
        const res = await base44.functions.invoke("getTeacherClassInsights", {
          ...(targetId ? { class_id: targetId } : {}),
        });

        if (res.data?.success) {
          setClassInsights(res.data);
          if (Array.isArray(res.data.available_classes)) {
            setAvailableClasses(res.data.available_classes);
          }
          if (!targetId && res.data.class_summary?.class_id) {
            setActiveClassId(res.data.class_summary.class_id);
          }
        } else {
          toast({
            title: "Perhatian",
            description: res.data?.error || "Gagal memuatkan maklumat kelas.",
            variant: "destructive",
          });
        }
      } catch (err) {
        console.error("TeacherInsights error:", err);
        toast({
          title: "Ralat Sambungan",
          description: "Tidak dapat memuatkan data kelas buat masa ini.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    },
    [activeClassId, toast]
  );

  useEffect(() => {
    loadTeacherInsights();
  }, [loadTeacherInsights]);

  const handleClassChange = (newClassId) => {
    setActiveClassId(newClassId);
    loadTeacherInsights(newClassId);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-28 min-h-[55vh] space-y-3">
        <Loader2 className="w-7 h-7 text-[#34D399] animate-spin" />
        <p className="text-xs font-medium text-[#8FA89F]">
          Menganalisis tahap penguasaan murid kelas...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-left">
      {/* Studio Workspace Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[#1F2E29]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#34D399]">
            Intelijen Bilik Darjah · DSKP &amp; PBD
          </p>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#F4F7F4] tracking-tight mt-1">
            Papan Analitis Kelas
          </h1>
          <p className="text-sm text-[#8FA89F] mt-1">
            Pantau penguasaan DSKP, kesan miskonsepsi lazim, dan tugaskan misi pemulihan adaptif.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {availableClasses.length > 1 && (
            <select
              value={activeClassId}
              onChange={(e) => handleClassChange(e.target.value)}
              aria-label="Pilih kelas"
              className="h-10 px-3.5 bg-[#121C19] border border-[#243630] rounded-xl text-xs font-semibold text-[#E8F0EC] focus:border-[#34D399] outline-none"
            >
              {availableClasses.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.class_name} ({cls.subject} {cls.year_level})
                </option>
              ))}
            </select>
          )}

          {/* Segmented View Switcher */}
          <div className="inline-flex bg-[#121C19] border border-[#243630] p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab("ANALYTICS")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === "ANALYTICS"
                  ? "bg-[#1B3D30] text-[#F4F7F4] border border-[#2E624F]"
                  : "text-[#8FA89F] hover:text-white"
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5 text-[#F59E0B]" />
              <span>Diagnostik &amp; Analitis</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("OVERVIEW")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === "OVERVIEW"
                  ? "bg-[#1B3D30] text-[#F4F7F4] border border-[#2E624F]"
                  : "text-[#8FA89F] hover:text-white"
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-[#34D399]" />
              <span>Gambaran Keseluruhan</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => loadTeacherInsights(activeClassId)}
            aria-label="Muat semula data kelas"
            className="h-10 px-3.5 border border-[#243630] bg-[#121C19] hover:bg-[#192823] text-[#C5D8D0] font-semibold text-xs rounded-xl inline-flex items-center gap-1.5 shrink-0 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Muat Semula</span>
          </button>
        </div>
      </div>

      {/* View Renderer */}
      {activeTab === "ANALYTICS" ? (
        <ClassAnalyticsDashboard
          classId={activeClassId}
          classInsights={classInsights}
          availableClasses={availableClasses}
          onClassChange={handleClassChange}
          onMissionDispatched={() => loadTeacherInsights(activeClassId)}
        />
      ) : (
        <div className="space-y-6">
          <AITeacherCoach aiTeacherGuidance={classInsights?.ai_teacher_guidance} />

          <ClassMasteryOverview
            classSummary={classInsights?.class_summary}
            tpDistribution={classInsights?.tp_distribution}
          />

          <TeacherMissionLauncher
            classId={classInsights?.class_summary?.class_id}
            className={classInsights?.class_summary?.class_name}
            misconceptions={classInsights?.common_misconceptions}
            onMissionAssigned={() => loadTeacherInsights(activeClassId)}
          />

          <StudentSupportList
            students={classInsights?.students_needing_support || []}
            onSelectStudent={async (student) => {
              try {
                const res = await base44.functions.invoke("createAdaptiveLearningMission", {
                  student_id: student.student_id,
                  subject: classInsights?.class_summary?.subject || "Matematik",
                  learning_standard_id: student.weakness || "PENGUKUHAN_ASAS",
                  form_level: classInsights?.class_summary?.year_level || "Tahun 4",
                });
                if (res.data?.success) {
                  toast({
                    title: `Bimbingan Ditugaskan: ${student.nickname}`,
                    description: `Misi pemulihan peribadi telah disediakan untuk ${student.nickname}.`,
                  });
                } else {
                  throw new Error(res.data?.error || "Gagal menugaskan misi.");
                }
              } catch (err) {
                toast({
                  title: "Gagal Menugaskan Bimbingan",
                  description: err?.message || "Sila cuba lagi.",
                  variant: "destructive",
                });
              }
            }}
          />
        </div>
      )}
    </div>
  );
}
