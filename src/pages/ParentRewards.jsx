import React, { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { Gift, Plus, Edit2, Trash2, ToggleLeft, ToggleRight, Loader2, Sparkles, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/components/ui/use-toast";
import { motion, AnimatePresence } from "framer-motion";

// Helper utilities for multi-strategy child account loading
import { loadChildrenWithStats, getChildDisplayName } from "@/lib/childUtils";

// Senarai ikon emoji pilihan untuk kad ganjaran
const EMOJIS = ["🍦", "🎮", "🎬", "📱", "🛍️", "🎂", "🏀", "🎵", "📚", "✈️", "🎁", "⭐"];

export default function ParentRewards() {
  const [user, setUser] = useState(null);
  const [rewards, setRewards] = useState([]);
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingReward, setEditingReward] = useState(null);
  const [form, setForm] = useState({ title: "", coin_cost: "", icon: "🎁", student_id: "" });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const { toast } = useToast();

  // Memuatkan data profil ibu bapa, senarai ganjaran, dan hubungan akaun anak
  const loadData = useCallback(async () => {
    try {
      const u = await base44.auth.me();
      setUser(u);
      
      // 1. Mengambil data ganjaran yang telah dicipta oleh ibu bapa ini
      const rws = await base44.entities.Reward.filter({ parent_id: u.id });
      setRewards(rws);
      
      // 2. Menggunakan fungsi loadChildrenWithStats() yang merangkumi semua strategi pautan (linked_student_ids, ParentChildRelationship & cached_children)
      const kids = await loadChildrenWithStats();

      const activeChildren = kids.map((child) => ({
        id: child.id,
        full_name: getChildDisplayName(child),
        email: child.email || "",
        username: child.username || ""
      }));

      setChildren(activeChildren);

    } catch (err) {
      console.error("Ralat memuatkan rangka kerja data ganjaran ibu bapa:", err);
      toast({ 
        title: "Penyinkronan Gagal", 
        description: "Tidak dapat memautkan profil aktif anak.", 
        variant: "destructive" 
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  // Menjalankan fungsi memuatkan data sebaik sahaja halaman dibuka
  useEffect(() => { 
    loadData(); 
  }, [loadData]);

  // Membuka borang dialog untuk mencipta ganjaran baharu
  const openCreate = () => {
    setEditingReward(null);
    setForm({ 
      title: "", 
      coin_cost: "", 
      icon: "🎁", 
      student_id: children[0]?.id || "" 
    });
    setDialogOpen(true);
  };

  // Membuka borang dialog untuk mengemas kini ganjaran sedia ada
  const openEdit = (reward) => {
    setEditingReward(reward);
    setForm({ 
      title: reward.title, 
      coin_cost: String(reward.coin_cost), 
      icon: reward.icon || "🎁", 
      student_id: reward.student_id 
    });
    setDialogOpen(true);
  };

  // Mengendalikan fungsi simpan (Cipta Baru atau Kemas Kini) data ganjaran
  const handleSave = async () => {
    const cost = Number(form.coin_cost);
    if (!form.title.trim() || !form.coin_cost || !form.student_id) {
      toast({ title: "Sila isi semua ruangan yang diperlukan", variant: "destructive" });
      return;
    }
    if (!Number.isFinite(cost) || cost <= 0) {
      toast({ title: "Harga koin tidak sah", description: "Masukkan nilai syiling melebihi 0.", variant: "destructive" });
      return;
    }
    setSaving(true);
    
    try {
      if (editingReward) {
        const selectedChild = children.find(c => c.id === form.student_id);
        const data = {
          title: form.title,
          coin_cost: Number(form.coin_cost),
          icon: form.icon,
          student_id: form.student_id,
          student_email: selectedChild ? selectedChild.email : "",
          student_username: selectedChild ? selectedChild.username : "",
          parent_id: user.id,
          parent_email: user.email,
          status: editingReward.status || "active",
        };
        await base44.entities.Reward.update(editingReward.id, data);
        toast({ title: "Ganjaran berjaya dikemas kini! ✨" });
      } else {
        // Logik jika ibu bapa memilih untuk menerbitkan kepada semua anak serentak
        if (form.student_id === "all") {
          await Promise.all(
            children.map(child => 
              base44.entities.Reward.create({
                title: form.title,
                coin_cost: Number(form.coin_cost),
                icon: form.icon,
                student_id: child.id,
                student_email: child.email, 
                student_username: child.username, 
                parent_id: user.id,
                parent_email: user.email,
                status: "active",
              })
            )
          );
          toast({ title: "Ganjaran diterbitkan untuk semua anak! 🎁" });
        } else {
          const selectedChild = children.find(c => c.id === form.student_id);
          await base44.entities.Reward.create({
            title: form.title,
            coin_cost: Number(form.coin_cost),
            icon: form.icon,
            student_id: form.student_id,
            student_email: selectedChild ? selectedChild.email : "",
            student_username: selectedChild ? selectedChild.username : "",
            parent_id: user.id,
            parent_email: user.email,
            status: "active",
          });
          toast({ title: "Ganjaran dicipta untuk anak yang dipilih! 🎁" });
        }
      }
      setDialogOpen(false);
      
      // Segerakkan semula senarai ganjaran terkini dari pelayan
      await loadData();
    } catch (err) {
      console.error("Ralat semasa menyimpan ganjaran:", err);
      toast({ title: "Ralat menyimpan ganjaran", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  // Menukar status aktif atau tidak aktif sesuatu ganjaran di kedai anak
  const toggleStatus = async (reward) => {
    const newStatus = reward.status === "active" ? "inactive" : "active";
    try {
      await base44.entities.Reward.update(reward.id, { status: newStatus });
      await loadData();
    } catch (err) {
      console.error("Gagal menukar status ganjaran:", err);
    }
  };

  // Memadam data ganjaran secara kekal daripada sistem
  const confirmDeleteReward = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await base44.entities.Reward.delete(deleteTarget.id);
      toast({ title: "Ganjaran dipadamkan" });
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      console.error("Gagal memadam ganjaran:", err);
      toast({ title: "Gagal memadam ganjaran", variant: "destructive" });
    } finally {
      setDeleting(false);
    }
  };

  // Skrin pemuat halaman utama
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-[#133E30] animate-spin" />
        <p className="text-xs text-[#586D65] font-semibold mt-2">Memuatkan Profil Ganjaran...</p>
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-12 max-w-5xl mx-auto px-1 text-[#10261F]">
      
      {/* 1. KAD KEPALA HALAMAN */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#DEE3D8] p-6 rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
        <div>
          <div className="flex items-center gap-1.5 mb-1 text-xs font-semibold uppercase tracking-wider text-[#133E30]">
            <Sparkles className="w-3.5 h-3.5" />
            Sistem Insentif Belajar
          </div>
          <h1 className="text-2xl font-heading font-bold tracking-tight text-[#10261F]">Pengurus Ganjaran</h1>
          <p className="text-[#586D65] text-sm mt-0.5">Reka sasaran ganjaran khusus untuk menyemarakkan motivasi belajar anak anda.</p>
        </div>
        <Button 
          onClick={openCreate} 
          disabled={children.length === 0} 
          className="rounded-xl font-semibold bg-[#133E30] hover:bg-[#1A5240] text-white px-5 h-10 shrink-0 whitespace-nowrap"
        >
          <Plus className="w-4 h-4 mr-1.5" /> Cipta Ganjaran
        </Button>
      </div>

      {/* 2. PAPARAN PANDUAN JIKA TIADA AKAUN ANAK TERPAUT */}
      {children.length === 0 && (
        <div className="text-center py-12 bg-white rounded-2xl border border-[#DEE3D8] border-dashed max-w-md mx-auto">
          <User className="w-10 h-10 text-[#586D65] mx-auto mb-3" />
          <h3 className="font-heading font-bold text-[#10261F]">Tiada Akaun Terpaut yang Sah</h3>
          <p className="text-[#586D65] text-xs px-6 mt-1">
            Sila cipta atau pautkan akaun anak di papan pemuka utama sebelum menyediakan insentif khusus.
          </p>
        </div>
      )}

      {/* 3. PAPARAN JIKA TIADA GANJARAN YANG DICIPTA LAGI */}
      {rewards.length === 0 && children.length > 0 ? (
        <div className="text-center py-14 bg-white rounded-2xl border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)] max-w-lg mx-auto">
          <Gift className="w-12 h-12 text-[#586D65] mx-auto mb-3" />
          <h3 className="text-lg font-heading font-bold text-[#10261F]">Tiada item ganjaran dicipta lagi</h3>
          <p className="text-[#586D65] text-sm px-4 mt-1">
            Tetapkan sasaran seperti "30 minit Main Permainan Video" atau "Lawatan Aiskrim" untuk menggalakkan tabiat belajar yang konsisten.
          </p>
          <Button onClick={openCreate} variant="outline" className="mt-4 rounded-xl border-[#DEE3D8] bg-white text-[#133E30] hover:bg-[#EFF4F0] font-semibold whitespace-nowrap">
            Tambah Ganjaran Pertama Anda
          </Button>
        </div>
      ) : (
        /* 4. GRID SENARAI GANJARAN IBU BAPA */
        <div className="grid gap-3.5 sm:grid-cols-2">
          <AnimatePresence>
            {rewards.map((reward, i) => {
              const assignedChild = children.find(c => c.id === reward.student_id);
              const isActive = reward.status === "active";

              return (
                <motion.div
                  key={reward.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: i * 0.04 }}
                  className={`bg-white rounded-2xl p-4 border transition-colors flex flex-col justify-between group ${
                    isActive ? "border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)] hover:border-[#133E30]/40" : "border-[#DEE3D8] bg-[#F7F8F4] opacity-70"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl border shrink-0 ${
                      isActive ? "bg-[#EDF4F0] border-[#D4E2DA]" : "bg-[#EFF4F0] border-[#DEE3D8]"
                    }`}>
                      {reward.icon || "🎁"}
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="font-heading font-bold text-[#10261F] text-base tracking-tight truncate leading-tight">
                        {reward.title}
                      </h3>
                      
                      <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs">
                        <span className="font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200 tabular-metric">
                          {reward.coin_cost} koin
                        </span>
                        <span className="text-[#DEE3D8]">·</span>
                        <span className="font-medium text-[#586D65] truncate max-w-[160px]">
                          {assignedChild ? assignedChild.full_name : "Anak Tidak Dikenali"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#DEE3D8] mt-4 pt-3">
                    <span className={`text-xs font-semibold ${isActive ? "text-[#133E30]" : "text-[#586D65]"}`}>
                      {isActive ? "● Aktif di kedai" : "○ Disembunyikan"}
                    </span>
                    
                    <div className="flex items-center gap-1 bg-[#F7F8F4] p-0.5 rounded-xl border border-[#DEE3D8]">
                      <button
                        onClick={() => toggleStatus(reward)}
                        className="p-2 rounded-lg hover:bg-white transition-colors text-[#586D65] hover:text-[#133E30]"
                      >
                        {isActive ? (
                          <ToggleRight className="w-5 h-5 text-[#133E30]" />
                        ) : (
                          <ToggleLeft className="w-5 h-5" />
                        )}
                      </button>

                      <button
                        onClick={() => openEdit(reward)}
                        className="p-2 rounded-lg hover:bg-white transition-colors text-[#586D65] hover:text-[#133E30]"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => setDeleteTarget(reward)}
                        aria-label="Padam ganjaran"
                        className="p-2 rounded-lg hover:bg-rose-50 transition-colors text-[#586D65] hover:text-rose-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* 5. BORANG POP-UP DIALOG (CIPTA / KEMAS KINI GANJARAN) */}
      <Dialog open={dialogOpen} onOpenChange={(open) => {
        setDialogOpen(open);
        if (!open) {
          setEditingReward(null);
          setForm({ title: "", coin_cost: "", icon: "🎁", student_id: "" });
        }
      }}>
        <DialogContent className="rounded-2xl max-w-md p-6 bg-white border-[#DEE3D8] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="text-xl font-heading font-bold tracking-tight text-[#10261F]">
              {editingReward ? "Ubah Suai Ganjaran" : "Reka Ganjaran Baharu"}
            </DialogTitle>
            <DialogDescription className="text-[#586D65] text-xs">
              Isi butiran konfigurasi di bawah untuk menerbitkan hadiah ini ke katalog kedai anak anda.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 pt-3">
            {/* Bahagian Pemilihan Emoji */}
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-[#586D65] uppercase tracking-wide">Pilih Ikon Kad Ganjaran</Label>
              <div className="grid grid-cols-6 gap-2 bg-[#F7F8F4] p-2 rounded-xl border border-[#DEE3D8]">
                {EMOJIS.map(e => (
                  <button
                    key={e}
                    type="button"
                    onClick={() => setForm(f => ({ ...f, icon: e }))}
                    className={`h-10 rounded-lg text-lg flex items-center justify-center border transition-all ${
                      form.icon === e
                        ? "border-[#133E30] bg-[#EDF4F0]"
                        : "border-transparent hover:bg-white"
                    }`}
                  >
                    {e}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Tajuk Ganjaran */}
            <div className="space-y-1.5">
              <Label htmlFor="reward-title" className="text-xs font-semibold text-[#586D65] uppercase tracking-wide">Tajuk Ganjaran</Label>
              <Input
                id="reward-title"
                placeholder="Contoh: Sesi Main Permainan Video Malam Jumaat"
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                className="rounded-xl border-[#DEE3D8] focus-visible:ring-[#133E30] font-medium h-11 text-sm"
              />
            </div>

            {/* Input Harga Koin */}
            <div className="space-y-1.5">
              <Label htmlFor="coin-cost" className="text-xs font-semibold text-[#586D65] uppercase tracking-wide">Harga Belian Koin</Label>
              <Input
                id="coin-cost"
                type="number"
                placeholder="Contoh: 350"
                value={form.coin_cost}
                onChange={e => setForm(f => ({ ...f, coin_cost: e.target.value }))}
                className="rounded-xl border-[#DEE3D8] focus-visible:ring-[#133E30] font-semibold h-11 text-sm tabular-metric"
              />
            </div>

            {/* Pilihan Penerima Sasaran */}
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-[#586D65] uppercase tracking-wide">Penerima Sasaran</Label>
              <Select value={form.student_id} onValueChange={v => setForm(f => ({ ...f, student_id: v }))}>
                <SelectTrigger className="rounded-xl border-[#DEE3D8] h-11 font-semibold text-[#10261F]">
                  <SelectValue placeholder="Pilih profil anak" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {!editingReward && children.length > 1 && (
                    <SelectItem value="all" className="rounded-lg font-semibold text-[#133E30]">
                      Semua Anak (Cipta Salinan Individu)
                    </SelectItem>
                  )}
                  {children.map(c => (
                    <SelectItem key={c.id} value={c.id} className="rounded-lg font-medium text-[#10261F]">
                      {c.full_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Butang Tindakan Utama */}
            <Button 
              onClick={handleSave} 
              disabled={saving || !form.title || !form.coin_cost || !form.student_id} 
              className="w-full rounded-xl font-semibold bg-[#133E30] hover:bg-[#1A5240] text-white h-11 mt-2 text-sm whitespace-nowrap"
            >
              {saving ? (
                <span className="flex items-center gap-2 justify-center">
                  <Loader2 className="w-4 h-4 animate-spin" /> Menyimpan Perubahan...
                </span>
              ) : editingReward ? (
                "Kemas Kini Ganjaran"
              ) : (
                "Terbitkan Tiket Ganjaran"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => { if (!open && !deleting) setDeleteTarget(null); }}>
        <AlertDialogContent className="rounded-2xl border-[#DEE3D8] bg-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-heading font-bold text-[#10261F]">
              Padam Ganjaran Ini?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs text-[#586D65]">
              Ganjaran <strong className="text-[#10261F]">{deleteTarget?.title}</strong> akan dipadamkan secara kekal daripada katalog kedai anak.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting} className="rounded-xl text-xs font-semibold border-[#DEE3D8]">
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteReward}
              disabled={deleting}
              className="rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white"
            >
              {deleting ? "Memadam..." : "Padam Kekal"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
