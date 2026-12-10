import React, { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { ArrowRight, Check, X, Coins, Clock, Loader2, ClipboardCheck, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { Link } from "react-router-dom";
import { base44RecordTime, malaysiaRecordDateTime } from "@/lib/recordTime.mjs";
import { loadChildrenWithStats, getChildDisplayName } from "@/lib/childUtils";

export default function ParentApprovals() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(null);
  const [messages, setMessages] = useState({});
  const [filter, setFilter] = useState("pending");
  const [loadWarning, setLoadWarning] = useState("");
  const { toast } = useToast();

  // Memuatkan data permintaan ganjaran daripada akaun anak-anak yang terpaut
  const loadData = useCallback(async () => {
    setLoadWarning("");
    setLoading(true);
    try {
      let partial = false;
      // Load all linked children using the multi-strategy utility
      const kids = await loadChildrenWithStats();

      if (kids.length > 0) {
        const requestsArrays = await Promise.all(
          kids.map(async (child) => {
            try {
              const friendlyName = getChildDisplayName(child);
              const reqs = await base44.entities.RewardRequest.filter({ student_id: child.id }, "-created_date", 20);
              
              return reqs.map(r => ({
                ...r,
                _student_name: friendlyName
              }));
            } catch (err) {
              console.error("Gagal memuatkan sebahagian permintaan ganjaran:", err);
              partial = true;
              return [];
            }
          })
        );
        
        const allReqs = requestsArrays.flat();
        allReqs.sort((a, b) => (base44RecordTime(b.created_date) ?? 0) - (base44RecordTime(a.created_date) ?? 0));
        setRequests(allReqs);
        if (partial) setLoadWarning("Sebahagian permintaan tidak dapat dimuatkan. Cuba muat semula.");
      } else {
        setRequests([]);
      }
    } catch (err) {
      console.error("Ralat memuatkan log kelulusan:", err);
      setLoadWarning("Permintaan tidak dapat dimuatkan. Cuba muat semula.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { 
    loadData(); 
  }, [loadData]);

  // Mengendalikan keputusan ibu bapa (lulus atau tolak)
  const handleDecision = async (req, decision) => {
    if (!req || req.status !== "pending") return;
    setProcessing(req.id);
    try {
      if (decision === "approved") {
        const wallets = await base44.entities.Wallet.filter({ student_id: req.student_id });
        const walletBalance = wallets?.[0]?.balance || 0;
        if (wallets.length > 0 && walletBalance < req.coin_cost) {
          toast({
            title: "Baki Syiling Tidak Mencukupi",
            description: `Baki semasa ${req._student_name || "pelajar"} (${walletBalance}) kurang daripada ${req.coin_cost} syiling.`,
            variant: "destructive"
          });
          setProcessing(null);
          return;
        }
        if (wallets.length > 0) {
          const newBalance = Math.max(0, walletBalance - req.coin_cost);
          await base44.entities.Wallet.update(wallets[0].id, { balance: newBalance });
        }

        await base44.entities.CoinTransaction.create({
          student_id: req.student_id,
          type: "spend",
          amount: req.coin_cost,
          reason: `Ganjaran diluluskan: ${req.reward_title}`,
          reference_id: req.id,
        });
      }

      await base44.entities.RewardRequest.update(req.id, {
        status: decision,
        parent_response_message: messages[req.id] || "",
      });

      await base44.entities.Notification.create({
        user_id: req.student_id,
        title: decision === "approved" ? "Ganjaran Diluluskan! 🎉" : "Ganjaran Ditolak 📋",
        message: decision === "approved"
          ? `Tuntutan anda untuk "${req.reward_title}" telah diluluskan! ${req.coin_cost} koin telah ditolak.`
          : `Tuntutan anda untuk "${req.reward_title}" telah ditolak.${messages[req.id] ? ` Nota: ${messages[req.id]}` : ""}`,
        type: decision === "approved" ? "reward_approved" : "reward_rejected",
        reference_id: req.id,
      });

      toast({ 
        title: decision === "approved" ? "Permintaan diluluskan" : "Permintaan ditolak",
        ...(decision === "approved" ? { description: "Berikan hadiah kepada anak secara berasingan." } : {}),
        variant: decision === "approved" ? "default" : "destructive"
      });
      
      setMessages(prev => { const copy = { ...prev }; delete copy[req.id]; return copy; });
      await loadData();
    } catch (err) {
      console.error("Ralat pemprosesan transaksi:", err);
      toast({ 
        title: "Ralat Transaksi", 
        description: "Gagal menyimpan keputusan tuntutan.", 
        variant: "destructive" 
      });
    } finally {
      setProcessing(null);
    }
  };

  const groups = {
    pending: requests.filter(r => r.status === "pending"),
    approved: requests.filter(r => r.status === "approved"),
    rejected: requests.filter(r => r.status === "rejected" || r.status === "declined"),
  };
  const labels = { pending: "Menunggu", approved: "Diluluskan", rejected: "Ditolak" };
  const empty = { pending: "Tiada permintaan menunggu", approved: "Belum ada kelulusan", rejected: "Tiada permintaan ditolak" };

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-12 text-[#10261F]">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#163D30] to-[#245C44] p-5 text-white shadow-sm sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-sm font-semibold text-[#F4D78B]"><ClipboardCheck className="size-4" aria-hidden="true" /> Ganjaran keluarga</p>
            <h1 className="mt-2 font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">Kelulusan Ganjaran</h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#D8E8DF]">Semak permintaan anak. Kelulusan tidak bermakna hadiah sudah diterima.</p>
          </div>
          <Link to="/parent/rewards" className="inline-flex min-h-11 w-fit shrink-0 items-center gap-2 rounded-xl bg-white/10 px-4 text-sm font-semibold text-white ring-1 ring-inset ring-white/30 hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
            Urus Ganjaran <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
      {loadWarning && <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
        <span className="flex items-center gap-2"><AlertCircle className="size-4 shrink-0" aria-hidden="true" />{loadWarning}</span><Button type="button" variant="outline" disabled={loading} onClick={loadData} className="min-h-11 border-amber-300 bg-white">Muat semula</Button>
      </div>}
      <section aria-labelledby="approval-list" className="space-y-4">
        <div>
          <h2 id="approval-list" className="font-heading text-lg font-bold">Permintaan anak</h2>
          <p className="mt-1 text-sm text-[#4D6258]">Pilih status untuk semak keputusan dan catatan.</p>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Tapis permintaan mengikut status">
          {Object.entries(labels).map(([key, label]) => (
            <Button type="button" key={key} variant="outline" aria-pressed={filter === key} onClick={() => setFilter(key)} className={`min-h-11 gap-2 rounded-xl px-3 ${filter === key ? "border-[#1D4C39] bg-[#1D4C39] text-white hover:bg-[#163D30] hover:text-white" : "border-[#D9E3DA] bg-white text-[#204D3B] hover:bg-[#F1F6F0]"}`}>
              {label}<span className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${filter === key ? "bg-white/20" : "bg-[#E9F1E9]"}`}>{loading ? "…" : groups[key].length}</span>
            </Button>
          ))}
        </div>
        {loading ? <p role="status" className="flex items-center gap-2 rounded-2xl border border-[#D9E3DA] bg-white p-5 text-sm"><Loader2 className="size-4 animate-spin" aria-hidden="true" /> Memuatkan permintaan…</p>
          : groups[filter].length === 0 ? !loadWarning && (
            <div className="rounded-2xl border border-[#D9E3DA] bg-white p-6 text-center">
              <Clock className="mx-auto mb-2 size-6 text-[#347153]" aria-hidden="true" />
              <h3 className="font-heading font-bold">{empty[filter]}</h3>
              <p className="mx-auto mt-1 max-w-sm text-sm text-[#4D6258]">{filter === "pending" ? "Permintaan baharu akan muncul di sini apabila anak memilih hadiah." : "Keputusan yang telah dibuat akan muncul di sini."}</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {groups[filter].map(req => (
                <article key={req.id} className="flex min-w-0 flex-col gap-4 rounded-2xl border border-[#D9E3DA] bg-white p-4 shadow-sm sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${filter === "pending" ? "bg-amber-50 text-amber-900" : filter === "approved" ? "bg-emerald-50 text-emerald-900" : "bg-rose-50 text-rose-800"}`}>{labels[filter]}</span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F8EED3] px-2.5 py-1 text-xs font-bold text-[#68481A]"><Coins className="size-3.5" aria-hidden="true" /> {req.coin_cost} syiling</span>
                  </div>
                  <div>
                    <h3 className="break-words font-heading text-lg font-bold">{req.reward_title}</h3>
                    <p className="mt-1 break-words text-sm text-[#4D6258]">{req._student_name}</p>
                    <p className="mt-1 text-xs text-[#53665D]">{malaysiaRecordDateTime(req.created_date) ?? "Masa permintaan tidak direkodkan"}</p>
                  </div>
                  {filter === "pending" ? <>
                    <div>
                      <label htmlFor={`reward-note-${req.id}`} className="mb-1 block text-sm font-medium">Catatan kepada anak (pilihan)</label>
                      <Textarea id={`reward-note-${req.id}`} placeholder="Tulis mesej ringkas" value={messages[req.id] || ""} onChange={e => setMessages(m => ({ ...m, [req.id]: e.target.value }))} rows={2} disabled={processing !== null} className="min-h-16 rounded-xl border-[#D9E3DA] bg-[#F8FAF7] text-sm" />
                    </div>
                    <div className="flex flex-wrap gap-2 border-t border-[#E7EDE6] pt-3">
                      <Button type="button" disabled={processing !== null} onClick={() => handleDecision(req, "approved")} className="min-h-11 flex-1 gap-2 rounded-xl bg-[#1D4C39] hover:bg-[#163D30]">
                        {processing === req.id ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Check className="size-4" aria-hidden="true" />} Luluskan
                      </Button>
                      <Button type="button" variant="outline" disabled={processing !== null} onClick={() => handleDecision(req, "rejected")} className="min-h-11 flex-1 gap-2 rounded-xl border-[#D9E3DA] text-[#793944]"><X className="size-4" aria-hidden="true" /> Tolak</Button>
                    </div>
                  </> : <>
                    {req.parent_response_message && <p className="break-words rounded-xl bg-[#F5F8F3] p-3 text-sm text-[#365449]">{req.parent_response_message}</p>}
                    {filter === "approved" && <p className="mt-auto border-t border-[#E7EDE6] pt-3 text-sm text-[#4D6258]">Penerimaan hadiah tidak direkodkan di sini.</p>}
                  </>}
                </article>
              ))}
            </div>
          )}
      </section>
    </div>
  );
}
