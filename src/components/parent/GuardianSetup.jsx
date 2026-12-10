import React, { useRef, useState } from "react";
import { ShieldCheck, UserPlus, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { hashPin } from "@/lib/credentials";

export default function GuardianSetup({ guardian }) {
  const [name,setName] = useState(guardian.nickname || "");
  const [pin,setPin] = useState("");
  const [confirmation,setConfirmation] = useState("");
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const pending=useRef(false);

  async function save(event) {
    event.preventDefault();
    if (pending.current) return;
    const next = event.nativeEvent.submitter?.value === "later" ? "/parent" : "/parent?setup=child";
    const nickname = name.trim();
    if (!nickname) return setError("Masukkan nama paparan penjaga.");
    if (!/^\d{4}$/.test(pin)) return setError("PIN Penjaga mesti tepat 4 digit.");
    if (pin !== confirmation) return setError("Kedua-dua PIN Penjaga mesti sepadan.");
    pending.current=true; setBusy(true); setError("");
    try {
      const first = await base44.functions.invoke("manageParentPin", { action:"set_pin", pin });
      const stored = first?.data ?? first;
      if (stored?.success !== true || stored.has_pin !== true) throw new Error("PIN Penjaga belum berjaya disimpan.");
      const receipt = await base44.functions.invoke("manageParentPin", { action:"verify_pin", pin });
      const verified = receipt?.data ?? receipt;
      if (verified?.success !== true || verified.valid !== true) throw new Error("Simpanan PIN Penjaga belum dapat disahkan.");
      await base44.auth.updateMe({ nickname, profile_completed:true });
      const saved = await base44.auth.me();
      if (saved?.id !== guardian.id || saved.profile_completed !== true || saved.nickname !== nickname) {
        throw new Error("Profil penjaga belum dapat disahkan. Cuba lagi.");
      }
      try { localStorage.setItem("studyquest_parent_gate_pin_" + guardian.id, hashPin(pin)); } catch { /* optional fallback */ }
      window.location.replace(next);
    } catch (e) {
      setError(e?.response?.data?.error || e.message || "Persediaan belum disimpan. Cuba lagi.");
    } finally { pending.current=false; setBusy(false); }
  }

  return <main className="grid min-h-screen place-items-center bg-[#F4F8F4] p-4 text-[#143D31]">
    <section className="w-full max-w-lg space-y-5 rounded-3xl border border-[#D9E8DE] bg-white p-5 shadow-sm sm:p-7" aria-labelledby="guardian-setup">
      <header className="space-y-2"><ShieldCheck aria-hidden="true" className="size-7 text-[#256346]" />
        <p className="text-xs font-bold uppercase tracking-wider text-[#49675A]">StudyQuest · Langkah 1 daripada 2</p>
        <h1 id="guardian-setup" className="font-heading text-2xl font-extrabold">Sediakan akaun keluarga</h1>
        <p className="text-sm text-[#486456]">Tetapkan nama paparan dan PIN Penjaga. Selepas itu, anda boleh cipta profil anak.</p>
      </header>
      <form onSubmit={save} className="space-y-4">
        <div className="space-y-1.5"><Label htmlFor="guardian-name">Nama paparan penjaga</Label>
          <Input id="guardian-name" value={name} onChange={e=>setName(e.target.value)} required maxLength={60} className="min-h-11 rounded-xl" /></div>
        <fieldset className="grid gap-3 rounded-2xl bg-[#EFF7F1] p-3 sm:grid-cols-2">
          <legend className="px-1 text-sm font-extrabold">PIN Penjaga</legend>
          {[["guardian-pin","Cipta PIN Penjaga",pin,setPin],["guardian-confirm","Sahkan PIN Penjaga",confirmation,setConfirmation]].map(([id,label,value,change])=>
            <div className="space-y-1.5" key={id}><Label htmlFor={id}>{label}</Label>
              <Input id={id} type="password" inputMode="numeric" autoComplete="off" maxLength={4} placeholder="••••" className="min-h-11 rounded-xl bg-white tracking-widest"
                value={value} onChange={e=>change(e.target.value.replace(/\D/g,"").slice(0,4))} required /></div>)}
          <p className="text-sm text-[#3F5C4D] sm:col-span-2">4 digit untuk kembali dari Mod Murid ke Portal Ibu Bapa. Anak akan ada PIN Murid sendiri.</p>
        </fieldset>
        {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-900">{error}</p>}
        <Button type="submit" value="child" disabled={busy} className="min-h-11 w-full rounded-xl bg-[#174734] text-white hover:bg-[#245842]">
          {busy ? <Loader2 aria-hidden="true" className="mr-2 size-4 animate-spin" /> : <UserPlus aria-hidden="true" className="mr-2 size-4" />}
          {busy ? "Menyimpan…" : "Simpan & Tambah Anak Pertama"}
        </Button>
        <Button type="submit" value="later" variant="outline" disabled={busy} className="min-h-11 w-full rounded-xl border-[#D7E5DA]">Simpan & Tambah Anak Kemudian</Button>
      </form>
    </section>
  </main>;
}
