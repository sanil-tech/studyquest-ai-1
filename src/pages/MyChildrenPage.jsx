import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, BookOpen, Clock, Coins, KeyRound, Loader2, Settings2, Trash2, UserMinus, UserPlus, Users } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useToast } from "@/components/ui/use-toast";
import { getChildDisplayName, getStudentEducationLevel } from "@/lib/childUtils";
import { onPortalRefresh } from "@/lib/familyPortal";
import { malaysiaRecordDateTime } from "@/lib/recordTime.mjs";
import { resolveCssAvatar } from "@/lib/avatarSystem";
import { useViewMode } from "@/lib/ViewModeContext";
import AddChildModal from "@/components/parent/AddChildModal";
import ChildCredentialManager from "@/components/parent/ChildCredentialManager";

const actionClass = "min-h-11 w-full justify-center gap-2 rounded-xl px-3 text-sm font-semibold whitespace-normal";
const neutralAction = actionClass + " border-[#D7E5DA] text-[#194832] hover:bg-[#EDF6EE]";
const fillAction = actionClass + " bg-[#164532] text-white hover:bg-[#225740]";

function ChildCard({ child, onDataUpdated }) {
  const { enterChildMode } = useViewMode();
  const { toast } = useToast();
  const [credentialsOpen, setCredentialsOpen] = useState(false);
  const [accountAction, setAccountAction] = useState("");
  const [working, setWorking] = useState(false);

  const name = getChildDisplayName(child);
  const grade = getStudentEducationLevel(child) || "Tahun belum ditetapkan";
  const profilePath = `/parent/children/${encodeURIComponent(child.id)}`;
  const avatarPreset = resolveCssAvatar(child.profile_picture_url);
  const activity = malaysiaRecordDateTime(child.latestActivity?.date);
  const deleting = accountAction === "delete";

  async function confirmAccountAction() {
    if (working || !accountAction) return;
    setWorking(true);
    try {
      const result = await base44.functions.invoke(deleting ? "removeChildLink" : "removeParentChildLink", { child_id: child.id });
      const receipt = result?.data ?? result;
      if (receipt?.success !== true) throw new Error(receipt?.error || "Pelayan belum mengesahkan perubahan.");
      toast({ title: deleting ? "Profil dipadamkan" : "Pautan diputuskan", description: `Profil ${name} tidak lagi dipaparkan dalam senarai anda.` });
      setAccountAction("");
      onDataUpdated();
    } catch (error) {
      toast({ title: "Tindakan belum selesai", description: error?.response?.data?.error || error?.message, variant: "destructive" });
    } finally {
      setWorking(false);
    }
  }

  return (
    <article className="min-w-0 space-y-4 rounded-[1.6rem] border border-[#DAE6DA] bg-white p-4 shadow-sm sm:p-5" aria-label={`Profil ${name}`}>
      <div className="flex min-w-0 items-center gap-3.5">
        <div aria-hidden="true" className={`grid size-14 shrink-0 place-items-center overflow-hidden rounded-2xl border border-[#D8E5D8] text-2xl ${avatarPreset ? "bg-gradient-to-br " + avatarPreset.bg : "bg-[#EDF6EE]"}`}>
          {avatarPreset ? avatarPreset.emoji : child.profile_picture_url ? <img src={child.profile_picture_url} alt="" className="size-full object-cover" /> : child.selected_avatar || child.avatar_emoji || "🦧"}
        </div>
        <div className="min-w-0">
          <h2 className="break-words font-heading text-lg font-extrabold tracking-tight text-[#122D21]">{name}</h2>
          <p className="mt-0.5 text-sm font-semibold text-[#496257]">{grade}</p>
        </div>
      </div>
      <div className="rounded-xl bg-[#F4F8F3] px-3 py-2.5 text-sm text-[#39574A]">
        <p className="flex items-center gap-2 font-semibold"><Clock aria-hidden="true" className="size-4 shrink-0" /> Aktiviti terakhir</p>
        <p className="mt-1 pl-6 leading-snug">{activity ? (child.latestActivity.kind === "mission" ? "Misi selesai · " : "Sesi belajar · ") + activity : "Belum ada rekod belajar"}</p>
      </div>
      <dl className="grid grid-cols-2 gap-2 rounded-xl border border-[#E3EBE1] px-3 py-2.5 text-sm">
        <div className="min-w-0">
          <dt className="flex items-center gap-1.5 text-[#496257]"><BookOpen aria-hidden="true" className="size-4 shrink-0" /> Pengalaman</dt>
          <dd className="mt-1 pl-5 font-extrabold tabular-nums text-[#194832]">{child.realProgress?.total_xp ?? "–"} XP</dd>
        </div>
        <div className="min-w-0 border-l border-[#E3EBE1] pl-3">
          <dt className="flex items-center gap-1.5 text-[#625230]"><Coins aria-hidden="true" className="size-4 shrink-0 text-[#8A581A]" /> Syiling</dt>
          <dd className="mt-1 pl-5 font-extrabold tabular-nums text-[#724815]">{child.wallet?.balance ?? "–"}</dd>
        </div>
      </dl>
      <div className="space-y-2">
        <Button type="button" onClick={() => enterChildMode(child)} className={fillAction}>Masuk Mod Anak <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" /></Button>
        <div className="grid gap-2 sm:grid-cols-2">
          <Button asChild variant="outline" className={neutralAction}><Link to={profilePath}>Profil &amp; laporan</Link></Button>
          <Button type="button" variant="outline" onClick={() => setCredentialsOpen(true)} className={neutralAction}><KeyRound aria-hidden="true" className="size-4 shrink-0" /> Urus PIN Murid</Button>
        </div>
      </div>
      <details className="rounded-xl border border-[#E6ECE3] px-3">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-semibold text-[#496257]"><Settings2 aria-hidden="true" className="size-4 shrink-0" /> Tetapan akaun lain</summary>
        <div className="grid gap-2 border-t border-[#E6ECE3] py-2">
          <Button type="button" variant="outline" onClick={() => setAccountAction("unlink")} className={neutralAction}><UserMinus aria-hidden="true" className="size-4 shrink-0" /> Putuskan pautan</Button>
          <Button type="button" variant="outline" onClick={() => setAccountAction("delete")} className={actionClass + " border-rose-200 text-rose-800 hover:bg-rose-50"}><Trash2 aria-hidden="true" className="size-4 shrink-0" /> Padam profil</Button>
        </div>
      </details>

      <ChildCredentialManager open={credentialsOpen} onOpenChange={setCredentialsOpen} child={child} onCredentialsUpdated={onDataUpdated} />
      <AlertDialog open={Boolean(accountAction)} onOpenChange={(isOpen) => { if (!isOpen && !working) setAccountAction(""); }}>
        <AlertDialogContent className="rounded-2xl border-[#DEE3D8] bg-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-heading">{deleting ? "Padam profil anak?" : "Putuskan pautan anak?"}</AlertDialogTitle>
            <AlertDialogDescription className="text-sm leading-relaxed">
              {deleting ? <>Ini memadamkan profil <strong>{name}</strong> dan data pembelajarannya. Tindakan ini tidak boleh diundur.</> : <>Akaun <strong>{name}</strong> dan rekod belajarnya kekal, tetapi profilnya tidak lagi dipautkan kepada akaun anda.</>}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={working} className="min-h-11 rounded-xl">Batal</AlertDialogCancel>
            <Button type="button" disabled={working} onClick={confirmAccountAction} className={`min-h-11 rounded-xl text-white ${deleting ? "bg-rose-700 hover:bg-rose-800" : "bg-[#164532] hover:bg-[#225740]"}`}>
              {working ? "Sedang diproses…" : deleting ? "Ya, padam profil" : "Ya, putuskan pautan"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </article>
  );
}

export default function MyChildrenPage() {
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const loadChildren = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const response = await base44.functions.invoke("fetchParentChildren");
      const data = response?.data ?? response;
      if (data?.success !== true || !Array.isArray(data.children)) throw new Error("Senarai anak tidak tersedia.");
      const profiles = data.children;
      setChildren(profiles.filter((child) => child.id !== "demo_student_user_2026"));
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadChildren(); return onPortalRefresh(loadChildren); }, [loadChildren]);

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-3 py-4 sm:space-y-6 sm:px-6">
      <header className="relative isolate overflow-hidden rounded-[1.75rem] border border-[#35634D] bg-[radial-gradient(ellipse_at_90%_5%,#397453_0%,transparent_60%),linear-gradient(130deg,#0D3024,#19533B)] p-5 text-white shadow-sm sm:p-7">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 opacity-20 [background-image:radial-gradient(#EBDD9F_1px,transparent_1px)] [background-size:16px_16px] [mask-image:linear-gradient(110deg,transparent_20%,#000)]" />
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.16em] text-[#FFE3A1]">Portal Ibu Bapa</p>
            <h1 className="mt-1 font-heading text-3xl font-extrabold tracking-tight text-[#FFF9E9]">Anak Saya</h1>
            <p className="mt-2 max-w-prose text-sm leading-relaxed text-[#E6F4E9] sm:text-base">Urus profil dan PIN murid, lihat rekod belajar atau masuk Mod Anak.</p>
          </div>
          <Button type="button" onClick={() => setAddModalOpen(true)} className="min-h-11 gap-2 rounded-xl bg-[#FFDC8D] px-4 text-sm font-bold text-[#412C10] hover:bg-[#FFEABD]">
            <UserPlus aria-hidden="true" className="size-4" /> Tambah Anak
          </Button>
        </div>
      </header>
      <AddChildModal open={addModalOpen} onOpenChange={setAddModalOpen} onChildAdded={loadChildren} />
      {loading ? <div role="status" className="flex min-h-28 items-center justify-center gap-2 rounded-2xl border border-[#DAE6DA] bg-white p-5 text-sm font-semibold text-[#39574A]"><Loader2 aria-hidden="true" className="size-5 animate-spin motion-reduce:animate-none" /> Memuatkan profil anak…</div>
        : loadError ? <div role="alert" className="space-y-3 rounded-2xl border border-[#DAE6DA] bg-white p-5 text-sm font-semibold text-[#39574A]">
          <p>Senarai anak tidak dapat dimuatkan.</p><Button type="button" variant="outline" onClick={loadChildren} className={neutralAction + " sm:w-auto"}>Cuba lagi</Button>
        </div> : children.length === 0 ? (
          <section className="rounded-[1.6rem] border border-dashed border-[#C8DBCD] bg-white p-6 text-center sm:p-9">
            <Users aria-hidden="true" className="mx-auto mb-3 size-7 text-[#2E6A4C]" />
            <h2 className="font-heading text-lg font-bold text-[#122D21]">Belum ada profil anak</h2>
            <p className="mt-1 text-sm text-[#496257]">Tambah profil anak untuk mula mengurus pembelajaran mereka.</p>
          </section>
        ) : <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">{children.map((child) => <ChildCard key={child.id} child={child} onDataUpdated={loadChildren} />)}</div>}
    </div>
  );
}
