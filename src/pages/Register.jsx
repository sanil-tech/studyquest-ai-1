import React, { useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  UserPlus, Mail, Lock, Loader2, Users, GraduationCap,
  CheckCircle2, AlertCircle
} from "lucide-react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import AuthLayout from "@/components/AuthLayout";
import GoogleIcon from "@/components/GoogleIcon";
import { motion } from "framer-motion";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState("details"); // details → otp → role
  const [otpCode, setOtpCode] = useState("");
  const [resending, setResending] = useState(false);
  const [resendNotice, setResendNotice] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("Kata laluan tidak sepadan. Sila semak semula.");
      return;
    }
    setLoading(true);
    try {
      await base44.auth.register({ email: email.trim(), password });
      setStep("otp");
    } catch (err) {
      setError(err.message || "Pendaftaran gagal. Sila cuba lagi.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    setError("");
    setLoading(true);
    try {
      const result = await base44.auth.verifyOtp({ email: email.trim(), otpCode });
      if (result?.access_token) {
        base44.auth.setToken(result.access_token);
      }
      setStep("role");
    } catch (err) {
      setError(err.message || "Kod pengesahan tidak sah.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resending || loading) return;
    setError("");
    setResendNotice("");
    setResending(true);
    try {
      await base44.auth.resendOtp(email.trim());
      setOtpCode("");
      setResendNotice("Permintaan kod baharu diterima. Semak peti masuk dan folder Spam. Gunakan kod yang paling baharu.");
    } catch {
      setError("Kod tidak dapat diminta semula. Cuba sebentar lagi atau semak alamat e-mel anda.");
    } finally {
      setResending(false);
    }
  };

  const handleGoogle = () => {
    try {
      base44.auth.loginWithProvider("google", "/");
    } catch (err) {
      setError("Log masuk Google tidak tersedia buat masa ini.");
    }
  };

  const handleMicrosoft = async () => {
    setError("");
    try {
      await base44.auth.loginWithProvider("microsoft", "/");
    } catch {
      setError("Log masuk Microsoft tidak tersedia. Sila cuba lagi atau gunakan kaedah lain.");
    }
  };

  async function handleRoleSelect(role) {
    setLoading(true);
    setError("");
    try {
      const u = await base44.auth.me();
      await base44.auth.updateMe({ app_role: role, role });

      if (role === "student") {
        const wallets = await base44.entities.Wallet.filter({ student_id: u.id });
        if (wallets.length === 0) {
          await base44.entities.Wallet.create({ student_id: u.id, balance: 0 });
        }
        const progress = await base44.entities.Progress.filter({ student_id: u.id });
        if (progress.length === 0) {
          await base44.entities.Progress.create({
            student_id: u.id,
            total_xp: 0,
            level: 1,
            streak_days: 0,
            total_study_time: 0,
          });
        }
      } else if (role === "parent") {
        await base44.auth.updateMe({ linked_student_ids: [] });
      }

      window.location.href = "/complete-profile";
    } catch (err) {
      setError(err.message || "Gagal menyimpan peranan.");
      setLoading(false);
    }
  }

  // --- Step: Role selection ---
  if (step === "role") {
    return (
      <AuthLayout
        icon={UserPlus}
        title="Pilih Peranan Anda"
        subtitle="Pilih peranan yang paling sesuai untuk menyediakan akaun StudyQuest anda."
      >
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 text-rose-800 text-xs font-medium border border-rose-200 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
        <div className="space-y-3 mb-2">
          <RoleOption
            icon={Users}
            title="Saya Ibu Bapa / Penjaga"
            description="Cipta dan urus profil pembelajaran anak-anak dengan kawalan PIN penjaga"
            color="accent"
            disabled={loading}
            onClick={() => handleRoleSelect("parent")}
          />
          <RoleOption
            icon={GraduationCap}
            title="Saya Pelajar (13+ Tahun)"
            description="Untuk pelajar sekolah menengah yang mengurus pembelajaran sendiri"
            color="primary"
            disabled={loading}
            onClick={() => handleRoleSelect("student")}
          />
        </div>
      </AuthLayout>
    );
  }

  // --- Step: OTP ---
  if (step === "otp") {
    return (
      <AuthLayout
        icon={Mail}
        title="Sahkan E-mel Anda"
        subtitle={`Masukkan kod 6 digit untuk ${email.trim()}. Semak juga folder Spam jika kod belum sampai.`}
      >
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 text-rose-800 text-xs font-medium border border-rose-200 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
        <div className="flex justify-center mb-6">
          <InputOTP
            maxLength={6}
            value={otpCode}
            onChange={setOtpCode}
            autoFocus
            autoComplete="one-time-code"
          >
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
        </div>
        <Button
          className="w-full h-11 font-semibold text-sm rounded-xl bg-[#133E30] hover:bg-[#1B5441] text-white"
          onClick={handleVerify}
          disabled={loading || resending || otpCode.length !== 6}
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Mengesahkan...
            </>
          ) : (
            "Sahkan E-mel"
          )}
        </Button>
        <p className="text-center text-xs text-[#556B63] mt-4">
          Tidak menerima kod?{" "}
          <button type="button" onClick={handleResend} disabled={loading || resending}
            className="text-[#133E30] font-semibold hover:underline disabled:opacity-60">
            {resending ? "Meminta kod..." : "Hantar Semula"}
          </button>
        </p>
        {resendNotice && <p role="status" className="mt-3 text-sm text-[#405A50]">{resendNotice}</p>}
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <button type="button" disabled={loading || resending} onClick={() => {
            setOtpCode("");
            setError("");
            setResendNotice("");
            setStep("details");
          }} className="text-sm font-semibold text-[#133E30] underline">
            Tukar alamat e-mel
          </button>
          {import.meta.env.VITE_STUDYQUEST_MICROSOFT_LOGIN === "true" && (
            <button type="button" onClick={handleMicrosoft} disabled={loading || resending}
              className="text-sm font-semibold text-[#133E30] underline">
              Teruskan dengan Microsoft
            </button>
          )}
        </div>
      </AuthLayout>
    );
  }

  // --- Step: Account details ---
  return (
    <AuthLayout
      icon={UserPlus}
      title="Daftar Akaun StudyQuest"
      subtitle="Cipta akaun keluarga atau pelajar untuk mula belajar."
      footer={
        <>
          Sudah mempunyai akaun?{" "}
          <Link to="/login" className="text-[#133E30] font-semibold hover:underline">
            Log Masuk
          </Link>
        </>
      }
    >
      <Button
        type="button"
        variant="outline"
        className="w-full h-11 text-sm font-semibold mb-5 rounded-xl border-[#D5DDD0] bg-white hover:bg-[#F7F9F5] text-[#10261F]"
        onClick={handleGoogle}
      >
        <GoogleIcon className="w-4 h-4 mr-2.5" />
        Teruskan dengan Google
      </Button>

      {import.meta.env.VITE_STUDYQUEST_MICROSOFT_LOGIN === "true" && (
        <Button type="button" variant="outline"
          className="w-full h-11 mb-5 text-sm font-semibold rounded-xl border-[#D5DDD0] text-[#10261F]"
          onClick={handleMicrosoft}>
          Teruskan dengan Microsoft
        </Button>
      )}

      <div className="relative mb-5">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[#E6EBE1]" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-white px-3 text-[#6E827A] font-medium">
            atau daftar guna e-mel
          </span>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-rose-50 text-rose-800 text-xs font-medium border border-rose-200 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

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
        <div className="space-y-1.5">
          <Label htmlFor="password" className="text-xs font-semibold text-[#2E433B]">
            Kata Laluan
          </Label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A8F87]" aria-hidden="true" />
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              placeholder="Minimum 8 aksara"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
              placeholder="Taip semula kata laluan"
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
              Mendaftar akaun...
            </>
          ) : (
            "Teruskan"
          )}
        </Button>
      </form>
    </AuthLayout>
  );
}

function RoleOption({ icon: Icon, title, description, color, onClick, disabled }) {
  const iconClass =
    color === "accent"
      ? "bg-amber-50 border border-amber-200 text-amber-700"
      : "bg-[#EDF4F0] border border-[#D4E2DA] text-[#133E30]";

  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      disabled={disabled}
      onClick={onClick}
      className="w-full p-4 rounded-2xl border border-[#DEE3D8] bg-white hover:border-[#133E30] hover:bg-[#EDF4F0]/50 transition-all flex items-start gap-4 text-left group disabled:opacity-50"
    >
      <div className={`w-11 h-11 rounded-xl ${iconClass} flex items-center justify-center shrink-0`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="font-heading font-semibold text-[#10261F]">{title}</h3>
        <p className="text-xs text-[#586D65] mt-1">{description}</p>
      </div>
      <CheckCircle2 className="w-5 h-5 text-[#133E30] opacity-0 group-hover:opacity-100 transition-opacity shrink-0 mt-0.5" />
    </motion.button>
  );
}