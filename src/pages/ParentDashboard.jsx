import StudentPortrait from "@/components/avatar/StudentPortrait";
import { familyPortal, onPortalRefresh } from "@/lib/familyPortal";
import React, { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { childSetupIssue } from "@/lib/childOnboarding.mjs";
import { ArrowUpRight, BookOpen, CheckSquare, Clock, Compass, Gift, Lightbulb, Lock, UserPlus, Users } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useViewMode } from "@/lib/ViewModeContext";
import { getChildDisplayName, getStudentEducationLevel } from "@/lib/childUtils";
import { malaysiaRecordDateTime } from "@/lib/recordTime.mjs";
import { studentStudyHistory } from "@/lib/studentStudyHistory.mjs";
import AddChildModal from "@/components/parent/AddChildModal";

const card = "rounded-[1.35rem] border border-[#DCE8DE] bg-white shadow-[0_2px_8px_#133E3008]";
const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#237858]";
const primary = `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#174734] px-4 py-2 text-sm font-extrabold text-white hover:bg-[#225941] ${focus}`;
const secondary = `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#D7E5D9] bg-white px-4 py-2 text-sm font-bold text-[#254C3B] hover:bg-[#F0F6F0] ${focus}`;

function CompassArt() {
  return <div aria-hidden="true" className="relative hidden size-28 shrink-0 place-items-center sm:grid lg:size-36">
    <span className="absolute inset-0 rounded-full border border-[#F4DA9A]/30" />
    <span className="absolute inset-3 rounded-full border border-dashed border-[#F4DA9A]/45" />
    <span className="absolute size-2 rotate-45 rounded-sm bg-[#FFF0B8] -right-0.5 top-8" />
    <Compass strokeWidth={1.15} className="size-16 -rotate-12 text-[#FFE19A] drop-shadow-[0_4px_6px_#071B14] lg:size-[5.75rem]" />
  </div>;
}

function ActionLink({ icon: Icon, title, detail, to, pending = false }) {
  return <Link to={to} className={`group flex min-h-20 items-center gap-3 rounded-xl px-3 py-3 hover:bg-[#F2F7F2] ${focus}`}>
    <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${pending ? "bg-[#F7EAC8] text-[#745014]" : "bg-[#E9F3EC] text-[#285B46]"}`}>
      <Icon aria-hidden="true" className="size-5" />
    </span>
    <span className="min-w-0 flex-1">
      <span className="block font-heading text-sm font-extrabold text-[#17382A] sm:text-base">{title}</span>
      <span className="mt-0.5 block text-sm leading-relaxed text-[#4D685B]">{detail}</span>
    </span>
    <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-[#587F6A]" />
  </Link>;
}

export default function ParentDashboard() {
  const { user } = useAuth();
  const { enterChildMode, hasParentPin, openParentPinSetup } = useViewMode();
  const [children, setChildren] = useState([]);
  const [search, setSearch] = useSearchParams();
  const setupRequested = search.get("setup") === "child";
  const [selectedId, setSelectedId] = useState(null);
  const [load, setLoad] = useState("pending");
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [preview, setPreview] = useState(null);
  const [hasPending, setHasPending] = useState(false);

  const fetchChildren = useCallback(async (cancelled = () => false) => {
    try {
      setLoad("pending");
      const response = await base44.functions.invoke("fetchParentChildren");
      const result = response?.data ?? response;
      if (result?.success !== true || !Array.isArray(result.children)) throw new Error("children unavailable");
      if (cancelled()) return;
      const rows = result.children.filter(child => typeof child?.id === "string" && child.id && !child.id.startsWith("demo_"))
        .map(child => ({
          id: child.id, nickname: child.nickname, full_name: child.full_name,
          education_level: child.education_level, school_year: child.school_year,
          selected_avatar: child.selected_avatar, avatar_emoji: child.avatar_emoji,
          profile_picture_url: child.profile_picture_url, latestSession: child.latestSession,
          pin_ready: child.pin_ready,
        }));
      setChildren(rows);
      setSelectedId(previous => rows.some(child => child.id === previous) ? previous : rows[0]?.id ?? null);
      setLoad("ready");
    } catch {
      if (!cancelled()) setLoad("error");
    }
  }, []);

  useEffect(() => {
    let stopped = false;
    const refresh = () => fetchChildren(() => stopped);
    void refresh();
    const unsubscribe = onPortalRefresh(refresh);
    return () => { stopped = true; unsubscribe(); };
  }, [fetchChildren]);

  useEffect(() => {
    if (!selectedId) return;
    let stopped = false;
    setPreview(null);
    const currentId = selectedId;
    const refresh = () => base44.functions.invoke("getStudentDashboardPackage", { student_id: currentId })
      .then(response => {
        const result = response?.data ?? response;
        if (result?.success !== true || result.user?.id !== currentId) throw new Error("report unavailable");
        const activity = studentStudyHistory({
          completions: Array.isArray(result.completedLessons) ? result.completedLessons : [],
          sessions: Array.isArray(result.studySessions) ? result.studySessions : [],
          quizzes: Array.isArray(result.quizAttempts) ? result.quizAttempts : [],
        });
        if (!stopped) setPreview({ id: currentId, state: "ready", recent: activity[0] });
      })
      .catch(() => { if (!stopped) setPreview({ id: currentId, state: "error" }); });
    void refresh();
    const unsubscribe = onPortalRefresh(refresh);
    return () => { stopped = true; unsubscribe(); };
  }, [selectedId]);

  useEffect(() => {
    let stopped = false;
    setHasPending(false);
    if (load === "ready" && children.length) {
      familyPortal("list").then(({ requests }) => {
        if (!stopped) setHasPending(requests.some(r => r.status === "pending"));
      }).catch(() => {});
    }
    return () => { stopped = true; };
  }, [children, load]);

  useEffect(() => {
    if (!setupRequested || load !== "ready") return;
    if (children.length === 0) setAddModalOpen(true);
    setSearch(current => {
      const next = new URLSearchParams(current);
      next.delete("setup");
      return next;
    }, { replace:true });
  }, [setupRequested, load, children.length, setSearch]);

  const selectedChild = children.find(child => child.id === selectedId);\n  const missing = selectedChild ? childSetupIssue(selectedChild) : null;
  const childName = selectedChild ? getChildDisplayName(selectedChild) : "";
  const guardianName = (user?.nickname || user?.full_name || "").trim().split(/\s+/)[0];
  const grade = getStudentEducationLevel(selectedChild);
  const info = preview?.id === selectedId ? preview : null;
  const fallbackSession = selectedChild?.latestSession;
  const fallbackDate = malaysiaRecordDateTime(fallbackSession?.created_date);
  const recent = info?.recent ?? (fallbackDate ? { title: fallbackSession.topic_name || "Sesi belajar", label: "Sesi belajar", date: fallbackSession.created_date } : null);
  const recentDate = malaysiaRecordDateTime(recent?.date);
  const profilePath = selectedChild ? `/parent/children/${encodeURIComponent(selectedChild.id)}` : null;

  return <div className="space-y-5 pb-3 sm:space-y-7">
    <header className="relative isolate overflow-hidden rounded-[1.55rem] border border-[#2D5947] bg-[radial-gradient(ellipse_at_84%_5%,#386750,transparent_68%),linear-gradient(130deg,#102F24,#174C37)] p-5 text-white shadow-[0_12px_28px_#14372526] sm:px-8 sm:py-7">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 opacity-25 [background-image:radial-gradient(#F3D898_1px,transparent_1px)] [background-size:17px_17px] [mask-image:linear-gradient(100deg,transparent_26%,#000)]" />
      <div className="flex items-center justify-between gap-5">
        <div className="min-w-0">
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#FFE09D]">Ringkasan Keluarga</p>
          <h1 className="mt-2 break-words font-heading text-[clamp(1.65rem,4vw,2.65rem)] font-extrabold leading-tight text-[#FFF9E9]">
            {guardianName ? `Selamat datang, ${guardianName}.` : "Selamat datang ke Portal Ibu Bapa."}
          </h1>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-[#D4EADC] sm:text-base">Lihat apa yang anak belajar, urus profil dan semak ganjaran keluarga.</p>
        </div>
        <CompassArt />
      </div>
    </header>

    {load === "ready" && !hasParentPin && <aside className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8D7AD] bg-[#FFF7E5] p-3.5 sm:px-4" aria-label="Persediaan PIN Penjaga">
      <div className="flex min-w-0 items-start gap-2.5">
        <Lock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#795312]" />
        <div><p className="font-heading text-sm font-extrabold text-[#543B16]">Tetapkan PIN Penjaga</p>
          <p className="mt-0.5 text-sm text-[#624D2D]">PIN ini untuk kembali daripada Mod Murid, bukan untuk log masuk murid.</p></div>
      </div>
      <button type="button" onClick={openParentPinSetup} className={secondary}>Tetapkan PIN Penjaga</button>
    </aside>}

    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
      <section aria-labelledby="parent-children-title" className={card + " min-w-0 p-4 sm:p-6"}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="parent-children-title" className="flex items-center gap-2 font-heading text-xl font-extrabold text-[#15392C]"><Users aria-hidden="true" className="size-5" /> Anak Saya</h2>
          {load === "ready" && selectedChild && <Link to="/parent/children" className={secondary}>Urus Anak</Link>}
        </div>
        {load === "pending" ? <p role="status" className="mt-4 text-sm text-[#4D685B]">Memuatkan profil anak…</p> :
         load === "error" ? <div className="mt-4 space-y-2 rounded-2xl bg-[#F2F6F1] p-4">
          <p role="status" className="text-sm text-[#345448]">Profil anak belum dapat dimuatkan.</p>
          <button type="button" onClick={() => void fetchChildren()} className={secondary}>Cuba lagi</button>
        </div> : !selectedChild ? <div className="mt-4 space-y-3 rounded-2xl border border-dashed border-[#C8DCCC] bg-[#F3F8F4] p-4 sm:p-5">
          <h3 className="font-heading text-lg font-extrabold text-[#1C4938]">Belum ada profil anak</h3>
          <p className="max-w-sm text-sm leading-relaxed text-[#4A6659]">Tambah profil anak dan tetapkan PIN Murid untuk mula belajar.</p>
          <button type="button" onClick={() => setAddModalOpen(true)} className={primary}><UserPlus aria-hidden="true" className="size-4" /> Tambah Anak Pertama</button>
        </div> : <>
          {children.length > 1 && <div className="mt-4">
            <label htmlFor="dashboard-child" className="mb-1.5 block text-sm font-semibold text-[#385447]">Pilih anak</label>
            <select id="dashboard-child" value={selectedId || ""} onChange={event => setSelectedId(event.target.value)}
              className={`min-h-11 w-full rounded-xl border border-[#D7E5D9] bg-[#F7FAF7] px-3 text-sm font-semibold text-[#1C4938] ${focus}`}>
              {children.map(child => <option key={child.id} value={child.id}>{getChildDisplayName(child)}</option>)}
            </select>
          </div>}
          <div className="mt-4 rounded-2xl border border-[#E1EDE3] bg-[#F1F7F2] p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <StudentPortrait profile={selectedChild} className="size-14 rounded-2xl border border-[#D8E5D8] text-2xl" />
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#42715D]">{grade || "Profil pembelajaran"}</p>
                <h3 className="mt-1 break-words font-heading text-2xl font-extrabold text-[#183F30]">{childName}</h3>
              </div>
            </div>
            <div className="mt-4 flex items-start gap-2.5 border-t border-[#DCE9DD] pt-3">
              <Clock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#426A57]"/>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#355B49]">Aktiviti terkini</p>
                {recent ? <><p className="mt-0.5 break-words text-sm font-bold text-[#224536]">{recent.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#4F675C]">{recent.label}{recentDate ? ` · ${recentDate}` : ""}</p></>
                  : <p className="mt-0.5 text-sm text-[#4F675C]">{info?.state === "ready" ? "Belum ada rekod pembelajaran." : info?.state === "error" ? "Rekod tidak dapat dimuatkan dalam ringkasan." : "Menyemak rekod…"}</p>}
              </div>
            </div>
          </div>
          <div className="mt-4 grid gap-2 sm:flex sm:flex-wrap">
            <Link to={profilePath + "#laporan"} className={primary}><BookOpen aria-hidden="true" className="size-4" /> Lihat Laporan</Link>
            {missing ? <Link to={profilePath + "?complete=" + missing} className={secondary}>Lengkapkan Profil <ArrowUpRight aria-hidden="true" className="size-4" /></Link>
              : <button type="button" onClick={() => enterChildMode(selectedChild)} className={secondary}>Buka Mod Murid <ArrowUpRight aria-hidden="true" className="size-4" /></button>}
          </div>
        </>}
      </section>

      <section aria-labelledby="parent-action-title" className={card + " min-w-0 p-3 sm:p-5"}>
        <h2 id="parent-action-title" className="px-2 pb-2 pt-1 font-heading text-xl font-extrabold text-[#15392C]">Tindakan Penjaga</h2>
        <div className="divide-y divide-[#EBF1EB]">
          <ActionLink icon={CheckSquare} to="/parent/approvals" title="Kelulusan Ganjaran" pending={hasPending}
            detail={hasPending ? "Ada permintaan yang menunggu semakan." : "Semak permintaan hadiah anak."}/>
          <ActionLink icon={Gift} to="/parent/rewards" title="Ganjaran Keluarga" detail="Tetapkan hadiah dan nilai syiling."/>
          <ActionLink icon={Lightbulb} to="/parent/tips" title="Panduan Ibu Bapa" detail="Panduan ringkas untuk menyokong anak belajar."/>
        </div>
      </section>
    </div>
    <AddChildModal firstChild={children.length === 0} open={addModalOpen} onOpenChange={setAddModalOpen} onChildAdded={(child) => {
      if (child?.id) setSelectedId(child.id);
      void fetchChildren();
    }} />
  </div>;
}
