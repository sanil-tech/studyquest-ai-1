import React, { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { Check, X, Coins, Clock, Loader2, Sparkles, MessageCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import moment from "moment";
import { loadChildrenWithStats, getChildDisplayName } from "@/lib/childUtils";

export default function ParentApprovals() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(null);
  const [messages, setMessages] = useState({});
  const { toast } = useToast();

  // Memuatkan data permintaan ganjaran daripada akaun anak-anak yang terpaut
  const loadData = useCallback(async () => {
    try {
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
              console.error(`Mengabaikan pemuatan permintaan bagi ID ${child.id}:`, err);
              return [];
            }
          })
        );
        
        const allReqs = requestsArrays.flat();
        allReqs.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
        setRequests(allReqs);
      } else {
        setRequests([]);
      }
    } catch (err) {
      console.error("Ralat memuatkan log kelulusan:", err);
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
        title: decision === "approved" ? "Ganjaran berjaya diberikan! 🎁" : "Tuntutan telah ditolak.",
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

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <div className="w-10 h-10 border-4 border-[#D4E2DA] border-t-[#133E30] rounded-full animate-spin" />
        <p className="text-sm font-medium text-[#586D65]">Menyemak log kelulusan...</p>
      </div>
    );
  }

  const pending = requests.filter(r => r.status === "pending");
  const approved = requests.filter(r => r.status === "approved");
  const rejected = requests.filter(r => r.status === "rejected" || r.status === "declined");

  return (
    <div className="space-y-7 pb-12 max-w-5xl mx-auto px-1 text-[#10261F]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#DEE3D8] p-6 rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
        <div>
          <div className="flex items-center gap-1.5 mb-1 text-xs font-semibold uppercase tracking-wider text-[#133E30]">
            <Sparkles className="w-3.5 h-3.5" />
            Pusat Keputusan
          </div>
          <h1 className="text-2xl font-heading font-bold tracking-tight text-[#10261F]">Kelulusan Ganjaran</h1>
          <p className="text-[#586D65] text-sm mt-0.5">Semak, sahkan, atau beri ulasan pada hadiah yang dituntut oleh anak anda.</p>
        </div>
        
        <div className={`px-4 py-2.5 rounded-xl border font-semibold text-xs shrink-0 tabular-metric whitespace-nowrap ${
          pending.length > 0 ? "bg-amber-50 text-amber-800 border-amber-200" : "bg-[#F7F8F4] text-[#586D65] border-[#DEE3D8]"
        }`}>
          Baki {pending.length} Perlu Tindakan
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-base font-heading font-bold text-[#10261F] flex items-center gap-2">
          <Clock className="w-4 h-4 text-amber-600" /> Menunggu Semakan
        </h2>

        {pending.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)] max-w-md mx-auto">
            <Check className="w-9 h-9 text-[#133E30] bg-[#EDF4F0] p-2 rounded-full mx-auto mb-3" />
            <h3 className="font-heading font-bold text-[#10261F]">Peti Masuk Kosong Sepenuhnya</h3>
            <p className="text-[#586D65] text-xs px-6 mt-1">
              Tiada tuntutan tertangguh yang memerlukan pengesahan anda buat masa ini.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <AnimatePresence>
              {pending.map((req, i) => (
                <motion.div
                  key={req.id}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ delay: i * 0.04 }}
                  className="bg-white rounded-2xl p-5 border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)] flex flex-col justify-between hover:border-[#133E30]/40 transition-colors relative group"
                >
                  <div>
                    <div className="flex justify-between items-start mb-3 gap-2">
                      <div className="min-w-0">
                        <span className="text-xs font-semibold text-[#3C544B]">
                          {req._student_name}
                        </span>
                        <h3 className="font-heading font-bold text-[#10261F] text-base leading-tight mt-1 tracking-tight group-hover:text-[#133E30] transition-colors">
                          {req.reward_title}
                        </h3>
                      </div>
                      <span className="text-xs font-medium text-[#586D65] shrink-0">
                        {moment(req.created_date).utcOffset("+08:00").fromNow()}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 w-fit px-3 py-1 rounded-lg mb-4">
                      <Coins className="w-3.5 h-3.5 text-amber-600" />
                      <span className="font-semibold text-amber-800 text-xs tabular-metric">{req.coin_cost} Koin Emas Diminta</span>
                    </div>

                    <div className="space-y-1.5 mb-4 relative">
                      <label className="text-xs font-semibold text-[#586D65] flex items-center gap-1">
                        <MessageCircle className="w-3 h-3 text-[#586D65]" /> Mesej Catatan (Pilihan)
                      </label>
                      <Textarea
                        placeholder="Syabas anak bijak! / Mari kita kumpul lebih banyak koin dahulu..."
                        value={messages[req.id] || ""}
                        onChange={e => setMessages(m => ({ ...m, [req.id]: e.target.value }))}
                        className="rounded-xl border-[#DEE3D8] focus-visible:ring-[#133E30] text-xs py-2 bg-[#F7F8F4] resize-none font-medium min-h-[60px]"
                        rows={2}
                      />
                    </div>
                  </div>

                  <div className="flex gap-2.5 border-t border-[#DEE3D8] pt-3 mt-1">
                    <Button
                      onClick={() => handleDecision(req, "approved")}
                      disabled={processing === req.id}
                      className="flex-1 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold rounded-xl h-10 text-xs transition-colors whitespace-nowrap"
                    >
                      {processing === req.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Check className="w-3.5 h-3.5 mr-1" />
                      )}
                      Luluskan Hadiah
                    </Button>
                    
                    <Button
                      variant="outline"
                      onClick={() => handleDecision(req, "rejected")}
                      disabled={processing === req.id}
                      className="flex-1 rounded-xl font-semibold h-10 border-[#DEE3D8] bg-white text-[#586D65] hover:text-rose-700 hover:bg-rose-50 text-xs transition-colors whitespace-nowrap"
                    >
                      <X className="w-3.5 h-3.5 mr-1" /> Tolak Tuntutan
                    </Button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {approved.length > 0 && (
        <div className="space-y-4 pt-2">
          <h2 className="text-base font-heading font-bold text-[#133E30] flex items-center gap-2">
            <Check className="w-4 h-4 text-[#133E30] bg-[#EDF4F0] rounded-full p-0.5" /> Sejarah Ganjaran Diluluskan
          </h2>
          
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {approved.map(req => (
              <div key={req.id} className="bg-white border border-[#DEE3D8] rounded-2xl p-4 shadow-[0_1px_2px_rgba(16,38,31,0.04)] flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <span className="text-xs font-semibold text-[#586D65]">
                      {req._student_name}
                    </span>
                    <span className="text-xs font-medium text-[#586D65] shrink-0">
                      {moment(req.created_date).utcOffset("+08:00").format("DD MMM, h:mm a")}
                    </span>
                  </div>
                  
                  <h3 className="font-heading font-bold text-[#10261F] text-sm leading-tight tracking-tight mb-3">
                    {req.reward_title}
                  </h3>

                  {req.parent_response_message && (
                    <div className="bg-[#F7F8F4] rounded-xl p-2.5 border border-[#DEE3D8] mb-3">
                      <p className="text-xs text-[#3C544B] italic leading-normal">
                        "{req.parent_response_message}"
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-[#DEE3D8] pt-2.5 mt-1">
                  <span className="text-xs font-semibold text-[#133E30] flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Diberikan
                  </span>
                  <div className="flex items-center gap-1 text-[#133E30]">
                    <span className="text-xs font-bold tabular-metric">-{req.coin_cost}</span>
                    <Coins className="w-3.5 h-3.5 text-amber-600" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {rejected.length > 0 && (
        <div className="space-y-4 pt-2">
          <h2 className="text-base font-heading font-bold text-rose-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600" /> Rekod Tuntutan Ditolak
          </h2>
          
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {rejected.map(req => (
              <div key={req.id} className="bg-white border border-[#DEE3D8] rounded-2xl p-4 shadow-[0_1px_2px_rgba(16,38,31,0.04)] flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <span className="text-xs font-semibold text-[#586D65]">
                      {req._student_name}
                    </span>
                    <span className="text-xs font-medium text-[#586D65] shrink-0">
                      {moment(req.created_date).utcOffset("+08:00").format("DD MMM, h:mm a")}
                    </span>
                  </div>
                  
                  <h3 className="font-heading font-bold text-[#586D65] text-sm leading-tight tracking-tight mb-3 line-through">
                    {req.reward_title}
                  </h3>

                  {req.parent_response_message && (
                    <div className="bg-rose-50 rounded-xl p-2.5 border border-rose-200 mb-3">
                      <p className="text-xs text-rose-700 italic leading-normal">
                        Sebab: "{req.parent_response_message}"
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-[#DEE3D8] pt-2.5 mt-1">
                  <span className="text-xs font-semibold text-rose-600 flex items-center gap-1">
                    <X className="w-3.5 h-3.5" /> Ditolak
                  </span>
                  <div className="flex items-center gap-1 text-[#586D65] line-through">
                    <span className="text-xs font-semibold tabular-metric">{req.coin_cost}</span>
                    <Coins className="w-3.5 h-3.5 text-[#586D65]" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
