// src/components/parent/ParentGoalCard.jsx
// Displays active learning goals set by parent, progress bars, and goal creation launcher

import React, { useState } from "react";
import { Target, Plus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";

export default function ParentGoalCard({ studentId, goals = [], onRefresh }) {
  const { toast } = useToast();
  const [showAddForm, setShowAddForm] = useState(false);
  const [goalType, setGoalType] = useState("quiz");
  const [targetValue, setTargetValue] = useState(3);
  const [submitting, setSubmitting] = useState(false);

  const handleCreateGoal = async (e) => {
    e.preventDefault();
    if (!studentId) return;

    try {
      setSubmitting(true);
      const res = await base44.functions.invoke("createParentLearningGoal", {
        student_id: studentId,
        goal_type: goalType,
        target_value: Number(targetValue),
      });

      if (res.data?.success) {
        toast({
          title: "Sasaran Dicipta! 🎯",
          description: "Sasaran pembelajaran berjaya ditetapkan untuk anak anda.",
        });
        setShowAddForm(false);
        if (onRefresh) onRefresh();
      } else {
        toast({
          title: "Gagal",
          description: res.data?.error || "Gagal mencipta sasaran.",
          variant: "destructive",
        });
      }
    } catch (err) {
      toast({
        title: "Ralat Sistem",
        description: "Ralat rangkaian semasa mencipta sasaran.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 bg-white border border-[#DEE3D8] rounded-2xl space-y-4 text-left shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-heading text-sm font-bold text-[#10261F] flex items-center gap-2">
          <Target className="w-4 h-4 text-[#133E30]" /> Sasaran Pembelajaran Mingguan
        </h3>
        <Button
          onClick={() => setShowAddForm(!showAddForm)}
          size="sm"
          className="bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-xs h-8 px-3 rounded-xl transition-colors flex items-center gap-1 whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" /> Tambah Sasaran
        </Button>
      </div>

      {showAddForm && (
        <form onSubmit={handleCreateGoal} className="p-4 bg-[#F7F8F4] border border-[#D4E2DA] rounded-xl space-y-3">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#3C544B]">Jenis Sasaran</label>
            <select
              value={goalType}
              onChange={(e) => setGoalType(e.target.value)}
              className="w-full bg-white border border-[#DEE3D8] text-[#10261F] text-xs rounded-xl p-2.5 font-semibold focus:outline-none focus:border-[#133E30]"
            >
              <option value="quiz">Selesaikan Ujian / Misi</option>
              <option value="study_time">Masa Pembelajaran (Minit)</option>
              <option value="adaptive_mission">Misi Adaptif Suku</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#3C544B]">Nilai Sasaran</label>
            <input
              type="number"
              min="1"
              max="100"
              value={targetValue}
              onChange={(e) => setTargetValue(e.target.value)}
              className="w-full bg-white border border-[#DEE3D8] text-[#10261F] text-xs rounded-xl p-2.5 font-semibold tabular-metric focus:outline-none focus:border-[#133E30]"
              required
            />
          </div>

          <div className="flex gap-2 pt-1">
            <Button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-xs h-9 rounded-xl whitespace-nowrap"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : "Simpan Sasaran"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowAddForm(false)}
              className="h-9 px-3 border-[#DEE3D8] text-[#3C544B] hover:bg-[#EFF4F0] text-xs font-semibold rounded-xl whitespace-nowrap"
            >
              Batal
            </Button>
          </div>
        </form>
      )}

      {goals.length > 0 ? (
        <div className="space-y-3">
          {goals.map((g, idx) => {
            const current = g.current_value || 0;
            const target = g.target_value || 1;
            const pct = Math.min(100, Math.round((current / target) * 100));

            return (
              <div key={g.id || idx} className="p-3.5 bg-[#F7F8F4] rounded-xl border border-[#DEE3D8] space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                  <span className="text-[#10261F] capitalize">
                    {g.goal_type === "quiz" ? "Selesaikan Ujian Minda" : g.goal_type === "study_time" ? "Masa Pembelajaran" : "Misi Adaptif Suku"}
                  </span>
                  <span className="text-[#133E30] tabular-metric whitespace-nowrap">
                    {current} / {target} {g.goal_type === "study_time" ? "Minit" : "Misi"} ({pct}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-[#EAEFE7] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#133E30] rounded-full transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-4 text-center bg-[#F7F8F4] rounded-xl border border-[#DEE3D8] text-xs font-medium text-[#586D65]">
          Belum ada sasaran mingguan ditetapkan. Tekan "Tambah Sasaran" untuk bermula.
        </div>
      )}
    </div>
  );
}
