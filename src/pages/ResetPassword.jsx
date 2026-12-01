import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, Loader2, AlertCircle } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const resetToken = searchParams.get("token");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (newPassword.length < 6) {
      setError("Kata laluan baharu mestilah sekurang-kurangnya 6 aksara.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Kata laluan pengesahan tidak sepadan.");
      return;
    }
    setLoading(true);
    try {
      await base44.auth.resetPassword({ resetToken, newPassword });
      window.location.href = "/login";
    } catch (err) {
      setError(err.message || "Gagal menetapkan semula kata laluan.");
    } finally {
      setLoading(false);
    }
  };

  if (!resetToken) {
    return (
      <AuthLayout
        title="Pautan tidak sah"
        subtitle="Pautan tetapan semula kata laluan ini tiada atau sudah tamat tempoh."
        footer={
          <Link to="/forgot-password" className="text-sm font-semibold text-[#133E30] hover:underline">
            Minta pautan baharu
          </Link>
        }
      >
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-[#3C544B] text-center leading-relaxed">
          Pautan yang digunakan kelihatan tidak lengkap. Sila mohon e-mel tetapan semula kata laluan yang baharu.
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Kata laluan baharu"
      subtitle="Masukkan kata laluan baharu anda di bawah."
      footer={
        <Link to="/login" className="text-sm font-semibold text-[#133E30] hover:underline">
          Kembali ke Log Masuk
        </Link>
      }
    >
      {error && (
        <div className="mb-4 p-3 rounded-xl bg-rose-50 text-rose-800 text-xs font-medium border border-rose-200 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="password" className="text-xs font-semibold text-[#2E433B]">
            Kata Laluan Baharu
          </Label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A8F87]" aria-hidden="true" />
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              autoFocus
              placeholder="Minimum 6 aksara"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="pl-10 h-11 rounded-xl border-[#D5DDD0] focus-visible:ring-[#133E30]"
              required
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="confirm" className="text-xs font-semibold text-[#2E433B]">
            Sahkan Kata Laluan
          </Label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A8F87]" aria-hidden="true" />
            <Input
              id="confirm"
              type="password"
              autoComplete="new-password"
              placeholder="Ulang kata laluan baharu"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="pl-10 h-11 rounded-xl border-[#D5DDD0] focus-visible:ring-[#133E30]"
              required
            />
          </div>
        </div>
        <Button
          type="submit"
          className="w-full h-11 font-semibold text-sm rounded-xl bg-[#133E30] hover:bg-[#1B5441] text-white"
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Menetapkan semula...
            </>
          ) : (
            "Simpan Kata Laluan Baharu"
          )}
        </Button>
      </form>
    </AuthLayout>
  );
}
