import React, { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { ArrowRight, Gift, Plus, Edit2, Trash2, Eye, EyeOff, Loader2, Users, Coins, AlertCircle } from "lucide-react";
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
import { Link } from "react-router-dom";

// Helper utilities for multi-strategy child account loading
import { loadChildrenWithStats, getChildDisplayName } from "@/lib/childUtils";

// Senarai ikon emoji pilihan untuk kad ganjaran
const EMOJIS = [["🍦","Aiskrim"], ["🎮","Permainan"], ["🎬","Filem"], ["📱","Telefon"], ["🛍️","Membeli-belah"], ["🎂","Kek"], ["🏀","Sukan"], ["🎵","Muzik"], ["📚","Buku"], ["✈️","Percutian"], ["🎁","Hadiah"], ["⭐","Bintang"]];
const STATUS_FILTERS = [["all","Semua"], ["active","Aktif"], ["inactive","Disembunyikan"]];

export default function ParentRewards() {
  const [user, setUser] = useState(null);
  const [rewards, setRewards] = useState([]);
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [toggling, setToggling] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingReward, setEditingReward] = useState(null);
  const [form, setForm] = useState({ title: "", coin_cost: "", icon: "🎁", student_id: "" });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const { toast } = useToast();

  // Memuatkan data profil ibu bapa, senarai ganjaran, dan hubungan akaun anak
  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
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
      console.error("Ralat memuatkan ganjaran keluarga:", err);
      setLoadError(true);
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
      student_id: reward.student_id || ""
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
      toast({ title: "Kos syiling tidak sah", description: "Masukkan nilai syiling melebihi 0.", variant: "destructive" });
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
    if (toggling) return;
    setToggling(reward.id);
    const newStatus = reward.status === "active" ? "inactive" : "active";
    try {
      await base44.entities.Reward.update(reward.id, { status: newStatus });
      await loadData();
    } catch (err) {
      console.error("Gagal menukar status ganjaran:", err);
      toast({ title: "Status belum berubah", description: "Cuba sekali lagi.", variant: "destructive" });
    } finally {
      setToggling(null);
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

  const visibleRewards = rewards.filter(reward => statusFilter === "all" || (statusFilter === "active" ? reward.status === "active" : reward.status !== "active"));
  const counts = { all: rewards.length, active: rewards.filter(reward => reward.status === "active").length };
  counts.inactive = rewards.length - counts.active;

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-12 text-[#10261F]">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#163D30] to-[#245C44] p-5 text-white shadow-sm sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-sm font-semibold text-[#F4D78B]"><Gift className="size-4" aria-hidden="true" /> Ganjaran keluarga</p>
            <h1 className="mt-2 font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">Urus Ganjaran</h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#D8E8DF]">Pilih hadiah, tetapkan kos syiling dan tentukan anak yang boleh melihatnya.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" onClick={openCreate} disabled={loading || loadError || children.length === 0} className="min-h-11 gap-2 rounded-xl bg-[#F4D78B] px-4 font-bold text-[#2F2712] hover:bg-[#FBE6AB]">
              <Plus className="size-4" aria-hidden="true" /> Cipta Ganjaran
            </Button>
            <Link to="/parent/approvals" className="inline-flex min-h-11 w-fit shrink-0 items-center gap-2 rounded-xl bg-white/10 px-4 text-sm font-semibold text-white ring-1 ring-inset ring-white/30 hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              Semak Permintaan <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
      {loadError ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          <span className="flex items-center gap-2"><AlertCircle className="size-4 shrink-0" aria-hidden="true" /> Ganjaran tidak dapat dimuatkan.</span>
          <Button type="button" variant="outline" disabled={loading} onClick={loadData} className="min-h-11 border-amber-300 bg-white">Muat semula</Button>
        </div>
      ) : loading ? <p role="status" className="flex items-center gap-2 rounded-2xl border border-[#D9E3DA] bg-white p-5 text-sm"><Loader2 className="size-4 animate-spin" aria-hidden="true" /> Memuatkan ganjaran…</p>
      : <>
        {children.length === 0 && (
          <div className="rounded-2xl border border-[#D9E3DA] bg-white p-6 text-center">
            <Users className="mx-auto mb-2 size-6 text-[#347153]" aria-hidden="true" />
            <h2 className="font-heading font-bold">Tambah profil anak dahulu</h2>
            <p className="mx-auto mt-1 max-w-sm text-sm text-[#4D6258]">Hadiah perlu dipautkan kepada profil anak sebelum boleh dipaparkan di kedainya.</p>
            <Link to="/parent/children" className="mt-3 inline-flex min-h-11 items-center justify-center rounded-xl border border-[#D9E3DA] px-4 text-sm font-semibold text-[#204D3B] hover:bg-[#F1F6F0]">Urus Anak</Link>
          </div>
        )}
        {(children.length > 0 || rewards.length > 0) && (
          <section aria-labelledby="family-catalog" className="space-y-4">
            <div>
              <h2 id="family-catalog" className="font-heading text-lg font-bold">Katalog hadiah</h2>
              <p className="mt-1 text-sm text-[#4D6258]">Hadiah aktif muncul di Kedai Ganjaran Keluarga anak.</p>
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Tapis katalog mengikut status">
              {STATUS_FILTERS.map(([value, label]) => <Button type="button" key={value} variant="outline" aria-pressed={statusFilter === value} onClick={() => setStatusFilter(value)} className={`min-h-11 gap-2 rounded-xl px-3 ${statusFilter === value ? "border-[#1D4C39] bg-[#1D4C39] text-white hover:bg-[#163D30] hover:text-white" : "border-[#D9E3DA] bg-white text-[#204D3B] hover:bg-[#F1F6F0]"}`}>
                {label}<span className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${statusFilter === value ? "bg-white/20" : "bg-[#E9F1E9]"}`}>{counts[value]}</span>
              </Button>)}
            </div>
            {visibleRewards.length === 0 ? (
              <div className="rounded-2xl border border-[#D9E3DA] bg-white p-6 text-center">
                <Gift className="mx-auto mb-2 size-6 text-[#347153]" aria-hidden="true" />
                <h3 className="font-heading font-bold">{rewards.length ? "Tiada hadiah dengan status ini" : "Belum ada hadiah keluarga"}</h3>
                <p className="mx-auto mt-1 max-w-sm text-sm text-[#4D6258]">{rewards.length ? "Pilih Semua untuk melihat seluruh katalog." : "Mulakan dengan hadiah ringkas, seperti memilih aktiviti hujung minggu."}</p>
                {rewards.length ? <Button type="button" variant="outline" onClick={() => setStatusFilter("all")} className="mt-3 min-h-11 rounded-xl">Lihat semua hadiah</Button>
                  : <Button type="button" disabled={children.length === 0} onClick={openCreate} className="mt-3 min-h-11 rounded-xl bg-[#1D4C39]">Cipta hadiah pertama</Button>}
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {visibleRewards.map(reward => {
                  const child = children.find(c => c.id === reward.student_id);
                  const active = reward.status === "active";
                  return (
                    <article key={reward.id} className="flex min-w-0 flex-col gap-4 rounded-2xl border border-[#D9E3DA] bg-white p-4 shadow-sm sm:p-5">
                      <div className="flex items-start gap-3">
                        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#EAF2E8] text-2xl" aria-hidden="true">{reward.icon || "🎁"}</span>
                        <div className="min-w-0">
                          <h3 className="break-words font-heading text-lg font-bold leading-snug">{reward.title}</h3>
                          <p className="mt-1 break-words text-sm text-[#4D6258]">{child ? `Untuk ${child.full_name}` : "Profil penerima tidak tersedia"}</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F8EED3] px-2.5 py-1 text-xs font-bold text-[#68481A]"><Coins className="size-3.5" aria-hidden="true" /> {reward.coin_cost} syiling</span>
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${active ? "bg-emerald-50 text-emerald-900" : "bg-slate-100 text-slate-700"}`}>{active ? "Aktif di kedai" : "Disembunyikan"}</span>
                      </div>
                      <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-[#E7EDE6] pt-3">
                        <Button type="button" variant="outline" onClick={() => openEdit(reward)} className="min-h-11 gap-1.5 rounded-xl border-[#D9E3DA] px-2.5 text-[#204D3B]"><Edit2 className="size-4" aria-hidden="true" /> Sunting</Button>
                        <Button type="button" variant="ghost" disabled={toggling !== null} onClick={() => toggleStatus(reward)} className="min-h-11 gap-1.5 rounded-xl px-2.5 text-[#204D3B]">
                          {toggling === reward.id ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : active ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />} {active ? "Sembunyikan" : "Tunjukkan"}
                        </Button>
                        <Button type="button" variant="ghost" onClick={() => setDeleteTarget(reward)} className="ml-auto min-h-11 gap-1.5 rounded-xl px-2.5 text-[#793944] hover:bg-rose-50 hover:text-rose-800"><Trash2 className="size-4" aria-hidden="true" /> Padam</Button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </>}
      {/* 5. BORANG POP-UP DIALOG (CIPTA / KEMAS KINI GANJARAN) */}
      <Dialog open={dialogOpen} onOpenChange={(open) => {
        if (saving && !open) return;
        setDialogOpen(open);
        if (!open) {
          setEditingReward(null);
          setForm({ title: "", coin_cost: "", icon: "🎁", student_id: "" });
        }
      }}>
        <DialogContent className="max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-md overflow-y-auto rounded-2xl border-[#DEE3D8] bg-white p-5 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-xl font-heading font-bold tracking-tight text-[#10261F]">
              {editingReward ? "Sunting Ganjaran" : "Cipta Ganjaran"}
            </DialogTitle>
            <DialogDescription className="text-[#586D65] text-xs">
              Masukkan nama hadiah, kos syiling dan penerima.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 pt-3">
            {/* Bahagian Pemilihan Emoji */}
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-[#586D65] uppercase tracking-wide">Ikon hadiah</Label>
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 bg-[#F7F8F4] p-2 rounded-xl border border-[#DEE3D8]">
                {EMOJIS.map(([e, name]) => (
                  <button
                    key={e}
                    type="button"
                    aria-label={name}
                    aria-pressed={form.icon === e}
                    onClick={() => setForm(f => ({ ...f, icon: e }))}
                    className={`min-h-11 rounded-lg text-lg flex items-center justify-center border transition-all ${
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

            {/* Input Nama hadiah */}
            <div className="space-y-1.5">
              <Label htmlFor="reward-title" className="text-xs font-semibold text-[#586D65] uppercase tracking-wide">Nama hadiah</Label>
              <Input
                id="reward-title"
                placeholder="Contoh: Pilih filem hujung minggu"
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                className="rounded-xl border-[#DEE3D8] focus-visible:ring-[#133E30] font-medium h-11 text-sm"
              />
            </div>

            {/* Input Harga Koin */}
            <div className="space-y-1.5">
              <Label htmlFor="coin-cost" className="text-xs font-semibold text-[#586D65] uppercase tracking-wide">Kos syiling</Label>
              <Input
                id="coin-cost"
                type="number"
                placeholder="Contoh: 350"
                value={form.coin_cost}
                onChange={e => setForm(f => ({ ...f, coin_cost: e.target.value }))}
                className="rounded-xl border-[#DEE3D8] focus-visible:ring-[#133E30] font-semibold h-11 text-sm tabular-metric"
              />
            </div>

            {/* Pilihan Anak penerima */}
            <div className="space-y-1.5">
              <Label htmlFor="reward-student" className="text-xs font-semibold text-[#586D65] uppercase tracking-wide">Anak penerima</Label>
              <Select value={form.student_id} onValueChange={v => setForm(f => ({ ...f, student_id: v }))}>
                <SelectTrigger id="reward-student" className="rounded-xl border-[#DEE3D8] h-11 font-semibold text-[#10261F]">
                  <SelectValue placeholder="Pilih profil anak" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {!editingReward && children.length > 1 && (
                    <SelectItem value="all" className="rounded-lg font-semibold text-[#133E30]">
                      Semua anak (satu hadiah setiap anak)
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
                "Cipta Ganjaran"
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
              Ganjaran <strong className="text-[#10261F]">{deleteTarget?.title}</strong> akan dipadam secara kekal daripada katalog. Pilih Batal dan sembunyikan hadiah jika anda mahu mengaktifkannya semula nanti.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting} className="rounded-xl text-xs font-semibold border-[#DEE3D8]">
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(event) => { event.preventDefault(); void confirmDeleteReward(); }}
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
