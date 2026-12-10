import React, { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { Crown, Loader2, CreditCard, Users, Calendar, AlertCircle, ArrowUpRight, ChevronDown, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { useViewMode } from "@/lib/ViewModeContext";

const billingHelp = [
  ["Di mana saya boleh melihat sejarah bil?", "Jika anda melanggan, pilih Urus Langganan untuk membuka portal Stripe. Di sana anda boleh melihat sejarah bil, mengurus kaedah pembayaran dan menyemak butiran pembatalan."],
  ["Bagaimana saya menyemak akses anak?", "Bahagian Anak yang dipautkan menunjukkan profil yang dipautkan kepada akaun ini. Urus profil anak dari menu Urus Anak."],
  ["Bagaimana pembayaran diproses?", "Pembayaran dan maklumat kad diuruskan melalui Stripe."],
];

const dateFormat = new Intl.DateTimeFormat("ms-MY", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kuala_Lumpur" });

export default function ParentBilling() {
  const { toast } = useToast();
  const { isChildMode } = useViewMode();
  const [user, setUser] = useState(null);
  const [children, setChildren] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [portalLoading, setPortalLoading] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(false);
    setChildren(null);
    try {
      const me = await base44.auth.me();
      if (!me?.id) throw new Error("Sesi akaun diperlukan.");
      setUser(me);
      const res = await base44.functions.invoke("fetchParentChildren").catch(() => null);
      const payload = res?.data ?? res;
      if (payload?.success && Array.isArray(payload.children)) setChildren(payload.children);
    } catch {
      setUser(null);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadData(); }, [loadData]);

  const isPremium = user?.subscription_tier === "premium";
  const isInIframe = typeof window !== "undefined" && window.self !== window.top;
  const blocked = isChildMode || isInIframe;

  const handleManageSubscription = async () => {
    if (blocked || !user?.email || portalLoading) return;
    setPortalLoading(true);
    try {
      const res = await base44.functions.invoke("createBillingPortalSession", {
        email: user.email,
        origin: window.location.origin,
        child_mode_active: Boolean(isChildMode),
      });
      const payload = res?.data ?? res;
      if (payload?.url) {
        window.location.href = payload.url;
        return;
      }
      toast({ title: "Portal bil tidak tersedia", description: payload?.error || "Sila cuba lagi.", variant: "destructive" });
    } catch {
      toast({ title: "Portal bil tidak dapat dibuka", description: "Sila cuba lagi.", variant: "destructive" });
    } finally {
      setPortalLoading(false);
    }
  };

  if (loading) return <div className="py-16 text-center text-sm font-semibold text-[#365846]" role="status">Memuatkan langganan…</div>;
  const expires = user?.premium_expires_at && new Date(user.premium_expires_at);
  const expiryDate = expires && Number.isFinite(expires.getTime()) ? dateFormat.format(expires) : null;

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-8 text-[#10261F]">
      <header className="space-y-1">
        <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#346A53]">Tetapan akaun</p>
        <h1 className="font-heading text-2xl font-extrabold tracking-tight sm:text-4xl">Langganan &amp; Bil</h1>
        <p className="text-sm leading-relaxed text-[#425B50] sm:text-base">Semak pelan semasa dan urus bil akaun penjaga.</p>
      </header>
      {error ? (
        <section className="rounded-2xl border border-[#E3CCA0] bg-[#FFF8E7] p-4 sm:p-5" aria-labelledby="billing-error">
          <h2 id="billing-error" className="font-heading text-lg font-bold">Langganan belum dapat dimuatkan</h2>
          <p className="mt-1 text-sm text-[#5F4C25]">Pelan semasa belum dapat disahkan. Cuba muat semula.</p>
          <Button type="button" onClick={loadData} className="mt-3 min-h-11 bg-[#164735] text-white hover:bg-[#235A44]">Cuba Lagi</Button>
        </section>
      ) : (
        <>
          <section aria-labelledby="plan-title" className="rounded-[1.65rem] border border-[#315843] bg-[radial-gradient(ellipse_at_top_right,#3E694B_0%,#164535_47%,#102F24_100%)] p-5 text-[#FFF9E9] shadow-sm sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="mb-3 flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.13em] text-[#FFDF93]">
                  {isPremium ? <Crown aria-hidden="true" className="size-4" /> : <Shield aria-hidden="true" className="size-4" />}
                  Pelan semasa
                </div>
                <h2 id="plan-title" className="font-heading text-2xl font-extrabold sm:text-3xl">{isPremium ? "StudyQuest Premium" : "Pelan Percuma"}</h2>
                <p className="mt-1 text-sm leading-relaxed text-[#E2EFE3] sm:text-base">{isPremium ? "Lihat butiran bil atau urus langganan melalui portal Stripe." : "Tiada langganan Premium direkodkan pada akaun ini."}</p>
                {isPremium && expiryDate && <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-[#FFDF93]"><Calendar aria-hidden="true" className="size-4" /> Akses direkodkan hingga {expiryDate}</p>}
              </div>
              {isPremium ? (
                <Button type="button" onClick={handleManageSubscription} disabled={blocked || portalLoading || !user?.email} className="min-h-11 w-full gap-2 rounded-xl bg-[#FFDD90] font-bold text-[#3C290D] hover:bg-[#FFEBB8] sm:w-auto">
                  {portalLoading ? <Loader2 aria-hidden="true" className="size-4 animate-spin" /> : <CreditCard aria-hidden="true" className="size-4" />}
                  {portalLoading ? "Membuka Portal Bil…" : "Urus Langganan"}
                </Button>
              ) : !blocked && (
                <Link to="/premium" className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#FFDD90] px-4 text-sm font-bold text-[#3C290D] hover:bg-[#FFEBB8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFEBB8] sm:w-auto">
                  Lihat Pilihan Premium <ArrowUpRight aria-hidden="true" className="size-4" />
                </Link>
              )}
            </div>
            {(blocked || (isPremium && !user?.email)) && <p className="mt-4 flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 p-3 text-sm leading-relaxed text-[#FFE4A4]"><AlertCircle aria-hidden="true" className="size-4 shrink-0" />{isChildMode ? "Kembali ke Mod Ibu Bapa untuk mengurus langganan." : isInIframe ? "Untuk mengurus langganan, buka StudyQuest pada tab sendiri." : "E-mel akaun diperlukan untuk membuka portal bil."}</p>}
          </section>

          <section className="space-y-3" aria-labelledby="billing-children">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="billing-children" className="flex items-center gap-2 font-heading text-lg font-extrabold"><Users aria-hidden="true" className="size-4 text-[#286248]" /> Anak yang dipautkan</h2>
              <Link to="/parent/children" className="inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-bold text-[#235541] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#186C54]">Urus Anak</Link>
            </div>
            {children === null ? (
              <p className="rounded-2xl border border-[#D6E3D7] bg-white p-4 text-sm text-[#425B50]">Senarai anak belum dapat dimuatkan. Pilih Urus Anak untuk menyemaknya.</p>
            ) : children.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-[#C9D9CB] bg-white p-4 text-sm text-[#425B50]">Belum ada anak dipautkan kepada akaun ini.</p>
            ) : (
              <ul className="divide-y divide-[#E4EDE4] rounded-2xl border border-[#D6E3D7] bg-white">
                {children.map(child => (
                  <li key={child.id} className="flex items-center gap-3 p-4">
                    <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#EAF3E8] text-lg">{child.selected_avatar || child.avatar_emoji || "🧒"}</span>
                    <div className="min-w-0">
                      <p className="break-words font-bold text-[#183B2C]">{child.nickname || child.full_name || "Anak"}</p>
                      <p className="text-sm text-[#425B50]">{child.education_level || child.school_year || "Pelajar StudyQuest"}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}

      <section aria-labelledby="billing-help" className="rounded-2xl border border-[#D6E3D7] bg-white px-3 py-2 shadow-sm sm:px-5">
        <h2 id="billing-help" className="px-2 pb-2 pt-3 font-heading text-lg font-extrabold">Soalan lazim tentang bil</h2>
        {billingHelp.map(([title, detail]) => (
          <details key={title} className="group border-t border-[#E4EDE4]">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-2 py-3 text-sm font-bold marker:hidden hover:bg-[#F0F6EE] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#186C54] [&::-webkit-details-marker]:hidden">
              {title}<ChevronDown aria-hidden="true" className="size-4 shrink-0 text-[#356653] group-open:rotate-180" />
            </summary>
            <p className="px-2 pb-3 text-sm leading-relaxed text-[#425B50]">{detail}</p>
          </details>
        ))}
      </section>
    </div>
  );
}
