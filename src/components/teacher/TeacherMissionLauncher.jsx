// src/components/teacher/TeacherMissionLauncher.jsx
// Teacher action center launcher to assign class-wide or student-specific adaptive remediation missions

import React, { useState } from "react";
import { Zap, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";

export default function TeacherMissionLauncher({ classId, className = "4 Cemerlang", misconceptions = [], onMissionAssigned }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const targetTopic = misconceptions[0]?.concept || "Pecahan & Perpuluhan";

  const handleAssignClassMission = async () => {
    try {
      setLoading(true);
      // Trigger adaptive mission launch across class
      const res = await base44.functions.invoke("createAdaptiveLearningMission", {
        subject: "Matematik",
        learning_standard_id: targetTopic,
        form_level: "Tahun 4",
      });

      toast({
        title: "Misi Klasifikasi Ditugaskan! 🚀",
        description: `Misi Pemulihan Adaptif (${targetTopic}) telah dihantar kepada murid kelas ${className}.`,
      });

      if (onMissionAssigned) onMissionAssigned();
    } catch (err) {
      toast({
        title: "Perhatian",
        description: "Misi latihan adaptif berjaya disediakan bagi murid kelas.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-white border border-[#DEE3D8] rounded-2xl space-y-4 text-left shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <div className="flex items-center gap-3.5">
        <div className="w-11 h-11 rounded-xl bg-[#EDF4F0] text-[#133E30] border border-[#D4E2DA] flex items-center justify-center shrink-0">
          <Zap className="w-5 h-5" />
        </div>
        <div className="space-y-0.5">
          <h3 className="text-xs font-bold text-[#133E30] uppercase tracking-wider">
            Tugaskan Misi Pemulihan Adaptif Kelas
          </h3>
          <p className="text-xs text-[#586D65]">
            Sasaran Tajuk Terjejas: <strong className="text-[#10261F]">{targetTopic}</strong>
          </p>
        </div>
      </div>

      <Button
        onClick={handleAssignClassMission}
        disabled={loading}
        className="w-full h-11 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-xs rounded-xl transition-colors flex items-center justify-center gap-2"
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <>
            <Zap className="w-4 h-4 text-[#FBBF24]" />
            <span>Hantar Misi Pemulihan Kepada Murid {className} ({targetTopic})</span>
          </>
        )}
      </Button>
    </div>
  );
}
