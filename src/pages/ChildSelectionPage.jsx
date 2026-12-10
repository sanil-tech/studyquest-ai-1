import { childSetupIssue } from "@/lib/childOnboarding.mjs";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, ChevronRight, KeyRound, Loader2, ShieldCheck, UserPlus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { getChildDisplayName } from "@/lib/childUtils";
import { useViewMode } from "@/lib/ViewModeContext";
import StudentPortrait from "@/components/avatar/StudentPortrait";
import AddChildModal from "@/components/parent/AddChildModal";
import { base44 } from "@/api/base44Client";
import { requestPortalChildSession } from "@/lib/portalChildSession.mjs";

function ChildSelectionCard({ child, onSelect }) {
  const displayName = getChildDisplayName(child);
  const missing = childSetupIssue(child);
  if (missing) return <Link to={"/parent/children/" + encodeURIComponent(child.id) + "?complete=" + missing}
    className="flex min-h-14 items-center gap-3 rounded-2xl border bg-white p-4">
    <StudentPortrait profile={child} />
    <span><span className="block font-bold">{displayName}</span><span className="text-sm">Lengkapkan Profil</span></span>
  </Link>;
  return (
    <button
      type="button"
      onClick={() => onSelect(child)}
      className="group flex w-full min-w-0 items-center gap-3 rounded-2xl border border-border bg-card p-4 text-left shadow-sm transition-colors hover:border-primary/60 hover:bg-emerald-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:gap-4"
    >
      <StudentPortrait profile={child} className="size-14 rounded-xl border border-emerald-100 text-2xl" />
      <span className="min-w-0 flex-1">
        <span className="block break-words font-heading text-lg font-bold leading-snug">{displayName}</span>
        {child.full_name && child.full_name !== displayName && (
          <span className="block break-words text-sm text-muted-foreground">{child.full_name}</span>
        )}
        <span className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-primary"><KeyRound aria-hidden="true" className="h-3.5 w-3.5" /> Masukkan PIN</span>
      </span>
      <ChevronRight aria-hidden="true" className="h-5 w-5 shrink-0 text-primary" />
    </button>
  );
}

function PinEntryDialog({ child, onClose, onSuccess }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [verifying, setVerifying] = useState(false);
  const verifyingRef = useRef(false);
  const pinRef = useRef(null);

  const handleVerify = async (event) => {
    event.preventDefault();
    if (verifyingRef.current || !/^\d{4,6}$/.test(pin)) return;
    verifyingRef.current = true;
    setError("");
    setVerifying(true);
    try {
      const sessionToken = await requestPortalChildSession(
        (name, payload) => base44.functions.invoke(name, payload),
        child,
        pin,
      );
      onSuccess(sessionToken);
    } catch (err) {
      setError(err.message || "Mod Murid belum dapat dibuka. Sila cuba lagi.");
      setPin("");
    } finally {
      verifyingRef.current = false;
      setVerifying(false);
    }
  };

  useEffect(() => {
    if (error && !verifying) pinRef.current?.focus();
  }, [error, verifying]);

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !verifyingRef.current) onClose(); }}>
      <DialogContent
        className="max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-md overflow-y-auto rounded-3xl border-border bg-card p-5 sm:p-7"
        onOpenAutoFocus={(event) => { event.preventDefault(); pinRef.current?.focus(); }}
        onEscapeKeyDown={(event) => { if (verifyingRef.current) event.preventDefault(); }}
        onInteractOutside={(event) => { if (verifyingRef.current) event.preventDefault(); }}
      >
        <div className="space-y-2 pr-6">
          <StudentPortrait profile={child} className="size-11 rounded-2xl text-xl" />
          <DialogTitle className="break-words font-heading text-2xl">PIN Murid: {getChildDisplayName(child)}</DialogTitle>
          <DialogDescription className="text-sm leading-relaxed">Masukkan PIN Murid untuk profil ini. PIN Penjaga digunakan apabila kembali ke Portal Ibu Bapa.</DialogDescription>
        </div>
        <form onSubmit={handleVerify} className="space-y-3">
          <div>
            <label htmlFor="portal-child-pin" className="mb-1.5 block text-sm font-semibold">PIN Murid</label>
            <input
              ref={pinRef}
              id="portal-child-pin"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              maxLength={6}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "portal-child-pin-hint portal-child-pin-error" : "portal-child-pin-hint"}
              disabled={verifying}
              value={pin}
              onChange={(event) => { setPin(event.target.value.replace(/\D/g, "").slice(0, 6)); if (error) setError(""); }}
              className="min-h-12 w-full rounded-xl border border-input bg-background px-4 text-center text-lg font-semibold tracking-[0.3em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <p id="portal-child-pin-hint" className="mt-1.5 text-sm text-muted-foreground">Masukkan 4 hingga 6 digit.</p>
          </div>
          {error && <p id="portal-child-pin-error" role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-800">{error}</p>}
          <Button type="submit" disabled={verifying || pin.length < 4} className="min-h-12 w-full rounded-xl text-sm font-semibold">
            {verifying ? <><Loader2 aria-hidden="true" className="mr-2 h-4 w-4 animate-spin motion-reduce:animate-none" /> Mengesahkan PIN…</> : "Mula Belajar"}
          </Button>
          <div className="flex flex-wrap items-center justify-between gap-x-4">
            <Button type="button" variant="ghost" disabled={verifying} onClick={onClose} className="min-h-11 px-2">Batal</Button>
            {!verifying && <Link to={"/parent/children/" + encodeURIComponent(child.id)} className="inline-flex min-h-11 items-center px-2 text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Bantuan PIN</Link>}
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function ChildSelectionPage() {
  const { enterChildMode } = useViewMode();
  const location = useLocation();
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [selectedChild, setSelectedChild] = useState(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const requestVersion = useRef(0);
  const requestedSelection = useRef(null);
  const rosterHeading = useRef(null);

  const loadChildren = useCallback(async () => {
    const version = ++requestVersion.current;
    setLoading(true);
    setLoadError(false);
    try {
      const response = await base44.functions.invoke("fetchParentChildren");
      const result = response?.data ?? response;
      if (result?.success !== true || !Array.isArray(result.children)) throw new Error("Senarai profil tidak tersedia");
      if (requestVersion.current !== version) return;
      setChildren(result.children.filter((child) => child?.id).map((child) => ({
        id: child.id,
        nickname: child.nickname,
        full_name: child.full_name,
        username: child.username,
        student_id: child.student_id,
        profile_picture_url: child.profile_picture_url,
        selected_creature: child.selected_creature,
        selected_avatar: child.selected_avatar,
        avatar_emoji: child.avatar_emoji,
        education_level: child.education_level,
        pin_ready: child.pin_ready,
        realProgress: { total_xp: child.realProgress?.total_xp },
      })));
    } catch {
      if (requestVersion.current !== version) return;
      setChildren([]);
      setLoadError(true);
    } finally {
      if (requestVersion.current === version) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadChildren();
    return () => { requestVersion.current += 1; };
  }, [loadChildren]);

  const requestedChildId = location.state?.requestedChildId;
  useEffect(() => {
    if (!requestedChildId || loading || loadError) return;
    const requestKey = location.key + ":" + requestedChildId;
    if (requestedSelection.current === requestKey) return;
    requestedSelection.current = requestKey;
    const child = children.find((profile) => profile.id === requestedChildId);
    if (child && !childSetupIssue(child)) setSelectedChild(child);
  }, [requestedChildId, location.key, loading, loadError, children]);

  const handlePinSuccess = (sessionToken) => {
    if (!selectedChild || !sessionToken) return;
    setSelectedChild(null);
    enterChildMode(selectedChild, sessionToken);
  };

  const closePin = () => {
    setSelectedChild(null);
    rosterHeading.current?.focus();
  };

  return (
    <main className="min-h-screen bg-background px-4 py-5 text-foreground sm:px-6 sm:py-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <Link to="/parent" className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-primary hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <ArrowLeft aria-hidden="true" className="h-4 w-4" /> Portal Ibu Bapa
        </Link>
        <header className="rounded-3xl bg-primary p-5 text-primary-foreground shadow-sm sm:p-8">
          <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1.5 text-sm font-semibold text-amber-900"><ShieldCheck aria-hidden="true" className="h-4 w-4" /> Akses keluarga</span>
          <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">Buka Mod Murid</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-primary-foreground/90 sm:text-base">Pilih profil anak, kemudian masukkan PIN Murid untuk membuka ruang pembelajarannya.</p>
        </header>
        <section aria-labelledby="child-roster-heading" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="child-roster-heading" ref={rosterHeading} tabIndex={-1} className="font-heading text-xl font-bold">Pilih profil anak</h2>
            {!loading && !loadError && children.length > 0 && (
              <Button variant="outline" onClick={() => setAddModalOpen(true)} className="min-h-11 rounded-xl">
                <UserPlus aria-hidden="true" className="mr-2 h-4 w-4" /> Tambah anak
              </Button>
            )}
          </div>
          {loading ? (
            <p role="status" className="flex items-center gap-2 rounded-2xl border border-border bg-card p-5 text-sm text-muted-foreground"><Loader2 aria-hidden="true" className="h-4 w-4 animate-spin motion-reduce:animate-none" /> Memuatkan profil anak…</p>
          ) : loadError ? (
            <div className="rounded-2xl border border-border bg-card p-5">
              <p role="alert" className="text-sm font-medium">Senarai profil anak belum dapat dimuatkan.</p>
              <Button variant="outline" onClick={loadChildren} className="mt-3 min-h-11 rounded-xl">Cuba lagi</Button>
            </div>
          ) : children.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-card p-6 text-center sm:p-8">
              <Users aria-hidden="true" className="mx-auto mb-3 h-7 w-7 text-primary" />
              <h3 className="font-heading text-lg font-bold">Belum ada profil anak</h3>
              <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">Tambah profil anak terlebih dahulu untuk membuka Mod Murid.</p>
              <Button onClick={() => setAddModalOpen(true)} className="mt-4 min-h-11 rounded-xl"><UserPlus aria-hidden="true" className="mr-2 h-4 w-4" /> Tambah anak</Button>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {children.map((child) => (
                <li key={child.id} className="min-w-0"><ChildSelectionCard child={child} onSelect={setSelectedChild} /></li>
              ))}
            </ul>
          )}
        </section>

        <AddChildModal open={addModalOpen} onOpenChange={setAddModalOpen} onChildAdded={loadChildren} />
        {selectedChild && <PinEntryDialog key={selectedChild.id} child={selectedChild} onClose={closePin} onSuccess={handlePinSuccess} />}
      </div>
    </main>
  );
}
