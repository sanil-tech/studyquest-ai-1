import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { prepareStudentNameVoice } from "@/lib/studentNameVoice";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, ChevronDown, Copy } from "lucide-react";
import { CREATURES } from "@/lib/avatarSystem";
import { useViewMode } from "@/lib/ViewModeContext";
import StudentPortrait from "@/components/avatar/StudentPortrait";
import { SCHOOL_LEVELS, childSetupInput, childSetupReceipt } from "@/lib/childOnboarding.mjs";

const blank = () => ({ nickname: "", fullName: "", grade: "", schoolName: "", className: "",
  pin: "", pinConfirmation: "", avatar: "🦖", creature: "mat" });
const avatars = [["🦖","Dinosaur"], ["🦉","Burung hantu"], ["🤖","Robot"], ["⭐","Bintang"], ["🐱","Kucing"], ["🦊","Rubah"]];
const inputClass = "min-h-11 rounded-xl border-[#D7E5DA] bg-[#F7FAF7]";
const primary = "min-h-11 rounded-xl bg-[#133E30] text-white hover:bg-[#245842]";
const secondary = "min-h-11 rounded-xl border-[#D7E5DA] bg-white text-[#133E30]";

export default function AddChildModal({ open, onOpenChange, onChildAdded, firstChild = false }) {
  const { enterChildMode } = useViewMode();
  const navigate = useNavigate();
  const [form, setForm] = useState(blank);
  const [stage, setStage] = useState("form");
  const [student, setStudent] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const attempt = useRef("");
  const pending = useRef(false);
  const set = (key, value) => {
    setForm(old => ({ ...old, [key]: value }));
    setError("");
  };

  function close() {
    if (pending.current) return;
    setStage("form"); setStudent(null); setForm(blank()); setError(""); setCopied(false);
    attempt.current = "";
    onOpenChange(false);
  }
  function review(e) {
    e.preventDefault();
    const checked = childSetupInput(form);
    if (checked.error) {
      setError(checked.error);
      e.currentTarget.elements.namedItem(checked.field)?.focus();
      return;
    }
    setError("");
    setStage("review");
  }

  async function save() {
    if (pending.current) return;
    const values = childSetupInput(form);
    if (values.error) { setStage("form"); setError(values.error); return; }
    pending.current = true;
    setLoading(true);
    setError("");
    try {
      if (!attempt.current) attempt.current = crypto.randomUUID();
      const res = await base44.functions.invoke("createChildAccount", {
        setup_key: attempt.current, nickname: values.nickname, grade: values.grade, fullName: values.fullName,
        school_name: values.schoolName, class_name: values.className, pin: values.pin, pin_confirmation: form.pinConfirmation,
        selectedAvatar: form.avatar, selectedCreature: form.creature,
      });
      const data = res?.data ?? res;
      const saved = childSetupReceipt(data, values);
      if (!saved) throw new Error(data?.error || "Profil, pautan penjaga dan PIN Murid belum disahkan.");
      void prepareStudentNameVoice(saved.id);
      setStudent(saved);
      setForm(blank());
      setStage("success");
      onChildAdded?.(saved);
    } catch (e) {
      setError(e?.response?.data?.error || e.message || "Simpanan belum disahkan. Cuba simpan semula.");
    } finally {
      pending.current = false;
      setLoading(false);
    }
  }

  return <Dialog open={open} onOpenChange={next => { if (!next) close(); else onOpenChange(true); }}>
    <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-3xl border-[#DEE8E0] bg-white p-5 sm:max-w-lg sm:p-6">
      <DialogHeader>
        <DialogTitle className="font-heading text-xl font-extrabold text-[#143D31]">
          {stage === "success" ? "Profil sedia untuk belajar" : stage === "review" ? "Semak profil anak" : firstChild ? "Tambah Anak Pertama" : "Tambah Anak"}
        </DialogTitle>
        <DialogDescription>
          {stage === "success" ? "Simpan ID Murid jika anak akan log masuk pada peranti lain." : stage === "review"
            ? "Pastikan tahap persekolahan betul supaya anak mendapat kandungan yang sesuai."
            : "Isi butiran asas. Anak tidak perlukan e-mel sendiri."}
        </DialogDescription>
      </DialogHeader>

      {stage === "form" && <form onSubmit={review} noValidate className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="setup-child-name">Nama panggilan anak</Label>
          <Input name="nickname" id="setup-child-name" className={inputClass} value={form.nickname} maxLength={60} required placeholder="Contoh: Aina" onChange={e => set("nickname", e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="setup-child-grade">Tahun atau tingkatan</Label>
          <select name="grade" id="setup-child-grade" className={inputClass + " w-full border px-3 text-sm"} value={form.grade} required onChange={e => set("grade", e.target.value)}>
            <option value="" disabled>Pilih tahap persekolahan</option>
            {SCHOOL_LEVELS.map(level => <option key={level}>{level}</option>)}
          </select>
        </div>
        <fieldset className="grid gap-3 rounded-2xl bg-[#F1F7F3] p-3 sm:grid-cols-2">
          <legend className="px-1 text-sm font-bold text-[#133E30]">PIN Murid</legend>
          {[["pin", "Cipta PIN Murid"], ["pinConfirmation", "Sahkan PIN Murid"]].map(([key,label]) => <div key={key} className="space-y-1.5">
            <Label htmlFor={"setup-child-"+key}>{label}</Label>
            <Input id={"setup-child-"+key} name={key} type="password" inputMode="numeric" autoComplete="off" maxLength={4}
              className={inputClass + " bg-white tracking-widest"} value={form[key]} placeholder="••••" required
              onChange={e => set(key, e.target.value.replace(/\D/g, "").slice(0,4))} />
          </div>)}
          <p className="text-xs leading-relaxed text-[#39594B] sm:col-span-2">4 digit untuk anak masuk Mod Murid. PIN Penjaga digunakan untuk kembali ke portal.</p>
        </fieldset>
        <details className="rounded-2xl border border-[#DEE8E0] p-3">
          <summary className="flex min-h-9 cursor-pointer list-none items-center justify-between text-sm font-bold text-[#1F4938]">Butiran tambahan <span className="ml-auto mr-2 font-normal text-[#496657]">Pilihan</span><ChevronDown aria-hidden="true" className="size-4" /></summary>
          <div className="space-y-3 pt-3">
            {[["fullName","Nama penuh",120],["schoolName","Nama sekolah",120],["className","Kelas",60]].map(([key,label,max]) =>
              <div key={key} className="space-y-1.5"><Label htmlFor={"setup-child-"+key}>{label}</Label>
                <Input id={"setup-child-"+key} className={inputClass} value={form[key]} maxLength={max} onChange={e => set(key,e.target.value)} /></div>)}
            <div><p className="mb-1.5 text-sm font-medium">Avatar profil</p>
              <div className="flex flex-wrap gap-2">{avatars.map(([value,label]) =>
                <button key={value} type="button" aria-label={label} aria-pressed={form.avatar===value} onClick={() => set("avatar",value)}
                  className={"size-11 rounded-xl border text-xl " + (form.avatar===value ? "border-[#2D7256] bg-[#DCF0E3]" : "border-[#D7E5DA] bg-white")}>{value}</button>)}</div>
            </div>
            <Label htmlFor="setup-child-companion">Peneman</Label>
            <select id="setup-child-companion" className={inputClass + " w-full border px-3 text-sm"} value={form.creature} onChange={e => set("creature",e.target.value)}>
              {CREATURES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </details>
        {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-900" role="alert">{error}</p>}
        <DialogFooter className="gap-2"><Button type="button" variant="outline" className={secondary} onClick={close}>{firstChild ? "Buat Kemudian" : "Batal"}</Button>
          <Button type="submit" className={primary}>Semak Profil</Button></DialogFooter>
      </form>}

      {stage === "review" && <>
        <div className="flex items-center gap-3 rounded-2xl bg-[#F1F7F3] p-3">
          <StudentPortrait profile={{ selected_avatar: form.avatar }} />
          <div><p className="break-words font-bold text-[#133E30]">{form.nickname.trim()}</p><p className="text-sm">{form.grade} · PIN Murid telah disahkan dalam borang</p></div>
        </div>
        {(form.fullName || form.schoolName || form.className) && <dl className="grid gap-2 text-sm">
          {[["Nama penuh",form.fullName],["Sekolah",form.schoolName],["Kelas",form.className]].filter(([,value])=>value).map(([label,value])=>
            <div key={label}><dt className="font-semibold">{label}</dt><dd className="break-words">{value.trim()}</dd></div>)}
        </dl>}
        {error && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-900" role="alert">{error}</p>}
        <DialogFooter className="gap-2"><Button type="button" variant="outline" className={secondary} disabled={loading} onClick={() => {setError("");setStage("form");}}>Sunting</Button>
          <Button type="button" className={primary} disabled={loading} onClick={save}>{loading && <Loader2 className="mr-2 size-4 animate-spin" />}{loading ? "Menyimpan…" : "Simpan Profil Anak"}</Button></DialogFooter>
      </>}

      {stage === "success" && student && <>
        <div className="flex items-center gap-3 rounded-2xl bg-[#F1F7F3] p-3">
          <StudentPortrait profile={student} />
          <div><p className="break-words font-extrabold">{student.nickname}</p><p className="text-sm">{student.education_level} · PIN Murid sudah ditetapkan</p></div>
        </div>
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#DEE8E0] p-3">
          <div><p className="text-xs font-semibold text-[#496657]">ID Murid</p><p className="font-mono font-bold">{student.student_id}</p></div>
          <Button type="button" variant="outline" className={secondary} onClick={async () => {
            try { await navigator.clipboard.writeText(student.student_id);setCopied(true); } catch {setCopied(false);}
          }}><Copy aria-hidden="true" className="mr-2 size-4" />{copied ? "Disalin" : "Salin ID"}</Button>
        </div>
        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" className={secondary} onClick={() => { close(); navigate("/parent"); }}>Kembali ke Portal Ibu Bapa</Button>
          <Button type="button" className={primary} onClick={() => { const saved=student;close();enterChildMode(saved); }}>Masuk Mod Murid</Button>
        </DialogFooter>
      </>}
    </DialogContent>
  </Dialog>;
}
