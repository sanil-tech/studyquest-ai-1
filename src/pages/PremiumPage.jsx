import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Crown, Check, Sparkles, Brain, Zap, ShoppingBag, Star, AlertCircle, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useViewMode } from "@/lib/ViewModeContext";

const PREMIUM_FEATURES = [
  { icon: Brain, title: "AI Insight Lengkap", description: "Laporan mingguan AI tentang perkembangan pembelajaran anak kamu." },
  { icon: Zap, title: "Kuiz Tanpa Had", description: "Akses semua kuiz dan latihan tanpa had harian." },
  { icon: ShoppingBag, title: "Item Avatar Eksklusif", description: "Buka item avatar premium yang istimewa di Kedai Avatar." },
  { icon: Star, title: "Makhluk Istimewa", description: "Akses makhluk avatar eksklusif untuk pelajar premium." },
];

export default function PremiumPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isChildMode, returnToParentMode } = useViewMode();
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const s = params.get("status");
    if (s === "success") setStatus("success");
    else if (s === "cancelled") setStatus("cancelled");
  }, []);

  const isParentAccount = String(user?.app_role || user?.role || "").toLowerCase() === "parent";
  const isPurchaseLocked = isChildMode || !isParentAccount;
  const isPremium = user?.subscription_tier === "premium";
  const isInIframe = typeof window !== "undefined" && window.self !== window.top;

  const handleSubscribe = async () => {
    if (isPurchaseLocked || isInIframe || !user?.email) return;
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await base44.functions.invoke("createCheckoutSession", {
        email: user.email,
        origin: window.location.origin,
        child_mode_active: Boolean(isChildMode),
      });
      if (res.data?.url) {
        window.location.href = res.data.url;
      } else if (res.data?.error) {
        setErrorMsg(res.data.error);
      }
    } catch (err) {
      console.error("Checkout error:", err);
      setErrorMsg("Gagal memulakan pembayaran. Sila cuba lagi.");
    } finally {
      setLoading(false);
    }
  };

  if (isPurchaseLocked) {
    return (
      <div className="min-h-screen bg-[#F7F8F4] text-[#10261F] py-12 px-4">
        <div className="max-w-md mx-auto bg-white border border-[#DEE3D8] rounded-2xl p-7 text-center space-y-5 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
          <div className="w-14 h-14 rounded-2xl bg-[#EDF4F0] border border-[#D4E2DA] flex items-center justify-center mx-auto text-[#133E30]">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h1 className="font-heading text-xl font-bold text-[#10261F]">Akses Pembelian Dikunci</h1>
            <p className="text-sm text-[#3C544B] leading-relaxed">
              Pembelian pelan dan langganan StudyQuest Premium hanya boleh dilakukan oleh ibu bapa melalui Portal Ibu Bapa.
            </p>
          </div>
          <div className="flex flex-col gap-2.5 pt-1">
            {isParentAccount && isChildMode && (
              <Button
                onClick={() => returnToParentMode("/premium")}
                className="w-full h-11 rounded-xl bg-[#133E30] hover:bg-[#1A5240] text-white text-xs font-semibold whitespace-nowrap"
              >
                <Lock className="w-3.5 h-3.5 mr-1.5" /> Buka Kunci Penjaga (PIN Ibu Bapa)
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => navigate("/dashboard")}
              className="w-full h-11 rounded-xl border-[#DEE3D8] bg-white hover:bg-[#EFF4F0] text-[#133E30] text-xs font-semibold whitespace-nowrap"
            >
              Kembali ke Papan Pengembaraan
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8F4] text-[#10261F] py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ scale: 0.97, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#133E30] shadow-sm mb-4">
            <Crown className="w-8 h-8 text-[#FBBF24]" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-heading font-bold text-[#10261F] mb-2">StudyQuest Premium</h1>
          <p className="text-sm text-[#586D65] font-medium">
            Buka potensi penuh pembelajaran anak anda dengan akses lengkap.
          </p>
        </motion.div>

        {/* Status Messages */}
        {status === "success" && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#EDF4F0] border border-[#D4E2DA] rounded-2xl p-4 mb-6 text-center"
          >
            <Check className="w-6 h-6 text-[#133E30] mx-auto mb-1" />
            <p className="font-heading font-bold text-[#133E30]">Pembayaran Berjaya</p>
            <p className="text-xs text-[#3C544B] mt-1">Akaun anda kini Premium. Nikmati semua ciri istimewa.</p>
          </motion.div>
        )}
        {status === "cancelled" && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6 text-center">
            <p className="font-heading font-bold text-amber-800">Langganan Dibatalkan</p>
            <p className="text-xs text-amber-700 mt-1">Tiada caj dikenakan. Anda boleh cuba lagi bila-bila masa.</p>
          </div>
        )}

        {/* Already Premium */}
        {isPremium ? (
          <motion.div
            initial={{ scale: 0.97, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-[#133E30] rounded-2xl p-8 text-center text-white shadow-sm"
          >
            <Crown className="w-11 h-11 text-[#FBBF24] mx-auto mb-3" />
            <h2 className="text-2xl font-heading font-bold mb-1">Anda Adalah Ahli Premium</h2>
            <p className="text-[#C7DCD2] text-sm">
              Nikmati semua ciri istimewa StudyQuest tanpa had.
            </p>
          </motion.div>
        ) : (
          <>
            {/* Features List */}
            <div className="bg-white rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)] border border-[#DEE3D8] p-6 mb-5 space-y-4">
              {PREMIUM_FEATURES.map((feature, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="flex items-start gap-4"
                >
                  <div className="shrink-0 w-10 h-10 rounded-xl bg-[#EDF4F0] border border-[#D4E2DA] flex items-center justify-center">
                    <feature.icon className="w-5 h-5 text-[#133E30]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-heading font-semibold text-[#10261F] text-sm">{feature.title}</h3>
                    <p className="text-xs text-[#586D65] mt-0.5">{feature.description}</p>
                  </div>
                  <Check className="w-4 h-4 text-[#133E30] shrink-0 ml-auto mt-1" />
                </motion.div>
              ))}
            </div>

            {/* Pricing Card */}
            <div className="bg-white rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)] border border-[#DEE3D8] p-6 text-center mb-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#B45309] mb-2">
                Pelan Pilihan Keluarga
              </p>
              <div className="flex items-baseline justify-center gap-1.5 mb-1">
                <span className="text-4xl font-heading font-bold text-[#10261F] tabular-metric">RM 19.90</span>
                <span className="text-[#586D65] font-medium text-sm">/bulan</span>
              </div>
              <p className="text-xs text-[#586D65]">Batal bila-bila masa, tanpa komitmen jangka panjang.</p>
            </div>

            {errorMsg && (
              <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 mb-5 flex items-start gap-2.5 text-rose-800 text-xs font-medium">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Iframe Warning or Subscribe Button */}
            {isInIframe ? (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 text-center">
                <AlertCircle className="w-6 h-6 text-amber-600 mx-auto mb-2" />
                <p className="font-heading font-semibold text-amber-900 text-sm">Pembayaran hanya tersedia di app yang telah diterbitkan.</p>
                <p className="text-xs text-amber-700 mt-1">Sila buka app di tab baru untuk melanggan Premium.</p>
              </div>
            ) : (
              <Button
                onClick={handleSubscribe}
                disabled={loading || !user?.email}
                className="w-full h-12 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-sm rounded-xl flex items-center justify-center gap-2 whitespace-nowrap"
              >
                {loading ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                  >
                    <Sparkles className="w-4 h-4" />
                  </motion.div>
                ) : (
                  <>
                    <Crown className="w-4 h-4 text-[#FBBF24]" />
                    Langgan Premium Sekarang
                  </>
                )}
              </Button>
            )}

            <p className="text-center text-xs text-[#586D65] mt-4">
              Pembayaran selamat diproses oleh Stripe. Ciri Premium akan diaktifkan selepas pembayaran berjaya.
            </p>
          </>
        )}
      </div>
    </div>
  );
}