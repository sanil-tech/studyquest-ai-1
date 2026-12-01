import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Gift, Check, Clock, X, Loader2, Lock, Coins, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { motion } from "framer-motion";
import { useStudentData } from "@/hooks/useStudentData";

export default function RewardsPage() {
  const [user, setUser] = useState(null);
  const [rewards, setRewards] = useState([]);
  const [wallet, setWallet] = useState(null);
  const [requests, setRequests] = useState([]);
  const [requesting, setRequesting] = useState(null);
  const { toast } = useToast();
  const { data, loading, studentUser, studentId } = useStudentData();

  useEffect(() => {
    if (data) {
      setUser(data.user || studentUser);
      setRewards(data.rewards || []);
      setWallet(data.wallet || { balance: 0 });
      setRequests(data.rewardRequests || []);
    }
  }, [data, studentUser]);

  // Reserve coins already tied up in pending requests so a child cannot over-spend before parent approval
  const pendingReservedCoins = requests
    .filter((r) => r.status === "pending")
    .reduce((sum, r) => sum + (Number(r.coin_cost) || 0), 0);

  const walletBalance = wallet?.balance || 0;
  const availableBalance = Math.max(0, walletBalance - pendingReservedCoins);

  const requestReward = async (reward) => {
    if (availableBalance < reward.coin_cost) {
      toast({
        title: "Syiling Tersedia Tidak Mencukupi",
        description: `Anda memerlukan ${reward.coin_cost} syiling tersedia untuk menebus hadiah ini.`,
        variant: "destructive"
      });
      return;
    }

    if (!user) return;
    setRequesting(reward.id);

    try {
      const activeStudentId = studentId;
      if (!activeStudentId) {
        toast({ title: "Ralat", description: "Sesi tidak ditemui. Sila log masuk semula.", variant: "destructive" });
        return;
      }

      const req = await base44.entities.RewardRequest.create({
        student_id: activeStudentId,
        student_email: user.email,
        reward_id: reward.id,
        reward_title: reward.title,
        coin_cost: reward.coin_cost,
        status: "pending"
      });

      if (reward.parent_id) {
        await base44.entities.Notification.create({
          user_id: reward.parent_id,
          title: "Permintaan Ganjaran Baharu",
          message: `${user.nickname || user.full_name || "Anak anda"} meminta "${reward.title}" (${reward.coin_cost} syiling).`,
          type: "reward_requested",
          reference_id: req.id,
        }).catch(() => null);
      }

      setRequests((prev) => [req, ...prev]);

      toast({
        title: "Permintaan Dihantar!",
        description: "Ibu bapa anda akan menyemak dan meluluskan penebusan ini."
      });
    } catch {
      toast({
        title: "Ralat",
        description: "Gagal menghantar permintaan. Sila cuba lagi.",
        variant: "destructive"
      });
    } finally {
      setRequesting(null);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-3 bg-[#F7F8F4]">
        <Loader2 className="w-8 h-8 text-[#133E30] animate-spin" />
        <p className="text-xs font-semibold text-[#586D65] uppercase tracking-wider">Membuka Kedai Ganjaran...</p>
      </div>
    );
  }

  const statusIcon = {
    pending: <Clock className="w-3.5 h-3.5" />,
    approved: <Check className="w-3.5 h-3.5" />,
    rejected: <X className="w-3.5 h-3.5" />,
  };

  const statusStyle = {
    pending: "bg-amber-50 text-amber-800 border-amber-200",
    approved: "bg-[#EDF4F0] text-[#133E30] border-[#D4E2DA]",
    rejected: "bg-rose-50 text-rose-700 border-rose-200",
  };

  return (
    <div className="min-h-screen bg-[#F7F8F4] text-[#10261F] pb-12 pt-6">
      <div className="space-y-7 max-w-5xl mx-auto px-4">
        {/* HERO VAULT BANNER */}
        <div className="relative overflow-hidden bg-[#133E30] border border-[#1E5845] rounded-2xl p-6 sm:p-8 text-white shadow-sm">
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FBBF24]">
                Kedai Ganjaran Keluarga
              </p>
              <h1 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
                Tebus Syiling Emas!
              </h1>
              <p className="text-[#D6E5DD] font-medium text-sm mt-1.5 max-w-md">
                Tukar syiling emas daripada misi pembelajaran dan kuiz kepada hadiah yang ditetapkan oleh ibu bapa.
              </p>
            </div>

            <div className="bg-white/10 rounded-2xl p-4 flex items-center gap-4 border border-white/20 shrink-0 self-start sm:self-auto">
              <div className="w-12 h-12 rounded-xl bg-white text-[#D97706] flex items-center justify-center shrink-0">
                <Coins className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-[#C7DCD2] uppercase tracking-wide">Baki Tersedia</p>
                <p className="font-heading text-2xl font-extrabold tracking-tight tabular-metric">
                  {availableBalance} <span className="text-sm font-medium text-[#FBBF24]">syiling</span>
                </p>
                {pendingReservedCoins > 0 && (
                  <p className="text-[11px] text-[#C7DCD2] tabular-metric">
                    {pendingReservedCoins} syiling menunggu kelulusan
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* AVAILABLE REWARDS GRID */}
        <div className="space-y-4">
          <h2 className="font-heading text-lg font-bold text-[#10261F] flex items-center gap-2">
            <Gift className="w-5 h-5 text-[#133E30]" /> Senarai Ganjaran
          </h2>

          {rewards.length === 0 ? (
            <div className="text-center py-14 bg-white rounded-2xl border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
              <Sprout className="w-12 h-12 text-[#8BB5A2] mx-auto mb-3" />
              <h3 className="font-heading text-base font-bold text-[#10261F]">Belum Ada Ganjaran Tersedia</h3>
              <p className="text-[#586D65] text-sm max-w-xs mx-auto mt-1">
                Minta ibu bapa menambah senarai hadiah di Portal Ibu Bapa untuk mula menebus syiling anda.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {rewards.map((reward, i) => {
                const canAfford = availableBalance >= reward.coin_cost;
                const hasPending = requests.some((r) => r.reward_id === reward.id && r.status === "pending");

                return (
                  <motion.div
                    key={reward.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className={`bg-white rounded-2xl p-5 border transition-colors flex flex-col justify-between ${
                      canAfford
                        ? "border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)] hover:border-[#133E30]/40"
                        : "border-[#DEE3D8] opacity-90"
                    }`}
                  >
                    <div>
                      <div className="flex justify-between items-start mb-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl border shrink-0 ${
                          canAfford ? "bg-[#EDF4F0] border-[#D4E2DA]" : "bg-[#F7F8F4] border-[#DEE3D8]"
                        }`}>
                          {reward.icon || "🎁"}
                        </div>

                        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-bold text-xs border tabular-metric ${
                          canAfford ? "bg-amber-50 text-amber-800 border-amber-200" : "bg-[#F7F8F4] text-[#586D65] border-[#DEE3D8]"
                        }`}>
                          <Coins className="w-3.5 h-3.5 text-amber-600" />
                          {reward.coin_cost}
                        </div>
                      </div>

                      <h3 className="font-heading font-bold text-[#10261F] text-base leading-snug tracking-tight mb-4">
                        {reward.title}
                      </h3>
                    </div>

                    <Button
                      onClick={() => requestReward(reward)}
                      disabled={!canAfford || hasPending || requesting === reward.id}
                      className={`w-full rounded-xl font-semibold h-10 text-xs transition-colors whitespace-nowrap ${
                        hasPending
                          ? "bg-amber-100 text-amber-800 hover:bg-amber-100"
                          : !canAfford
                            ? "bg-[#F2F4EE] text-[#586D65] hover:bg-[#F2F4EE]"
                            : "bg-[#133E30] text-white hover:bg-[#1A5240]"
                      }`}
                    >
                      {requesting === reward.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : hasPending ? (
                        <span className="flex items-center gap-1.5 justify-center">
                          <Clock className="w-3.5 h-3.5" /> Menunggu Pengesahan
                        </span>
                      ) : !canAfford ? (
                        <span className="flex items-center gap-1.5 justify-center tabular-metric">
                          <Lock className="w-3.5 h-3.5" /> Kurang {reward.coin_cost - availableBalance} Syiling
                        </span>
                      ) : (
                        "Tebus Hadiah Ini"
                      )}
                    </Button>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* REQUEST HISTORY SECTION */}
        {requests.length > 0 && (
          <div className="space-y-3 pt-2">
            <h2 className="font-heading font-bold text-[#10261F] text-base">Sejarah Penebusan</h2>

            <div className="grid gap-3 sm:grid-cols-2">
              {requests.map((req) => (
                <div
                  key={req.id}
                  className="flex items-center justify-between p-4 bg-white rounded-2xl border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)]"
                >
                  <div className="min-w-0 pr-3">
                    <p className="text-sm font-bold text-[#10261F] truncate">{req.reward_title}</p>
                    <div className="flex items-center gap-1 mt-1 text-xs text-[#586D65] font-medium tabular-metric">
                      <Coins className="w-3.5 h-3.5 text-amber-600" />
                      <span>{req.coin_cost} syiling</span>
                    </div>
                  </div>

                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border shrink-0 ${statusStyle[req.status] || "bg-[#F7F8F4] text-[#586D65] border-[#DEE3D8]"}`}>
                    {statusIcon[req.status] || <Clock className="w-3.5 h-3.5" />}
                    {req.status === "pending" ? "Menunggu" : req.status === "approved" ? "Lulus" : "Ditolak"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}