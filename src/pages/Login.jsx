import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Mail, Lock, Loader2, GraduationCap, ShieldCheck,
  UserCheck, AlertCircle, ArrowRight
} from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import GoogleIcon from "@/components/GoogleIcon";

export default function Login() {
  const { loginAsDemo, checkUserAuth } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isDevMode = import.meta.env.DEV;

  const handleDemoLogin = (role = "student") => {
    if (!isDevMode) return;
    try {
      setLoading(true);
      loginAsDemo(role);
      if (role === "admin") {
        navigate("/admin", { replace: true });
      } else if (role === "parent") {
        navigate("/parent", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    } catch (err) {
      console.error("Demo login error:", err);
      setError("Gagal log masuk demo. Sila cuba lagi.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    localStorage.removeItem("studyquest_session");
    localStorage.removeItem("studyquest_user");
    localStorage.removeItem("active_child_session");
    localStorage.removeItem("selected_child_id");
    localStorage.removeItem("active_student_id");
    localStorage.removeItem("active_child");

    try {
      await base44.auth.loginViaEmailPassword(email.trim(), password);
      await checkUserAuth();
      const user = await base44.auth.me();
      const userRole = String(user?.app_role || user?.role || "").toLowerCase();

      if (user?.role === "admin" || user?.app_role === "admin" || user?.is_admin) {
        navigate("/admin", { replace: true });
      } else if (userRole === "teacher") {
        navigate("/teacher", { replace: true });
      } else if (userRole === "parent") {
        navigate("/parent", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    } catch (err) {
      console.error("Standard login failed:", err);
      setError("E-mel atau kata laluan tidak sah. Sila semak semula kelayakan anda.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = () => {
    try {
      base44.auth.loginWithProvider("google", "/");
    } catch (err) {
      console.warn("Google login unavailable:", err);
      setError("Log masuk Google tidak tersedia buat masa ini. Sila gunakan e-mel dan kata laluan.");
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

  return (
    <AuthLayout
      title="Selamat kembali"
      subtitle="Log masuk untuk menyambung pembelajaran atau memantau perkembangan anak anda."
      footer={
        <>
          Belum mempunyai akaun?{" "}
          <Link to="/register" className="text-[#133E30] font-semibold hover:underline">
            Daftar akaun baharu
          </Link>
        </>
      }
    >
      {/* Development-only quick preview controls (never rendered in production builds) */}
      {isDevMode && (
        <div className="mb-6 p-3.5 rounded-xl bg-[#F4F7F2] border border-[#DCE3D6] space-y-2.5">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#4B6159]">
            <span>Akses Pratonton Pembangunan</span>
            <span className="font-mono text-[10px] text-[#758A82]">DEV</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleDemoLogin("admin")}
              className="w-full h-10 bg-white hover:bg-[#EDF4F0] text-[#10261F] border-[#D5DDD0] font-semibold text-xs rounded-lg"
            >
              <ShieldCheck className="w-3.5 h-3.5 mr-1.5 text-[#133E30]" />
              Pentadbir
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={() => handleDemoLogin("student")}
              className="w-full h-10 bg-white hover:bg-[#EDF4F0] text-[#10261F] border-[#D5DDD0] font-semibold text-xs rounded-lg"
            >
              <UserCheck className="w-3.5 h-3.5 mr-1.5 text-[#D97706]" />
              Pelajar
            </Button>
          </div>
        </div>
      )}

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
            atau guna e-mel &amp; kata laluan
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
              placeholder="nama@contoh.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-10 h-11 rounded-xl border-[#D5DDD0] focus-visible:ring-[#133E30]"
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password" className="text-xs font-semibold text-[#2E433B]">
              Kata Laluan
            </Label>
            <Link to="/forgot-password" className="text-xs font-medium text-[#133E30] hover:underline">
              Lupa kata laluan?
            </Link>
          </div>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A8F87]" aria-hidden="true" />
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="Masukkan kata laluan"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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
              Mengesahkan akaun...
            </>
          ) : (
            "Log Masuk"
          )}
        </Button>
      </form>

      {/* Portal Murid Entry */}
      <div className="mt-6 pt-5 border-t border-[#E6EBE1]">
        <Link
          to="/child-login"
          className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[#D4E3DA] bg-[#F4F9F6] hover:bg-[#EAF3EE] transition-colors group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#133E30] text-[#FBBF24] flex items-center justify-center shrink-0">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#10261F] leading-tight">
                Log Masuk Murid
              </p>
              <p className="text-xs text-[#556B63] mt-0.5 truncate">
                Gunakan ID Murid &amp; PIN 4-digit
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-[#133E30] shrink-0 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </AuthLayout>
  );
}