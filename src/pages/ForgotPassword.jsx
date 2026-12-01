import React, { useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await base44.auth.resetPasswordRequest(email.trim());
    } catch {
      // Sentiasa paparkan mesej pengesahan yang selamat
    } finally {
      setLoading(false);
      setSent(true);
    }
  };

  return (
    <AuthLayout
      title="Tetapkan semula kata laluan"
      subtitle="Masukkan alamat e-mel anda untuk menerima pautan tetapan semula kata laluan."
      footer={
        <Link
          to="/login"
          className="inline-flex items-center text-sm font-semibold text-[#133E30] hover:underline"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" />
          Kembali ke Log Masuk
        </Link>
      }
    >
      {sent ? (
        <div className="p-4 rounded-xl bg-[#EDF4F0] border border-[#D4E2DA] text-center space-y-2">
          <CheckCircle2 className="w-8 h-8 text-[#133E30] mx-auto" />
          <p className="text-sm font-semibold text-[#10261F]">
            Pautan telah dihantar
          </p>
          <p className="text-xs text-[#3C544B] leading-relaxed">
            Jika akaun wujud dengan e-mel tersebut, anda akan menerima pautan tetapan semula kata laluan sebentar lagi.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-xs font-semibold text-[#2E433B]">
              Alamat E-mel
            </Label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A8F87]" aria-hidden="true" />
              <Input
                id="email"
                type="email"
                autoComplete="email"
                autoFocus
                placeholder="nama@contoh.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
                Menghantar pautan...
              </>
            ) : (
              "Hantar Pautan Tetapan Semula"
            )}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
