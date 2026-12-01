import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import { runLibraryAudit } from '../../services/lessonAuditService';
import LessonHealthCard from './LessonHealthCard';
import CurriculumCoverageMatrix from './CurriculumCoverageMatrix';
import LessonRepairQueue from './LessonRepairQueue';
import { ShieldCheck, BookOpen, AlertTriangle, Zap } from 'lucide-react';

const LessonAuditDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [metrics, setMetrics] = useState(null);
  const [lessons, setLessons] = useState([]);

  const loadAuditData = useCallback(async () => {
    try {
      const [auditMetrics, dbLessons] = await Promise.all([
        runLibraryAudit().catch(() => null),
        base44.entities.Lesson.list().catch(() => []),
      ]);

      const normalizedLessons = (Array.isArray(dbLessons) ? dbLessons : []).map((l) => {
        const missing = [];
        if (!l.topic_id) missing.push("topic_id");
        if (!l.sp_code) missing.push("sp_code");
        const isArchived = l.status === "archived";
        const isHealthy = missing.length === 0 && !isArchived;
        return {
          id: l.id,
          title: l.title || l.topic_name || "Pelajaran Tanpa Tajuk",
          sp_code: l.sp_code || "TIADA_SP",
          status: isArchived ? "Archived" : isHealthy ? "Healthy" : "Repair Required",
          score: isHealthy ? 95 : Math.max(35, 95 - missing.length * 30),
          missing_elements: missing,
        };
      });

      setLessons(normalizedLessons);

      if (normalizedLessons.length > 0) {
        const healthyCount = normalizedLessons.filter((l) => l.status === "Healthy").length;
        const repairCount = normalizedLessons.filter((l) => l.status === "Repair Required").length;
        const avgScore = Math.round(
          normalizedLessons.reduce((sum, l) => sum + l.score, 0) / normalizedLessons.length
        );
        setMetrics({
          totalLessons: normalizedLessons.length,
          healthyCount,
          repairCount,
          overallHealthScore: avgScore,
        });
      } else if (auditMetrics) {
        setMetrics(auditMetrics);
      } else {
        setMetrics({
          totalLessons: 0,
          healthyCount: 0,
          repairCount: 0,
          overallHealthScore: 100,
        });
      }
    } catch (err) {
      console.error("LessonAuditDashboard load error:", err);
    }
  }, []);

  useEffect(() => {
    loadAuditData();
  }, [loadAuditData]);

  const handleRepair = (lesson) => {
    navigate(`/admin/content-studio?lessonId=${encodeURIComponent(lesson.id)}`);
  };

  const handleArchive = async (lesson) => {
    try {
      await base44.entities.Lesson.update(lesson.id, { status: "archived" });
      toast({
        title: "Pelajaran Diarkibkan",
        description: `"${lesson.title}" telah ditanda sebagai diarkibkan.`,
      });
      loadAuditData();
    } catch (err) {
      toast({
        title: "Gagal Mengarkibkan",
        description: err?.message || "Sila cuba lagi.",
        variant: "destructive",
      });
    }
  };

  if (!metrics) return null;

  return (
    <div className="min-h-screen bg-[#F7F8F4] text-[#10261F] p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-heading font-bold text-[#10261F] flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-[#133E30]" /> Lesson Library Audit
          </h1>
          <p className="text-[#586D65] mt-1">Pre-pilot validation of content completeness and DSKP alignment.</p>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white border border-[#DEE3D8] p-4 rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
            <BookOpen className="w-5 h-5 text-[#133E30] mb-2" />
            <div className="text-2xl font-heading font-bold text-[#10261F] tabular-metric">{metrics.totalLessons}</div>
            <div className="text-xs text-[#586D65] font-semibold mt-1">Total Lessons</div>
          </div>
          <div className="bg-[#EDF4F0] border border-[#D4E2DA] p-4 rounded-2xl">
            <ShieldCheck className="w-5 h-5 text-[#133E30] mb-2" />
            <div className="text-2xl font-heading font-bold text-[#133E30] tabular-metric">{metrics.healthyCount}</div>
            <div className="text-xs text-[#3C544B] font-semibold mt-1">Healthy</div>
          </div>
          <div className="bg-rose-50 border border-rose-200 p-4 rounded-2xl">
            <AlertTriangle className="w-5 h-5 text-rose-700 mb-2" />
            <div className="text-2xl font-heading font-bold text-rose-900 tabular-metric">{metrics.repairCount}</div>
            <div className="text-xs text-rose-800 font-semibold mt-1">Needs Repair</div>
          </div>
          <div className="bg-white border border-[#DEE3D8] p-4 rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
            <Zap className="w-5 h-5 text-amber-600 mb-2" />
            <div className="text-2xl font-heading font-bold text-[#10261F] tabular-metric">{metrics.overallHealthScore}</div>
            <div className="text-xs text-[#586D65] font-semibold mt-1">Avg Health Score</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
              <h3 className="text-lg font-heading font-bold text-[#10261F] mb-6 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#133E30]" /> Lesson Inventory
              </h3>
              {lessons.length === 0 ? (
                <p className="text-xs font-semibold text-[#586D65]">
                  Tiada rekod pelajaran dijumpai di pangkalan data lagi.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {lessons.map((lesson) => (
                    <LessonHealthCard
                      key={lesson.id}
                      lesson={lesson}
                      onRepair={() => handleRepair(lesson)}
                      onArchive={() => handleArchive(lesson)}
                    />
                  ))}
                </div>
              )}
            </div>

            <CurriculumCoverageMatrix />
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            <LessonRepairQueue />
          </div>
        </div>
      </div>
    </div>
  );
};

export default LessonAuditDashboard;
