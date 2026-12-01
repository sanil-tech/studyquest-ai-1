// src/pages/ParentProfilePage.jsx
// 📊 PARENT PROFILE — Cool, professional, distinct from student profile.
// Design language: indigo/slate gradients, initials avatar, parent-specific fields.

import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { LogOut, Crown, Users, Loader2, Shield, Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useToast } from "@/components/ui/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/AuthContext";
import { useViewMode } from "@/lib/ViewModeContext";

export default function ParentProfilePage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { checkUserAuth } = useAuth();
  const { hasParentPin, openParentPinSetup } = useViewMode();

  const [user, setUser] = useState(null);
  const [childrenCount, setChildrenCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    full_name: "",
    phone: "",
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const me = await base44.auth.me();
        setUser(me);
        setFormData({
          full_name: me.full_name || "",
          phone: me.phone || "",
        });

        try {
          const res = await base44.functions.invoke("fetchParentChildren");
          if (res.data?.success && Array.isArray(res.data.children)) {
            setChildrenCount(res.data.children.length);
          }
        } catch {}
      } catch (err) {
        console.error("Error loading parent profile:", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await base44.auth.updateMe({
        full_name: formData.full_name,
        phone: formData.phone,
      });
      const updatedMe = await base44.auth.me();
      setUser(updatedMe);
      checkUserAuth();
      setEditing(false);
      toast({ title: "Profil disimpan! ✓", description: "Maklumat profil telah dikemas kini." });
    } catch (err) {
      toast({ title: "Gagal menyimpan", description: err.message || "Ralat pelayan", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    base44.auth.logout("/login");
  };

  const isPremium = user?.subscription_tier === "premium";

  const getInitials = (name) => {
    if (!name) return "IB";
    const parts = name.trim().split(" ");
    return ((parts[0]?.[0] || "") + (parts[1]?.[0] || "")).toUpperCase();
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-9 h-9 text-[#133E30] animate-spin" />
        <p className="mt-3 text-xs font-semibold text-[#586D65] uppercase tracking-wider">Memuat turun profil...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-6 text-[#10261F]">

      {/* ═══ HERO CARD ═══ */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-[#133E30] p-6 md:p-8 text-white shadow-sm"
      >
        <div className="relative flex flex-col sm:flex-row items-center justify-between gap-5 z-10">
          <div className="flex items-center gap-5 text-center sm:text-left">
            <div className="w-20 h-20 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <span className="text-2xl font-heading font-bold tracking-wider">{getInitials(user?.full_name)}</span>
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-center sm:justify-start gap-2 flex-wrap">
                <h1 className="text-xl md:text-2xl font-heading font-bold tracking-tight">
                  {user?.full_name || "Ibu Bapa"}
                </h1>
                {isPremium && (
                  <span className="text-[#FBBF24] font-semibold text-xs uppercase tracking-wider flex items-center gap-1">
                    · <Crown className="w-3.5 h-3.5" /> Premium
                  </span>
                )}
              </div>
              <p className="text-[#C7DCD2] font-medium text-sm">
                {user?.email || "Ibu Bapa StudyQuest"}
              </p>
              <p className="text-xs font-medium text-[#C7DCD2]/80">
                Akaun Ibu Bapa
              </p>
            </div>
          </div>

          <Button
            size="sm"
            variant={editing ? "secondary" : "default"}
            disabled={saving}
            onClick={() => (editing ? handleSave() : setEditing(true))}
            className={`text-xs h-10 px-5 font-semibold rounded-xl transition-colors shrink-0 whitespace-nowrap ${
              editing ? "bg-[#F59E0B] hover:bg-[#D97706] text-[#10261F]" : "bg-white text-[#133E30] hover:bg-[#EFF4F0]"
            }`}
          >
            {saving ? "Menyimpan..." : editing ? "Simpan" : "Kemaskini"}
          </Button>
        </div>
      </motion.div>

      {/* ═══ STATS ROW ═══ */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-4 bg-white border border-[#DEE3D8] rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)] text-center">
          <div className="w-10 h-10 rounded-xl bg-[#EDF4F0] border border-[#D4E2DA] flex items-center justify-center mx-auto mb-2">
            <Users className="w-5 h-5 text-[#133E30]" />
          </div>
          <p className="text-2xl font-heading font-bold text-[#10261F] tabular-metric">{childrenCount}</p>
          <p className="text-[11px] font-semibold text-[#586D65] uppercase tracking-wide">Anak</p>
        </Card>
        <Card className="p-4 bg-white border border-[#DEE3D8] rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)] text-center">
          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto mb-2">
            <Crown className="w-5 h-5 text-amber-600" />
          </div>
          <p className="text-lg font-heading font-bold text-[#10261F]">{isPremium ? "Premium" : "Percuma"}</p>
          <p className="text-[11px] font-semibold text-[#586D65] uppercase tracking-wide">Langganan</p>
        </Card>
        <Card className="p-4 bg-white border border-[#DEE3D8] rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)] text-center">
          <div className="w-10 h-10 rounded-xl bg-[#EDF4F0] border border-[#D4E2DA] flex items-center justify-center mx-auto mb-2">
            <Shield className="w-5 h-5 text-[#133E30]" />
          </div>
          <p className="text-sm font-heading font-bold text-[#10261F]">{user?.role === "admin" ? "Admin" : "Ibu Bapa"}</p>
          <p className="text-[11px] font-semibold text-[#586D65] uppercase tracking-wide">Peranan</p>
        </Card>
      </div>

      {/* ═══ PERSONAL DETAILS FORM ═══ */}
      <Card className="border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)] rounded-2xl overflow-hidden bg-white">
        <CardContent className="p-6 md:p-8 space-y-5">
          <h3 className="text-base font-heading font-bold text-[#10261F] border-b border-[#DEE3D8] pb-3">
            Maklumat Peribadi
          </h3>

          <div className="space-y-2">
            <Label className="text-xs font-semibold text-[#586D65] uppercase tracking-wide">Nama Penuh</Label>
            <Input
              value={formData.full_name}
              onChange={(e) => setFormData((prev) => ({ ...prev, full_name: e.target.value }))}
              disabled={!editing}
              placeholder="Nama penuh anda"
              className="rounded-xl border-[#DEE3D8]"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-semibold text-[#586D65] uppercase tracking-wide">E-mel</Label>
            <Input
              value={user?.email || ""}
              disabled
              className="rounded-xl border-[#DEE3D8] bg-[#F7F8F4] text-[#586D65]"
            />
            <p className="text-xs text-[#586D65]">E-mel tidak boleh diubah.</p>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-semibold text-[#586D65] uppercase tracking-wide">Nombor Telefon</Label>
            <Input
              value={formData.phone}
              onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
              disabled={!editing}
              placeholder="012-3456789"
              className="rounded-xl border-[#DEE3D8]"
            />
          </div>
        </CardContent>
      </Card>

      {/* ═══ PARENT LOCK PIN CARD ═══ */}
      <Card className="border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)] rounded-2xl overflow-hidden bg-white">
        <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#EDF4F0] border border-[#D4E2DA] flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5 text-[#133E30]" />
            </div>
            <div>
              <p className="font-heading font-bold text-sm text-[#10261F]">
                Kunci Penjaga (PIN Mod Ibu Bapa)
              </p>
              <p className="text-xs text-[#586D65] mt-0.5 leading-relaxed">
                {hasParentPin
                  ? "PIN 4-digit aktif — anak tidak boleh keluar daripada Mod Murid atau membuka halaman pembelian tanpa PIN ini."
                  : "Tetapkan PIN 4-digit untuk mengunci Portal Ibu Bapa dan halaman pembelian semasa peranti digunakan oleh anak."}
              </p>
            </div>
          </div>
          <Button
            type="button"
            onClick={openParentPinSetup}
            variant="outline"
            className="border-[#DEE3D8] bg-white hover:bg-[#EFF4F0] text-[#133E30] font-semibold text-xs rounded-xl shrink-0 h-10 px-4 whitespace-nowrap"
          >
            {hasParentPin ? "Tukar PIN Penjaga" : "Tetapkan PIN"}
          </Button>
        </CardContent>
      </Card>

      {/* ═══ SUBSCRIPTION BANNER ═══ */}
      {!isPremium && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white border border-amber-200 flex items-center justify-center shrink-0">
              <Crown className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="font-heading font-bold text-sm text-[#10261F]">Naik Taraf ke Premium</p>
              <p className="text-xs text-[#586D65]">Buka AI Insight lengkap & ciri pembelajaran eksklusif.</p>
            </div>
          </div>
          <Button
            onClick={() => navigate("/premium")}
            className="bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-xs rounded-xl shrink-0 h-10 px-4 whitespace-nowrap"
          >
            Langgan
          </Button>
        </motion.div>
      )}

      {/* ═══ LOGOUT ═══ */}
      <Button
        variant="outline"
        onClick={handleLogout}
        className="w-full rounded-xl h-11 text-rose-700 border-rose-200 bg-rose-50 hover:bg-rose-100 font-semibold text-sm whitespace-nowrap"
      >
        <LogOut className="w-4 h-4 mr-2" /> Log Keluar Akaun
      </Button>

    </div>
  );
}