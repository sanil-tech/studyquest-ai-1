import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { KeyRound, Loader2, ArrowLeft, User, AlertCircle, Delete } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import { useAuth } from "@/lib/AuthContext";

export default function ChildLogin() {
  const { loginAsChild } = useAuth();
  const navigate = useNavigate();
  const [usernameInput, setUsernameInput] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleDigitPress = (digit) => {
    if (pin.length < 6) {
      setPin((prev) => prev + String(digit));
    }
  };

  const handleBackspace = () => {
    setPin((prev) => prev.slice(0, -1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const inputVal = usernameInput.trim();

      if (!inputVal) {
        setError("Sila masukkan Username atau ID Murid anda.");
        return;
      }
      if (!pin || pin.length < 4) {
        setError("PIN mestilah sekurang-kurangnya 4 digit.");
        return;
      }

      const response = await base44.functions.invoke("childLogin", {
        username: inputVal,
        pin: pin,
      });

      const data = response?.data || response;
      if (!data?.success || !data?.user || !data?.session_token) {
        setError(data?.error || "Username/ID Murid atau PIN tidak sah. Sila cuba semula.");
        return;
      }

      // Store authenticated child profile & signed session token in memory via AuthContext
      loginAsChild(data.user, data.session_token);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      console.error("Ralat Log Masuk Anak:", err);
      const errMsg = err?.response?.data?.error || err?.data?.error;
      setError(errMsg || "Username atau PIN salah. Sila cuba semula.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Portal Murid"
      subtitle="Masukkan Username atau ID Murid bersama PIN rahsia untuk mula belajar."
      footer={
        <Link
          to="/login"
          className="inline-flex items-center text-sm font-medium text-[#556B63] hover:text-[#133E30] transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Kembali ke Log Masuk Ibu Bapa &amp; Guru
        </Link>
      }
    >
      {error && (
        <div className="mb-4 p-3 rounded-xl bg-rose-50 text-rose-800 text-xs font-medium border border-rose-200 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-1.5">
          <Label htmlFor="username" className="text-xs font-semibold text-[#2E433B]">
            Username atau ID Murid
          </Label>
          <div className="relative">
            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A8F87]" />
            <Input
              id="username"
              type="text"
              placeholder="Contoh: corry_1234 atau SQ-8F3K92"
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              className="pl-10 h-11 rounded-xl border-[#D5DDD0] focus-visible:ring-[#133E30] text-sm font-medium"
              autoFocus
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="pin" className="text-xs font-semibold text-[#2E433B]">
              PIN Murid
            </Label>
            <span className="text-[11px] font-mono text-[#6B8078] tabular-metric">
              {pin.length}/4+ digit
            </span>
          </div>
          <div className="relative">
            <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7A8F87]" />
            <Input
              id="pin"
              type="password"
              inputMode="numeric"
              maxLength={6}
              placeholder="••••"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
              className="pl-10 h-12 rounded-xl border-[#D5DDD0] focus-visible:ring-[#133E30] font-mono text-xl tracking-[0.4em] font-bold"
              required
            />
          </div>

          {/* Tactile Tablet/Touch Keypad for Young Students */}
          <div className="grid grid-cols-3 gap-2 pt-1" role="group" aria-label="Pad kekunci PIN">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => handleDigitPress(digit)}
                className="h-11 rounded-xl border border-[#E2E7DC] bg-[#F8FAF6] hover:bg-[#EDF4F0] active:scale-[0.98] font-mono font-bold text-base text-[#10261F] transition-colors"
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPin("")}
              className="h-11 rounded-xl border border-[#E2E7DC] bg-[#F8FAF6] hover:bg-[#EFF2EC] text-xs font-semibold text-[#5C726A] transition-colors"
            >
              Padam
            </button>
            <button
              type="button"
              onClick={() => handleDigitPress(0)}
              className="h-11 rounded-xl border border-[#E2E7DC] bg-[#F8FAF6] hover:bg-[#EDF4F0] active:scale-[0.98] font-mono font-bold text-base text-[#10261F] transition-colors"
            >
              0
            </button>
            <button
              type="button"
              onClick={handleBackspace}
              aria-label="Padam satu digit"
              className="h-11 rounded-xl border border-[#E2E7DC] bg-[#F8FAF6] hover:bg-[#EFF2EC] flex items-center justify-center text-[#5C726A] transition-colors"
            >
              <Delete className="w-4 h-4" />
            </button>
          </div>
        </div>

        <Button
          type="submit"
          className="w-full h-12 font-semibold text-sm bg-[#133E30] hover:bg-[#1A5240] text-white rounded-xl"
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Mengesahkan PIN...
            </>
          ) : (
            "Mula Belajar"
          )}
        </Button>
      </form>
    </AuthLayout>
  );
}