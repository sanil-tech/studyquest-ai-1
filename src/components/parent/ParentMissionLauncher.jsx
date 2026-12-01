// src/components/parent/ParentMissionLauncher.jsx
// Parent action launcher to assign extra practice missions to linked child

import React, { useState } from "react";
import { Zap, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";

export default function ParentMissionLauncher({ studentId, weaknesses = [], onMissionCreated }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const targetWeakness = weaknesses[0] || {
    subject: "Matematik",
    skill: "Pecahan & Perpuluhan",
    misconception: "Memerlukan pengukuhan konsep asas.",
  };

  const handleAssignMission = async () => {
    if (!studentId) return;

    try {
      setLoading(true);
      const res = await base44.functions.invoke("createParentMissionRequest", {
        student_id: studentId,
        subject: targetWeakness.subject || "Matematik",
        learning_standard_id: targetWeakness.skill || "Pecahan & Perpuluhan",
        form_level: "Tahun 4",
      });

      if (res.data?.success) {
        toast({
          title: "Misi Berjaya Diberikan! 🚀",
          description: `Misi latihan adaptif (${targetWeakness.skill}) telah dihantar ke dashboard anak anda.`,
        });
        if (onMissionCreated) onMissionCreated();
      } else {
        toast({
          title: "Perhatian",
          description: res.data?.error || "Misi pembelajaran sedang aktif bagi topik ini.",
        });
      }
    } catch (err) {
      toast({
        title: "Ralat Sistem",
        description: "Gagal menugaskan misi latihan.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-5 bg-[#EDF4F0] border border-[#D4E2DA] rounded-2xl space-y-3 text-left shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <div className="flex items-center gap-3">
        <span className="text-2xl shrink-0">🐢</span>
        <div>
          <h3 className="font-heading text-sm font-bold text-[#10261F]">
            Tugaskan Misi Latihan Tambahan
          </h3>
          <p className="text-xs text-[#3C544B] font-medium">
            Suku mengesyorkan: "{targetWeakness.skill} memerlukan bimbingan tambahan"
          </p>
        </div>
      </div>

      <Button
        onClick={handleAssignMission}
        disabled={loading}
        className="w-full h-10 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <>
            <Zap className="w-4 h-4 text-amber-300 shrink-0" />
            <span className="truncate">Tugaskan Misi Latihan Adaptif ({targetWeakness.skill})</span>
          </>
        )}
      </Button>
    </div>
  );
}
