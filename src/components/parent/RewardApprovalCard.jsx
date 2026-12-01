// src/components/parent/RewardApprovalCard.jsx
// Displays child reward redemption requests requiring parent authorization

import React, { useState } from "react";
import { Gift, Coins, Check, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";

export default function RewardApprovalCard({ requests = [], onRefresh }) {
  const { toast } = useToast();
  const [loadingId, setLoadingId] = useState(null);

  const pendingRequests = requests.filter((r) => r.status === "pending");

  const handleDecision = async (requestId, action) => {
    try {
      setLoadingId(requestId);
      const res = await base44.functions.invoke("manageRewardApproval", {
        request_id: requestId,
        action: action,
      });

      if (res.data?.success) {
        toast({
          title: action === "approve" ? "Ganjaran Diluluskan! 🎉" : "Ganjaran Ditolak",
          description: res.data.message,
        });
        if (onRefresh) onRefresh();
      } else {
        toast({
          title: "Ralat",
          description: res.data?.error || "Gagal memproses permohonan.",
          variant: "destructive",
        });
      }
    } catch (err) {
      toast({
        title: "Ralat Sistem",
        description: "Gagal memproses permohonan.",
        variant: "destructive",
      });
    } finally {
      setLoadingId(null);
    }
  };

  if (pendingRequests.length === 0) {
    return (
      <div className="p-5 bg-white border border-[#DEE3D8] rounded-2xl space-y-2 text-left shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
        <h3 className="font-heading text-sm font-bold text-[#10261F] flex items-center gap-2">
          <Gift className="w-4 h-4 text-[#133E30]" /> Kelulusan Ganjaran Anak
        </h3>
        <p className="text-xs font-medium text-[#586D65] text-center py-2">
          Tiada permohonan tebus ganjaran menunggu pengesahan.
        </p>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white border border-[#DEE3D8] rounded-2xl space-y-3 text-left shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-heading text-sm font-bold text-[#10261F] flex items-center gap-2">
          <Gift className="w-4 h-4 text-[#133E30]" /> Permohonan Ganjaran Anak
        </h3>
        <span className="text-xs font-semibold text-amber-800 tabular-metric whitespace-nowrap">
          {pendingRequests.length} Menunggu
        </span>
      </div>

      <div className="space-y-2.5">
        {pendingRequests.map((req) => (
          <div
            key={req.id}
            className="p-4 bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0 border border-amber-200">
                <Gift className="w-5 h-5" />
              </div>
              <div className="space-y-0.5 min-w-0">
                <h4 className="font-heading text-sm font-bold text-[#10261F] truncate">
                  {req.reward_title || req.reward_type || "Tebus Ganjaran Avatar"}
                </h4>
                <div className="flex items-center gap-2 text-xs font-medium text-[#586D65]">
                  <span className="flex items-center gap-1 text-amber-800 font-semibold tabular-metric">
                    <Coins className="w-3.5 h-3.5 text-amber-600" /> {req.cost_coins || req.coins_requested || 50} Syiling
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{req.student_name || "Anak"}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
              <Button
                onClick={() => handleDecision(req.id, "approve")}
                disabled={loadingId === req.id}
                className="flex-1 sm:flex-initial h-9 px-4 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-xs rounded-xl transition-colors flex items-center justify-center gap-1 whitespace-nowrap"
              >
                {loadingId === req.id ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <>
                    <Check className="w-3.5 h-3.5" /> Luluskan
                  </>
                )}
              </Button>

              <Button
                onClick={() => handleDecision(req.id, "reject")}
                disabled={loadingId === req.id}
                variant="outline"
                className="flex-1 sm:flex-initial h-9 px-3 border-[#DEE3D8] bg-white hover:bg-rose-50 text-rose-700 font-semibold text-xs rounded-xl flex items-center justify-center gap-1 whitespace-nowrap"
              >
                <X className="w-3.5 h-3.5" /> Tolak
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
