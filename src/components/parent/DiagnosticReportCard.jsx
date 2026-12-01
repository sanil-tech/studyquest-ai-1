import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import {
  BookOpen, PencilLine, Calculator, Sparkles, Target,
  Heart, Loader2, ChevronRight, AlertCircle
} from "lucide-react";
import { Card } from "@/components/ui/card";

const MASTERY_LABELS = {
  needs_foundation: { label: "Asas", cls: "text-rose-700" },
  developing: { label: "Berkembang", cls: "text-amber-800" },
  good: { label: "Baik", cls: "text-[#133E30]" },
  strong: { label: "Cemerlang", cls: "text-[#133E30]" },
  not_assessed: { label: "Belum Dinilai", cls: "text-[#586D65]" },
};

const MODULE_META = [
  { key: "reading", label: "Membaca", icon: BookOpen, color: "text-[#133E30]", bg: "bg-[#EDF4F0] border-[#D4E2DA]" },
  { key: "writing", label: "Menulis", icon: PencilLine, color: "text-amber-800", bg: "bg-amber-50 border-amber-200" },
  { key: "numeracy", label: "Mengira", icon: Calculator, color: "text-[#10261F]", bg: "bg-[#F7F8F4] border-[#DEE3D8]" },
];

export default function DiagnosticReportCard({ childId, childName }) {
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDiagnostic = async () => {
      try {
        const sessions = await base44.entities.BasicDiagnosticSession.filter(
          { student_id: childId, status: "completed" },
          "-date",
          1
        );

        if (sessions && sessions.length > 0) {
          const latest = sessions[0];
          setSession(latest);

          if (latest.ai_analysis) {
            try {
              setAnalysis(JSON.parse(latest.ai_analysis));
            } catch (e) {
              setAnalysis(null);
            }
          }
        }
      } catch (err) {
        console.error("Failed to load diagnostic:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDiagnostic();
  }, [childId]);

  if (loading) {
    return (
      <Card className="p-4 bg-white border border-[#DEE3D8] rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)] flex items-center justify-center min-h-[100px]">
        <Loader2 className="w-5 h-5 text-[#133E30] animate-spin" />
      </Card>
    );
  }

  if (!session) {
    return (
      <Card className="p-4 bg-white border border-[#DEE3D8] rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F7F8F4] border border-[#DEE3D8] flex items-center justify-center shrink-0">
            <AlertCircle className="w-5 h-5 text-[#586D65]" />
          </div>
          <div>
            <p className="font-heading text-sm font-bold text-[#10261F]">Belum Ada Diagnostik</p>
            <p className="text-xs text-[#586D65] mt-0.5">
              {childName || "Anak anda"} belum mengambil ujian diagnostik 3M.
            </p>
          </div>
        </div>
      </Card>
    );
  }

  const masteryKey = (mastery) => MASTERY_LABELS[mastery] || MASTERY_LABELS.not_assessed;
  const strengths = analysis?.strengths || [];
  const weaknesses = analysis?.weaknesses || [];

  return (
    <Card className="p-5 bg-white border border-[#DEE3D8] rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)] space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#EDF4F0] flex items-center justify-center">
            <Target className="w-4 h-4 text-[#133E30]" />
          </div>
          <div>
            <h3 className="font-heading text-sm font-bold text-[#10261F]">Laporan Diagnostik 3M</h3>
            <p className="text-xs text-[#586D65] tabular-metric">
              {childName || "Anak"} · Skor: {session.total_score || 0}%
            </p>
          </div>
        </div>
      </div>

      {/* Module Levels */}
      <div className="grid grid-cols-3 gap-2">
        {MODULE_META.map((mod) => {
          const levelKey = `${mod.key}_level`;
          const masteryKeyField = `${mod.key}_mastery`;
          const level = session[levelKey] || 0;
          const mastery = masteryKey(session[masteryKeyField]);
          const Icon = mod.icon;

          return (
            <div key={mod.key} className={`${mod.bg} border p-3 rounded-xl text-center`}>
              <Icon className={`w-4 h-4 ${mod.color} mx-auto mb-1.5`} />
              <p className="text-xs font-medium text-[#586D65]">{mod.label}</p>
              <p className="font-heading text-base font-bold text-[#10261F] tabular-metric">Tahap {level}</p>
              <span className={`inline-block text-xs font-semibold mt-0.5 ${mastery.cls}`}>
                {mastery.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* AI Analysis — Strengths */}
      {strengths.length > 0 && (
        <div className="bg-[#EDF4F0] border border-[#D4E2DA] rounded-xl p-3 space-y-2">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#133E30]" />
            <h4 className="text-xs font-bold text-[#133E30]">Kekuatan</h4>
          </div>
          <div className="space-y-1.5">
            {strengths.slice(0, 3).map((s, i) => (
              <div key={i} className="text-xs text-[#3C544B]">
                <span className="font-semibold text-[#10261F]">{s.skill}:</span>{" "}
                <span>{s.description}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI Analysis — Areas to Develop */}
      {weaknesses.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 space-y-2">
          <div className="flex items-center gap-1.5">
            <Target className="w-4 h-4 text-amber-800" />
            <h4 className="text-xs font-bold text-amber-900">Fokus Latihan</h4>
          </div>
          <div className="space-y-1.5">
            {weaknesses.slice(0, 3).map((w, i) => (
              <div key={i} className="text-xs text-[#3C544B]">
                <span className="font-semibold text-[#10261F]">{w.skill}:</span>{" "}
                <span>{w.description}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Parent Insight */}
      {analysis?.parent_insight && (
        <div className="bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl p-3">
          <div className="flex items-center gap-1.5 mb-1">
            <Heart className="w-4 h-4 text-[#133E30]" />
            <h4 className="text-xs font-bold text-[#133E30]">Mesej untuk Ibu Bapa</h4>
          </div>
          <p className="text-xs text-[#3C544B] leading-relaxed">{analysis.parent_insight}</p>
        </div>
      )}

      {/* View Full Report */}
      <button
        type="button"
        onClick={() => navigate(`/diagnostic/result/${session.id}`)}
        className="w-full flex items-center justify-center gap-1 text-sm font-semibold text-[#133E30] hover:text-[#1A5240] py-1.5 whitespace-nowrap"
      >
        Lihat Laporan Penuh <ChevronRight className="w-4 h-4" />
      </button>
    </Card>
  );
}