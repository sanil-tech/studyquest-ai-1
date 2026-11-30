// src/pages/TeacherDashboard.jsx
// Phase 8: Teacher AI Classroom Intelligence Dashboard Page
// Dark RPG styled classroom intelligence center featuring Suku AI Teacher Assistant, class EWMA mastery scores, DSKP Tahap Penguasaan distribution, common misconceptions, and student support launcher.

import React, { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, Sparkles, RefreshCw } from "lucide-react";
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
  const [activeTab, setActiveTab] = useState("ANALYTICS"); // "ANALYTICS" | "OVERVIEW"

  const loadTeacherInsights = useCallback(async (classId) => {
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
  }, [activeClassId, toast]);

  useEffect(() => {
    loadTeacherInsights();
  }, [loadTeacherInsights]);

  const handleClassChange = (newClassId) => {
    setActiveClassId(newClassId);
    loadTeacherInsights(newClassId);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 min-h-[60vh] space-y-3">
        <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
        <p className="text-xs font-bold text-stone-400">Suku sedang menganalisis penguasaan murid kelas...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-950 font-sans text-stone-100 p-4 sm:p-6 space-y-6 text-left max-w-6xl mx-auto">
      {/* ═══ HEADER ═══ */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 bg-indigo-500/10 text-indigo-300 text-[10px] font-black uppercase tracking-wider rounded-full border border-indigo-500/30 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-indigo-400" /> Portal AI Bilik Darjah Guru
            </span>
          </div>
          <h1 className="text-2xl font-black text-white mt-1">Dashboard Intelijen Kelas</h1>
          <p className="text-xs text-stone-400 font-bold mt-0.5">
            Pantau penguasaan DSKP, miskonsepsi lazim, dan tugaskan pemulihan adaptif.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {availableClasses.length > 1 && (
            <select
              value={activeClassId}
              onChange={(e) => handleClassChange(e.target.value)}
              className="h-9 px-3 bg-stone-900 border border-stone-800 rounded-xl text-xs font-bold text-stone-200 focus:border-amber-500 outline-none"
            >
              {availableClasses.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.class_name} ({cls.subject} {cls.year_level})
                </option>
              ))}
            </select>
          )}

          {/* TAB SWITCHER */}
          <div className="flex bg-stone-900 border border-stone-800 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab("ANALYTICS")}
              className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all ${
                activeTab === "ANALYTICS" ? "bg-amber-500 text-stone-950 shadow-md" : "text-stone-400 hover:text-white"
              }`}
            >
              📊 Diagnostik & Analitis
            </button>
            <button
              onClick={() => setActiveTab("OVERVIEW")}
              className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all ${
                activeTab === "OVERVIEW" ? "bg-indigo-600 text-white shadow-md" : "text-stone-400 hover:text-white"
              }`}
            >
              👩‍🏫 Gambaran Keseluruhan
            </button>
          </div>

          <button
            onClick={() => loadTeacherInsights(activeClassId)}
            className="h-9 px-3 border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 font-bold text-xs rounded-xl flex items-center gap-1.5 shrink-0 transition-all"
            title="Muat semula data kelas"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* VIEW RENDERER */}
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
          {/* ═══ 1. SUKU AI TEACHER COACH ═══ */}
          <AITeacherCoach aiTeacherGuidance={classInsights?.ai_teacher_guidance} />

          {/* ═══ 2. CLASS MASTERY OVERVIEW ═══ */}
          <ClassMasteryOverview
            classSummary={classInsights?.class_summary}
            tpDistribution={classInsights?.tp_distribution}
          />

          {/* ═══ 3. TEACHER MISSION LAUNCHER ═══ */}
          <TeacherMissionLauncher
            classId={classInsights?.class_summary?.class_id}
            className={classInsights?.class_summary?.class_name}
            misconceptions={classInsights?.common_misconceptions}
            onMissionAssigned={() => loadTeacherInsights(activeClassId)}
          />

          {/* ═══ 4. STUDENT SUPPORT LIST ═══ */}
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
