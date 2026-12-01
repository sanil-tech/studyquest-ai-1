import React, { useState, useEffect, useMemo } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Shield, Lock, KeyRound, AlertCircle, Delete, CheckCircle2, Loader2 } from "lucide-react";

/**
 * ParentGateModal
 * Locks transitions from Child Mode back to Parent Mode (and Parent Billing/Portal routes)
 * so children cannot accidentally or intentionally access parent settings or purchases.
 */
export default function ParentGateModal({
  open,
  mode = "unlock", // "unlock" | "setup"
  parentEmail = "",
  hasPin = false,
  onClose,
  onVerifyPin,
  onVerifyRecovery,
  onSaveNewPin,
}) {
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [setupStage, setSetupStage] = useState("enter"); // "enter" | "confirm"
  const [useRecovery, setUseRecovery] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [mathAnswer, setMathAnswer] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Deterministic fresh adult multiplication challenge whenever modal opens
  const challenge = useMemo(() => {
    if (!open) return { a: 14, b: 6, c: 7, answer: 91 };
    const a = 12 + Math.floor(Math.random() * 8); // 12..19
    const b = 4 + Math.floor(Math.random() * 5);  // 4..8
    const c = 3 + Math.floor(Math.random() * 7);  // 3..9
    return { a, b, c, answer: a * b + c };
  }, [open]);

  useEffect(() => {
    if (open) {
      setPin("");
      setConfirmPin("");
      setSetupStage("enter");
      setUseRecovery(!hasPin && mode === "unlock");
      setEmailInput("");
      setMathAnswer("");
      setError("");
    }
  }, [open, mode, hasPin]);

  const activePinValue = mode === "setup" && setupStage === "confirm" ? confirmPin : pin;
  const setActivePinValue = mode === "setup" && setupStage === "confirm" ? setConfirmPin : setPin;

  const handleDigit = (digit) => {
    setError("");
    if (activePinValue.length < 4) {
      setActivePinValue((prev) => prev + String(digit));
    }
  };

  const handleBackspace = () => {
    setError("");
    setActivePinValue((prev) => prev.slice(0, -1));
  };

  const handleUnlockSubmit = async (e) => {
    e?.preventDefault();
    if (submitting) return;
    setError("");

    if (useRecovery) {
      const normalizedExpected = String(parentEmail || "").trim().toLowerCase();
      const normalizedInput = emailInput.trim().toLowerCase();
      if (normalizedExpected && normalizedInput !== normalizedExpected) {
        setError("E-mel akaun ibu bapa tidak sepadan.");
        return;
      }
      if (Number(mathAnswer.trim()) !== challenge.answer) {
        setError("Jawapan pengiraan tidak tepat. Sila cuba lagi.");
        return;
      }
      onVerifyRecovery?.();
      return;
    }

    if (pin.length !== 4) {
      setError("Sila masukkan 4 digit PIN Ibu Bapa.");
      return;
    }

    setSubmitting(true);
    try {
      const ok = await onVerifyPin?.(pin);
      if (!ok) {
        setError("PIN Ibu Bapa tidak sah. Akses Mod Ibu Bapa kekal dikunci.");
        setPin("");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSetupSubmit = async (e) => {
    e?.preventDefault();
    if (submitting) return;
    setError("");

    if (setupStage === "enter") {
      if (!/^\d{4}$/.test(pin)) {
        setError("PIN Penjaga mestilah tepat 4 digit nombor.");
        return;
      }
      setSetupStage("confirm");
      return;
    }

    if (confirmPin !== pin) {
      setError("Pengesahan PIN tidak sepadan. Sila masukkan semula.");
      setConfirmPin("");
      return;
    }

    setSubmitting(true);
    try {
      await onSaveNewPin?.(pin);
    } catch (err) {
      setError(err?.message || "Gagal menyimpan PIN Penjaga. Sila cuba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onClose?.(); }}>
      <DialogContent className="sm:max-w-md bg-white border border-[#DEE3D8] rounded-2xl p-6 shadow-xl text-[#10261F]">
        <DialogHeader className="space-y-2 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#EDF4F0] border border-[#D4E2DA] flex items-center justify-center mx-auto text-[#133E30]">
            {mode === "setup" ? <Shield className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
          </div>
          <DialogTitle className="font-heading text-xl font-bold text-[#10261F]">
            {mode === "setup"
              ? "Tetapkan PIN Kunci Ibu Bapa"
              : "Kunci Penjaga Diaktifkan"}
          </DialogTitle>
          <DialogDescription className="text-xs text-[#586D65] leading-relaxed">
            {mode === "setup"
              ? setupStage === "enter"
                ? "Cipta PIN 4-digit untuk mengunci Mod Ibu Bapa & halaman pembayaran sebelum menyerahkan peranti kepada anak."
                : "Masukkan semula PIN 4-digit anda untuk pengesahan."
              : useRecovery
                ? "Sahkan identiti penjaga dengan soalan dewasa dan e-mel akaun ibu bapa."
                : "Masukkan PIN 4-digit Ibu Bapa untuk kembali ke Portal Ibu Bapa atau membuat pembelian."}
          </DialogDescription>
        </DialogHeader>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {useRecovery && mode === "unlock" ? (
          <form onSubmit={handleUnlockSubmit} className="space-y-4 pt-1">
            {parentEmail && (
              <div className="space-y-1.5">
                <Label htmlFor="parent-gate-email" className="text-xs font-semibold text-[#3C544B]">
                  E-mel Akaun Ibu Bapa
                </Label>
                <Input
                  id="parent-gate-email"
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="nama@emel.com"
                  className="h-10 rounded-xl border-[#DEE3D8] bg-[#F7F8F4] text-sm"
                  required
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="parent-gate-math" className="text-xs font-semibold text-[#3C544B]">
                Pengesahan Dewasa: Berapakah ({challenge.a} × {challenge.b}) + {challenge.c}?
              </Label>
              <Input
                id="parent-gate-math"
                type="number"
                inputMode="numeric"
                value={mathAnswer}
                onChange={(e) => setMathAnswer(e.target.value)}
                placeholder="Masukkan jawapan"
                className="h-10 rounded-xl border-[#DEE3D8] bg-[#F7F8F4] text-sm tabular-metric"
                required
              />
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <Button
                type="submit"
                className="w-full h-11 rounded-xl bg-[#133E30] hover:bg-[#1A5240] text-white text-xs font-semibold whitespace-nowrap"
              >
                Sahkan &amp; Buka Mod Ibu Bapa
              </Button>
              {hasPin && (
                <button
                  type="button"
                  onClick={() => { setUseRecovery(false); setError(""); }}
                  className="text-xs font-semibold text-[#133E30] hover:underline py-1"
                >
                  Kembali ke masukan PIN 4-digit
                </button>
              )}
            </div>
          </form>
        ) : (
          <form
            onSubmit={mode === "setup" ? handleSetupSubmit : handleUnlockSubmit}
            className="space-y-4 pt-1"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#3C544B]">
                  {mode === "setup"
                    ? (setupStage === "confirm" ? "Sahkan PIN 4-Digit" : "PIN Baharu (4 Digit)")
                    : "PIN Ibu Bapa"}
                </span>
                <span className="font-mono text-[#586D65] tabular-metric">{activePinValue.length}/4</span>
              </div>

              <div className="relative">
                <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#586D65]" />
                <Input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={activePinValue}
                  onChange={(e) => {
                    setError("");
                    setActivePinValue(e.target.value.replace(/\D/g, "").slice(0, 4));
                  }}
                  placeholder="••••"
                  autoFocus
                  className="pl-10 h-12 rounded-xl border-[#DEE3D8] bg-[#F7F8F4] text-center font-mono text-xl tracking-[0.5em] font-bold text-[#10261F]"
                />
              </div>

              {/* Keypad */}
              <div className="grid grid-cols-3 gap-2 pt-1" role="group" aria-label="Pad kekunci PIN Penjaga">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => handleDigit(d)}
                    className="h-11 rounded-xl border border-[#DEE3D8] bg-[#F7F8F4] hover:bg-[#EDF4F0] hover:border-[#133E30]/40 font-heading font-bold text-base text-[#10261F] transition-colors tabular-metric"
                  >
                    {d}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setActivePinValue("");
                  }}
                  className="h-11 rounded-xl border border-[#DEE3D8] bg-white hover:bg-[#EFF4F0] text-xs font-semibold text-[#586D65] transition-colors"
                >
                  Padam
                </button>
                <button
                  type="button"
                  onClick={() => handleDigit(0)}
                  className="h-11 rounded-xl border border-[#DEE3D8] bg-[#F7F8F4] hover:bg-[#EDF4F0] hover:border-[#133E30]/40 font-heading font-bold text-base text-[#10261F] transition-colors tabular-metric"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={handleBackspace}
                  aria-label="Padam satu digit"
                  className="h-11 rounded-xl border border-[#DEE3D8] bg-white hover:bg-[#EFF4F0] text-[#3C544B] flex items-center justify-center transition-colors"
                >
                  <Delete className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <Button
                type="submit"
                disabled={activePinValue.length !== 4 || submitting}
                className="w-full h-11 rounded-xl bg-[#133E30] hover:bg-[#1A5240] text-white text-xs font-semibold disabled:opacity-40 whitespace-nowrap"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> Mengesahkan...
                  </>
                ) : mode === "setup" ? (
                  setupStage === "enter" ? (
                    "Seterusnya"
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 mr-1.5" /> Simpan PIN &amp; Teruskan
                    </>
                  )
                ) : (
                  "Buka Mod Ibu Bapa"
                )}
              </Button>

              {mode === "setup" && setupStage === "confirm" && (
                <button
                  type="button"
                  onClick={() => {
                    setSetupStage("enter");
                    setConfirmPin("");
                    setError("");
                  }}
                  className="text-xs font-semibold text-[#586D65] hover:text-[#10261F] py-1"
                >
                  Tukar PIN asal
                </button>
              )}

              {mode === "unlock" && (
                <button
                  type="button"
                  onClick={() => { setUseRecovery(true); setError(""); }}
                  className="text-xs font-semibold text-[#133E30] hover:underline py-1"
                >
                  Lupa PIN? Guna pengesahan e-mel &amp; soalan dewasa
                </button>
              )}
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
