import React, { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { GraduationCap, Users, CheckCircle2, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function RoleSetup() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedRole, setSelectedRole] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    base44.auth.me()
      .then(u => setUser(u))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const handleConfirm = async () => {
    setError("");
    setSaving(true);
    try {
      const u = await base44.auth.me();
      await base44.auth.updateMe({ app_role: selectedRole, role: selectedRole });

      if (selectedRole === "student") {
        const wallets = await base44.entities.Wallet.filter({ student_id: u.id });
        if (wallets.length === 0) {
          await base44.entities.Wallet.create({ student_id: u.id, balance: 0 });
        }
        const progress = await base44.entities.Progress.filter({ student_id: u.id });
        if (progress.length === 0) {
          await base44.entities.Progress.create({ student_id: u.id, total_xp: 0, level: 1, streak_days: 0, total_study_time: 0 });
        }
      } else if (selectedRole === "parent") {
        await base44.auth.updateMe({ linked_student_ids: [] });
      }
      window.location.href = "/complete-profile";
    } catch (err) {
      setError(err.message || "Failed to save role");
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F8F4] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#133E30]" />
      </div>
    );
  }

  // Already has a valid role — redirect away
  if (user?.app_role && ["student", "parent"].includes(user.app_role)) {
    return <Navigate to={user.app_role === "parent" ? "/parent" : "/dashboard"} replace />;
  }

  // Teacher role is no longer supported — reset to role selection
  if (user?.app_role === "teacher") {
    // Allow them to pick a new role
  }

  return (
    <div className="min-h-screen bg-[#F7F8F4] text-[#10261F] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white border border-[#DEE3D8] rounded-2xl p-6 sm:p-8 shadow-[0_1px_2px_rgba(16,38,31,0.04)]"
      >
        <div className="text-center space-y-6">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">{error}</div>
          )}
          <div>
            <h1 className="text-2xl font-heading font-bold text-[#10261F]">Selamat Datang ke StudyQuest</h1>
            <p className="text-sm text-[#586D65] mt-1.5">Pilih peranan anda untuk bermula.</p>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => setSelectedRole("parent")}
              disabled={saving}
              className={`w-full p-4 rounded-2xl border transition-all flex items-start gap-4 text-left ${
                selectedRole === "parent"
                  ? "border-[#133E30] bg-[#EDF4F0] ring-1 ring-[#133E30]"
                  : "border-[#DEE3D8] bg-white hover:border-[#133E30]/40 hover:bg-[#F7F8F4]"
              }`}
            >
              <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
                <Users className="w-5 h-5 text-amber-700" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="font-heading font-semibold text-[#10261F] block">Ibu Bapa / Penjaga</span>
                <span className="text-xs text-[#586D65] mt-0.5 block">Urus akaun pembelajaran anak-anak berumur bawah 13 tahun</span>
              </div>
              {selectedRole === "parent" && <CheckCircle2 className="w-5 h-5 text-[#133E30] shrink-0 mt-0.5" />}
            </button>

            <button
              onClick={() => setSelectedRole("student")}
              disabled={saving}
              className={`w-full p-4 rounded-2xl border transition-all flex items-start gap-4 text-left ${
                selectedRole === "student"
                  ? "border-[#133E30] bg-[#EDF4F0] ring-1 ring-[#133E30]"
                  : "border-[#DEE3D8] bg-white hover:border-[#133E30]/40 hover:bg-[#F7F8F4]"
              }`}
            >
              <div className="w-11 h-11 rounded-xl bg-[#EDF4F0] border border-[#D4E2DA] flex items-center justify-center shrink-0">
                <GraduationCap className="w-5 h-5 text-[#133E30]" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="font-heading font-semibold text-[#10261F] block">Pelajar</span>
                <span className="text-xs text-[#586D65] mt-0.5 block">Untuk pelajar berumur 13 tahun ke atas yang mengurus pembelajaran sendiri</span>
              </div>
              {selectedRole === "student" && <CheckCircle2 className="w-5 h-5 text-[#133E30] shrink-0 mt-0.5" />}
            </button>
          </div>

          <button
            onClick={handleConfirm}
            disabled={!selectedRole || saving}
            className="w-full h-11 rounded-xl bg-[#133E30] hover:bg-[#1A5240] text-white text-sm font-semibold disabled:opacity-50 transition-colors flex items-center justify-center whitespace-nowrap"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Menyimpan...
              </>
            ) : (
              "Teruskan"
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
}