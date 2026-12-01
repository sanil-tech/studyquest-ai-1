// src/pages/AdminPremiumAccess.jsx
// Admin page to grant temporary premium access to parents for Suku AI Learning Insights.
import React, { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { Crown, Clock, X, Loader2, ArrowLeft, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { useNavigate } from "react-router-dom";
import moment from "moment";
import BrandMark from "@/components/BrandMark";

const GRANT_OPTIONS = [
  { label: "7 Hari", days: 7 },
  { label: "30 Hari", days: 30 },
  { label: "90 Hari", days: 90 },
];

export default function AdminPremiumAccess() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [parents, setParents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  const loadParents = useCallback(async () => {
    setLoading(true);
    try {
      const allUsers = await base44.entities.User.list(100);
      const parentUsers = (allUsers || []).filter(u => u.app_role === "parent");
      setParents(parentUsers);
    } catch {
      toast({ title: "Ralat", description: "Gagal memuatkan senarai ibu bapa.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => { loadParents(); }, [loadParents]);

  const grantAccess = async (userId, days) => {
    setUpdating(userId);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + days);
    try {
      await base44.entities.User.update(userId, {
        subscription_tier: "premium",
        premium_expires_at: expiresAt.toISOString(),
      });
      toast({ title: "Akses Premium diberikan", description: `${days} hari akses Suku AI Insights aktif.` });
      loadParents();
    } catch {
      toast({ title: "Ralat", description: "Gagal memberikan akses premium.", variant: "destructive" });
    } finally {
      setUpdating(null);
    }
  };

  const grantPermanent = async (userId) => {
    setUpdating(userId);
    try {
      await base44.entities.User.update(userId, {
        subscription_tier: "premium",
        premium_expires_at: null,
      });
      toast({ title: "Akses Premium Kekal", description: "Akses Suku AI Insights kekal aktif." });
      loadParents();
    } catch {
      toast({ title: "Ralat", description: "Gagal memberikan akses premium.", variant: "destructive" });
    } finally {
      setUpdating(null);
    }
  };

  const revokeAccess = async (userId) => {
    setUpdating(userId);
    try {
      await base44.entities.User.update(userId, {
        subscription_tier: "free",
        premium_expires_at: null,
      });
      toast({ title: "Akses Premium ditarik balik." });
      loadParents();
    } catch {
      toast({ title: "Ralat", description: "Gagal menarik balik akses.", variant: "destructive" });
    } finally {
      setUpdating(null);
    }
  };

  const getStatus = (p) => {
    if (p.subscription_tier !== "premium") return { label: "Percuma", tone: "text-[#586D65]", active: false };
    if (!p.premium_expires_at) return { label: "Premium Kekal", tone: "text-[#133E30]", active: true, permanent: true };
    const expiry = new Date(p.premium_expires_at);
    const isExpired = expiry < new Date();
    if (isExpired) return { label: "Tamat Tempoh", tone: "text-rose-700", active: false, expired: true };
    const daysLeft = Math.ceil((expiry - new Date()) / (1000 * 60 * 60 * 24));
    return { label: `Aktif · ${daysLeft} hari lagi`, tone: "text-[#B45309]", active: true, expiry: p.premium_expires_at };
  };

  return (
    <div className="min-h-screen bg-[#F7F8F4] text-[#10261F] font-body pb-16">
      <header className="bg-white/95 border-b border-[#DEE3D8] backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate("/admin")}
              aria-label="Kembali ke Papan Pentadbir"
              className="p-2 rounded-lg text-[#586D65] hover:text-[#10261F] hover:bg-[#EFF4F0] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <BrandMark variant="light" subtitle="Pengurusan Akses Premium" />
          </div>

          <button
            type="button"
            onClick={() => navigate("/admin/content-studio")}
            className="text-xs font-semibold text-[#133E30] hover:underline whitespace-nowrap"
          >
            Buka Studio Kandungan
          </button>
        </div>
      </header>

      <main className="p-4 sm:p-6 space-y-5 max-w-4xl mx-auto">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-[#10261F] flex items-center gap-2">
            <Crown className="w-5 h-5 text-[#D97706]" /> Pengurusan Akses Premium
          </h1>
          <p className="text-sm text-[#586D65] mt-1">
            Urus akses sementara atau kekal bagi ciri Suku AI Learning Insights untuk akaun ibu bapa.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-7 h-7 text-[#133E30] animate-spin" />
          </div>
        ) : parents.length === 0 ? (
          <Card className="p-8 text-center border border-[#DEE3D8] rounded-2xl bg-white shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
            <p className="text-sm text-[#586D65] font-medium">Tiada akaun ibu bapa dijumpai.</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {parents.map(p => {
              const status = getStatus(p);
              const isUpdating = updating === p.id;
              return (
                <Card key={p.id} className="p-5 bg-white rounded-2xl border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)] space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-[#EAF3EE] border border-[#CFE0D7] flex items-center justify-center shrink-0">
                        <span className="font-heading text-sm font-bold text-[#133E30]">
                          {(p.nickname || p.full_name || p.email || "?").charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="font-heading text-sm font-bold text-[#10261F] truncate">
                          {p.nickname || p.full_name || "Ibu Bapa"}
                        </p>
                        <p className="text-xs text-[#586D65] truncate">
                          {p.email || p.username || "—"}
                        </p>
                      </div>
                    </div>

                    <div className={`text-xs font-semibold flex items-center gap-1.5 shrink-0 ${status.tone}`}>
                      {status.active ? <Crown className="w-3.5 h-3.5" /> : status.expired ? <Clock className="w-3.5 h-3.5" /> : null}
                      <span>{status.label}</span>
                    </div>
                  </div>

                  {status.expiry && (
                    <p className="text-xs text-[#586D65] tabular-metric">
                      Tamat pada: {moment(status.expiry).format("DD MMM YYYY, HH:mm")}
                    </p>
                  )}

                  {/* Action buttons */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {!status.active && GRANT_OPTIONS.map(opt => (
                      <Button
                        key={opt.days}
                        onClick={() => grantAccess(p.id, opt.days)}
                        disabled={isUpdating}
                        className="h-9 text-xs font-semibold rounded-xl bg-[#133E30] hover:bg-[#1A5240] text-white px-3.5"
                      >
                        {opt.label}
                      </Button>
                    ))}
                    {!status.active && (
                      <Button
                        onClick={() => grantPermanent(p.id)}
                        disabled={isUpdating}
                        className="h-9 text-xs font-semibold rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white px-3.5"
                      >
                        <Sparkles className="w-3.5 h-3.5 mr-1.5" /> Kekal
                      </Button>
                    )}
                    {status.active && (
                      <Button
                        onClick={() => revokeAccess(p.id)}
                        disabled={isUpdating}
                        variant="outline"
                        className="h-9 text-xs font-semibold rounded-xl border-rose-200 text-rose-700 hover:bg-rose-50 px-3.5"
                      >
                        {isUpdating ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <X className="w-3.5 h-3.5 mr-1.5" />}
                        Tarik Balik
                      </Button>
                    )}
                    {status.active && !status.permanent && GRANT_OPTIONS.map(opt => (
                      <Button
                        key={`ext-${opt.days}`}
                        onClick={() => grantAccess(p.id, opt.days)}
                        disabled={isUpdating}
                        variant="outline"
                        className="h-9 text-xs font-semibold rounded-xl border-[#DEE3D8] text-[#133E30] hover:bg-[#EFF4F0] px-3.5"
                      >
                        +{opt.label}
                      </Button>
                    ))}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}