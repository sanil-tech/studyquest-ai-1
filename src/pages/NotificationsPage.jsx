import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Bell, BookOpen, Coins, Gift, Check, X, Clock } from "lucide-react";
import { motion } from "framer-motion";
import moment from "moment";
import { useAuth } from "@/lib/AuthContext";
import { useViewMode } from "@/lib/ViewModeContext";

const typeIcons = {
  quiz_complete: <BookOpen className="w-5 h-5 text-[#133E30]" />,
  coins_earned: <Coins className="w-5 h-5 text-amber-600" />,
  reward_requested: <Gift className="w-5 h-5 text-amber-700" />,
  reward_approved: <Check className="w-5 h-5 text-[#133E30]" />,
  reward_rejected: <X className="w-5 h-5 text-rose-600" />,
  inactive_student: <Clock className="w-5 h-5 text-amber-600" />,
};

export default function NotificationsPage() {
  const { user } = useAuth();
  const { isChildMode, selectedChildProfile } = useViewMode();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const activeUser = user || (await base44.auth.me().catch(() => null));
        const targetId = isChildMode && selectedChildProfile?.id ? selectedChildProfile.id : activeUser?.id;
        if (!targetId) {
          setNotifications([]);
          return;
        }
        const notifs = await base44.entities.Notification.filter({ user_id: targetId }, "-created_date", 50).catch(() => []);
        setNotifications(notifs || []);
        const unread = (notifs || []).filter((n) => !n.read);
        if (unread.length > 0) {
          await Promise.all(
            unread.map((n) => base44.entities.Notification.update(n.id, { read: true }).catch(() => {}))
          );
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user, isChildMode, selectedChildProfile?.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-[#D4E2DA] border-t-[#133E30] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold text-[#10261F]">Notifikasi</h1>
        <p className="text-sm text-[#586D65] mt-1">Kemas kini aktiviti kuiz, ganjaran, dan kemajuan pembelajaran.</p>
      </div>

      {notifications.length === 0 ? (
        <div className="bg-white border border-[#DEE3D8] rounded-2xl text-center py-12 px-4">
          <Bell className="w-10 h-10 text-[#586D65] mx-auto mb-3" />
          <p className="text-sm font-medium text-[#586D65]">Tiada notifikasi buat masa ini.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {notifications.map((n, i) => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
              className={`flex items-start gap-3.5 p-4 rounded-2xl border transition-colors ${
                n.read ? "bg-white border-[#DEE3D8]" : "bg-[#EDF4F0] border-[#D4E2DA]"
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-[#F7F8F4] border border-[#DEE3D8] flex items-center justify-center shrink-0">
                {typeIcons[n.type] || <Bell className="w-5 h-5 text-[#133E30]" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-heading font-semibold text-sm text-[#10261F]">{n.title}</p>
                <p className="text-xs text-[#3C544B] mt-0.5">{n.message}</p>
                <p className="text-xs text-[#586D65] mt-1.5">{moment(n.created_date).fromNow()}</p>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}