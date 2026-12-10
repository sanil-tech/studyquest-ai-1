import React, { useEffect, useState } from "react";
import { ArrowRight, Bell, Crown, Loader2, LockKeyhole, LogOut, Pencil, Save, ShieldCheck, UserRound, UsersRound } from "lucide-react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { useAuth } from "@/lib/AuthContext";
import { useViewMode } from "@/lib/ViewModeContext";

const panel = "min-w-0 rounded-2xl border border-[#dce7de] bg-white p-4 shadow-sm sm:p-6";
const primary = "min-h-11 rounded-xl bg-[#164735] px-4 font-semibold text-white hover:bg-[#0c3829]";
const secondary = "min-h-11 rounded-xl border-[#cfe0d4] bg-white px-4 font-semibold text-[#164735] hover:bg-[#ecf5ee]";
const emptyForm = { full_name: "", phone: "" };

function formFromUser(user) {
  return { full_name: user?.full_name || "", phone: user?.phone ?? user?.phone_number ?? "" };
}

function ProfileShortcut({ to, icon: Icon, label, description }) {
  return (
    <Link to={to} className="group flex min-h-[4rem] min-w-0 items-center gap-3 rounded-xl border border-[#e4ece5] px-3 py-2.5 transition-colors hover:bg-[#f2f7f3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#164735]">
      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#edf5ee] text-[#164735]">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold text-[#142d23]">{label}</span>
        <span className="mt-0.5 block text-sm leading-snug text-[#465d50]">{description}</span>
      </span>
      <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-[#37604b] transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" />
    </Link>
  );
}

export default function ParentProfilePage() {
  const { toast } = useToast();
  const { checkUserAuth } = useAuth();
  const { hasParentPin, openParentPinSetup } = useViewMode();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState(emptyForm);

  useEffect(() => {
    let current = true;
    async function loadProfile() {
      try {
        const me = await base44.auth.me();
        if (!current) return;
        setUser(me || null);
        setFormData(formFromUser(me));
      } catch {
        if (current) setUser(null);
      } finally {
        if (current) setLoading(false);
      }
    }
    void loadProfile();
    return () => { current = false; };
  }, [loadAttempt]);

  const retryLoad = () => {
    setLoading(true);
    setLoadAttempt((attempt) => attempt + 1);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (saving) return;
    const full_name = formData.full_name.trim();
    if (!full_name) {
      toast({ title: "Masukkan nama penuh", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      await base44.auth.updateMe({ full_name, phone: formData.phone.trim() });
      const updatedMe = await base44.auth.me();
      setUser(updatedMe);
      setFormData(formFromUser(updatedMe));
      checkUserAuth();
      setEditing(false);
      toast({ title: "Profil disimpan", description: "Maklumat akaun telah dikemas kini." });
    } catch {
      toast({ title: "Gagal menyimpan profil", description: "Maklumat belum dapat disimpan. Sila cuba lagi.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    base44.auth.logout("/login");
  };

  if (loading) {
    return (
      <div role="status" className="mx-auto flex min-h-48 max-w-5xl items-center justify-center gap-2 p-4 text-sm font-semibold text-[#465d50]">
        <Loader2 aria-hidden="true" className="size-5 motion-safe:animate-spin" /> Memuatkan profil…
      </div>
    );
  }

  if (!user) {
    return (
      <section className={"mx-auto mt-4 max-w-5xl space-y-3 text-[#142d23] " + panel}>
        <h1 className="font-heading text-xl font-bold">Profil Ibu Bapa</h1>
        <p role="alert" className="text-sm text-[#465d50]">Maklumat akaun belum dapat dimuatkan.</p>
        <Button type="button" variant="outline" onClick={retryLoad} className={secondary}>Cuba lagi</Button>
      </section>
    );
  }

  const accountName = user.full_name?.trim() || "Ibu Bapa";
  const initials = user.full_name?.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join("").toUpperCase() || "IB";
  const isPremium = user.subscription_tier === "premium";

  return (
    <div className="mx-auto max-w-5xl space-y-4 pb-6 pt-2 text-[#142d23] sm:space-y-5 sm:pt-4">
      <header className="overflow-hidden rounded-2xl bg-gradient-to-br from-[#102f22] to-[#22533c] px-4 py-5 text-white shadow-sm sm:px-7 sm:py-6">
        <p className="text-xs font-bold uppercase tracking-widest text-[#f5d989]">Portal Ibu Bapa</p>
        <h1 className="mt-1 font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">Profil dan tetapan</h1>
        <div className="mt-5 flex min-w-0 items-center gap-3 border-t border-white/20 pt-4 sm:gap-4">
          <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#e3efe4] font-heading text-base font-extrabold text-[#164735] sm:size-14 sm:text-lg">{initials}</span>
          <div className="min-w-0">
            <p className="break-words font-heading text-base font-bold sm:text-lg">{accountName}</p>
            {user.email && <p className="break-all text-sm text-[#d5e8da]">{user.email}</p>}
          </div>
        </div>
      </header>

      <div className="grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-5">
        <section aria-labelledby="parent-account-title" className={panel}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="parent-account-title" className="flex items-center gap-2 font-heading text-lg font-bold">
                <UserRound aria-hidden="true" className="size-5 text-[#37604b]" /> Maklumat akaun
              </h2>
              <p className="mt-1 text-sm text-[#465d50]">Nama dan nombor telefon penjaga.</p>
            </div>
            {!editing && (
              <Button type="button" variant="outline" className={secondary} onClick={() => { setFormData(formFromUser(user)); setEditing(true); }}>
                <Pencil aria-hidden="true" /> Ubah profil
              </Button>
            )}
          </div>

          {editing ? (
            <form onSubmit={handleSave} aria-busy={saving} className="mt-5 space-y-4 border-t border-[#e4ece5] pt-4">
              <div className="space-y-2">
                <Label htmlFor="parent-account-name">Nama penuh</Label>
                <Input id="parent-account-name" autoComplete="name" required disabled={saving} value={formData.full_name} onChange={(event) => setFormData((prev) => ({ ...prev, full_name: event.target.value }))} className="min-h-11 rounded-xl border-[#cfe0d4]" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="parent-account-phone">Nombor telefon</Label>
                <Input id="parent-account-phone" type="tel" autoComplete="tel" disabled={saving} value={formData.phone} onChange={(event) => setFormData((prev) => ({ ...prev, phone: event.target.value }))} className="min-h-11 rounded-xl border-[#cfe0d4]" />
              </div>
              <p className="break-all text-sm text-[#465d50]">E-mel log masuk tidak boleh diubah di sini: {user.email || "tidak tersedia"}.</p>
              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={saving} className={primary}><Save aria-hidden="true" /> {saving ? "Menyimpan…" : "Simpan perubahan"}</Button>
                <Button type="button" disabled={saving} variant="outline" className={secondary} onClick={() => { setFormData(formFromUser(user)); setEditing(false); }}>Batal</Button>
              </div>
            </form>
          ) : (
            <dl className="mt-4 divide-y divide-[#e4ece5] border-t border-[#e4ece5] text-sm">
              <div className="grid gap-1 py-3 sm:grid-cols-[8rem_minmax(0,1fr)]">
                <dt className="font-medium text-[#465d50]">Nama penuh</dt>
                <dd className="break-words font-semibold">{user.full_name || "Belum diisi"}</dd>
              </div>
              <div className="grid gap-1 py-3 sm:grid-cols-[8rem_minmax(0,1fr)]">
                <dt className="font-medium text-[#465d50]">E-mel log masuk</dt>
                <dd className="break-all font-semibold">{user.email || "Tidak tersedia"}</dd>
              </div>
              <div className="grid gap-1 pt-3 sm:grid-cols-[8rem_minmax(0,1fr)]">
                <dt className="font-medium text-[#465d50]">Nombor telefon</dt>
                <dd className="break-words font-semibold">{formFromUser(user).phone || "Belum diisi"}</dd>
              </div>
            </dl>
          )}
        </section>

        <section aria-labelledby="guardian-pin-title" className={panel}>
          <div className="flex items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#edf5ee] text-[#164735]">
              <ShieldCheck aria-hidden="true" className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-[#465d50]">Keselamatan</p>
              <h2 id="guardian-pin-title" className="font-heading text-lg font-bold">PIN Penjaga</h2>
            </div>
          </div>
          <div className="mt-4 space-y-2 text-sm leading-relaxed text-[#465d50]">
            <p><strong className="text-[#142d23]">PIN Penjaga</strong> digunakan oleh ibu bapa untuk kembali ke Portal Ibu Bapa apabila peranti berada dalam Mod Anak.</p>
            <p><strong className="text-[#142d23]">PIN Murid</strong> digunakan untuk log masuk atau membuka Mod Anak. Urusnya melalui profil anak, bukan di sini.</p>
          </div>
          <Button type="button" onClick={openParentPinSetup} className={primary + " mt-4 w-full sm:w-auto"}>
            <LockKeyhole aria-hidden="true" /> {hasParentPin ? "Tukar PIN Penjaga" : "Tetapkan PIN Penjaga"}
          </Button>
        </section>
      </div>

      <section aria-labelledby="parent-services-title" className={panel}>
        <h2 id="parent-services-title" className="font-heading text-lg font-bold">Perkhidmatan akaun</h2>
        <div className="mt-3 grid min-w-0 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          <ProfileShortcut to="/parent/children" icon={UsersRound} label="Urus Anak" description="Profil serta PIN Murid" />
          <ProfileShortcut to="/notifications" icon={Bell} label="Notifikasi" description="Kemas kini pembelajaran dan ganjaran" />
          <ProfileShortcut to={isPremium ? "/parent/billing" : "/premium"} icon={Crown} label="Langganan" description={isPremium ? "Pelan Premium" : "Pelan Percuma"} />
        </div>
      </section>

      <div className="flex justify-end">
        <Button type="button" variant="outline" onClick={handleLogout} className="min-h-11 w-full rounded-xl border-rose-200 px-4 font-semibold text-rose-800 hover:bg-rose-50 hover:text-rose-900 sm:w-auto">
          <LogOut aria-hidden="true" /> Log Keluar Akaun
        </Button>
      </div>
    </div>
  );
}
