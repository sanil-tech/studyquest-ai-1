import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogIn, Mail, Lock, Loader2, GraduationCap, ShieldCheck, Sparkles, UserCheck } from "lucide-react";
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

  const handleDemoLogin = (role = 'student') => {
    if (!isDevMode) return;
    try {
      setLoading(true);
      loginAsDemo(role);
      if (role === 'admin') {
        navigate("/admin", { replace: true });
      } else if (role === 'parent') {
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

    localStorage.removeItem('studyquest_session');
    localStorage.removeItem('studyquest_user');
    localStorage.removeItem('active_child_session');
    localStorage.removeItem('selected_child_id');
    localStorage.removeItem('active_student_id');
    localStorage.removeItem('active_child');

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

  return (
    <AuthLayout
      icon={LogIn}
      title="Selamat Datang ke StudyQuest"
      subtitle="Log masuk ke akaun anda untuk mula belajar"
      footer={
        <>
          Belum mempunyai akaun?{" "}
          <Link to="/register" className="text-primary font-medium hover:underline">
            Daftar Percuma
          </Link>
        </>
      }
    >
      {/* Development-only quick preview buttons (never rendered in production builds) */}
      {isDevMode && (
        <div className="mb-6 p-4 rounded-2xl bg-gradient-to-br from-indigo-50 via-blue-50 to-emerald-50 border border-indigo-100 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-950 uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-amber-500 fill-amber-400" />
              <span>Mod Pembangunan (Dev Preview)</span>
            </div>
            <span className="text-[10px] bg-indigo-100 text-indigo-700 font-semibold px-2 py-0.5 rounded-full">
              DEV ONLY
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            <Button
              type="button"
              variant="default"
              onClick={() => handleDemoLogin('admin')}
              className="w-full h-11 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-semibold text-xs rounded-xl shadow-sm flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4 text-amber-300" />
              <span>Pentadbir (Dev)</span>
            </Button>

            <Button
              type="button"
              variant="secondary"
              onClick={() => handleDemoLogin('student')}
              className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-sm flex items-center justify-center gap-2"
            >
              <UserCheck className="w-4 h-4 text-emerald-200" />
              <span>Pelajar (Dev)</span>
            </Button>
          </div>
        </div>
      )}

      <Button
        variant="outline"
        className="w-full h-11 text-sm font-medium mb-4 rounded-xl border-slate-200"
        onClick={handleGoogle}
      >
        <GoogleIcon className="w-5 h-5 mr-2" />
        Teruskan dengan Google
      </Button>

      <div className="relative mb-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-card px-3 text-muted-foreground font-semibold">atau e-mel & kata laluan</span>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-destructive/10 text-destructive text-xs font-medium border border-destructive/20">
          ⚠️ {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">E-mel</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="nama@contoh.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-10 h-12 rounded-xl"
              required
            />
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Kata Laluan</Label>
            <Link to="/forgot-password" className="text-xs text-primary hover:underline">
              Lupa kata laluan?
            </Link>
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-10 h-12 rounded-xl"
              required
            />
          </div>
        </div>
        <Button type="submit" className="w-full h-12 font-medium rounded-xl" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Memproses Log Masuk...
            </>
          ) : (
            "Log Masuk"
          )}
        </Button>
      </form>

      {/* Child Login Link */}
      <div className="mt-6 pt-6 border-t border-border">
        <Link to="/child-login" className="block">
          <Button variant="outline" className="w-full h-12 rounded-xl border-2 border-indigo-200 bg-indigo-50/50 hover:bg-indigo-100/50">
            <GraduationCap className="w-5 h-5 mr-2 text-indigo-600" />
            <div className="flex flex-col items-start">
              <span className="font-semibold text-indigo-950">Log Masuk Murid</span>
              <span className="text-xs text-indigo-600 font-normal">Gunakan Username / ID Murid & PIN 4-Digit</span>
            </div>
          </Button>
        </Link>
      </div>
    </AuthLayout>
  );
}