// src/components/parent/NotificationCenter.jsx
// Parent Notification Center Card displaying color-coded alerts (🟢 Improvement, 🟡 Reminder, 🔴 Needs Attention)

import React, { useState } from "react";
import { Bell, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";

export default function NotificationCenter({ notifications = [], onRefresh }) {
  const { toast } = useToast();
  const [markingId, setMarkingId] = useState(null);

  const handleMarkAsRead = async (notifId) => {
    try {
      setMarkingId(notifId);
      await base44.entities.ParentNotification.update(notifId, {
        status: "read",
      }).catch(() => {});

      toast({
        title: "Selesai",
        description: "Notifikasi telah ditanda sebagai dibaca.",
      });

      if (onRefresh) onRefresh();
    } catch (err) {
      console.warn("Mark read error:", err);
    } finally {
      setMarkingId(null);
    }
  };

  const unreadNotifs = notifications.filter((n) => n.status === "unread");

  if (notifications.length === 0) {
    return (
      <div className="p-5 bg-white border border-[#DEE3D8] rounded-2xl space-y-2 text-left shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
        <h3 className="font-heading text-sm font-bold text-[#10261F] flex items-center gap-2">
          <Bell className="w-4 h-4 text-[#133E30]" /> Notifikasi &amp; Amaran Pembelajaran
        </h3>
        <p className="text-xs font-medium text-[#586D65] text-center py-2">
          Tiada notifikasi baharu dijumpai. Anak anda sedang melakukan yang terbaik!
        </p>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white border border-[#DEE3D8] rounded-2xl space-y-3 text-left shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-heading text-sm font-bold text-[#10261F] flex items-center gap-2">
          <Bell className="w-4 h-4 text-[#133E30]" /> Notifikasi &amp; Amaran AI
        </h3>
        <span className="text-xs font-medium text-[#586D65] tabular-metric whitespace-nowrap">
          {unreadNotifs.length} Belum Dibaca
        </span>
      </div>

      <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
        {notifications.map((item, idx) => {
          const isHighPriority = item.priority === "high" || item.notification_type === "weakness_detected" || item.notification_type === "reward_request";
          const isImprovement = item.notification_type === "mastery_growth" || item.notification_type === "streak_milestone";
          const isRead = item.status === "read";

          let colorStyles = "bg-amber-50 border-amber-200 text-amber-950";
          let statusLabel = "Peringatan";

          if (isHighPriority) {
            colorStyles = "bg-rose-50 border-rose-200 text-rose-950";
            statusLabel = "Perhatian";
          } else if (isImprovement) {
            colorStyles = "bg-[#EDF4F0] border-[#D4E2DA] text-[#10261F]";
            statusLabel = "Pencapaian";
          }

          return (
            <div
              key={item.id || idx}
              className={`p-3.5 rounded-xl border flex items-start justify-between gap-3 ${colorStyles} ${isRead ? "opacity-60" : ""}`}
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-heading text-xs sm:text-sm font-bold text-[#10261F]">{item.title}</h4>
                  <span aria-hidden="true" className="text-xs text-[#586D65]">·</span>
                  <span className={`text-xs font-semibold ${isHighPriority ? "text-rose-700" : isImprovement ? "text-[#133E30]" : "text-amber-800"}`}>
                    {statusLabel}
                  </span>
                </div>
                <p className="text-xs text-[#3C544B] font-medium leading-relaxed">
                  {item.message}
                </p>
              </div>

              {!isRead && (
                <Button
                  onClick={() => handleMarkAsRead(item.id)}
                  disabled={markingId === item.id}
                  size="sm"
                  variant="outline"
                  className="h-8 px-2.5 border-[#DEE3D8] bg-white hover:bg-[#EFF4F0] text-[#133E30] font-semibold text-xs rounded-lg shrink-0 whitespace-nowrap"
                >
                  {markingId === item.id ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <span className="flex items-center gap-1">
                      <Check className="w-3 h-3 text-[#133E30]" /> Tanda Dibaca
                    </span>
                  )}
                </Button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
