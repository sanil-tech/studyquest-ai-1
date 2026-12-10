import React, { useState, useEffect } from "react";
import { familyPortal, onPortalRefresh } from "@/lib/familyPortal";
import { Bell, BookOpen, Coins, Gift, Check, X, Clock } from "lucide-react";
import { motion } from "framer-motion";
import moment from "moment";
import { Link } from "react-router-dom";
import { malaysiaRecordDateTime } from "@/lib/recordTime.mjs";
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
  const parentPortal = !isChildMode && user?.app_role === "parent";
  const [failed, setFailed] = useState(false);
  const [reload, setReload] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const studentId = isChildMode ? selectedChildProfile?.id : user?.app_role === "student" ? user.id : null;
    const scope = studentId ? { viewer: "student", student_id: studentId } : {};
    setLoading(true);
    setNotifications([]);
    const load = async () => {
      try {
        const { notifications: rows } = await familyPortal("inbox", scope);
        if (cancelled) return;
        setFailed(false);
        setNotifications(rows);
        const ids = rows.filter(n => !n.read).map(n => n.id);
        if (ids.length) {
          await familyPortal("read", { ...scope, ids });
          if (!cancelled) window.dispatchEvent(new Event("studyquest-inbox-changed"));
        }
      } catch {
        if (!cancelled) setFailed(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    const unsubscribe = onPortalRefresh(load);
    return () => { cancelled = true; unsubscribe(); };
  }, [user?.id, user?.app_role, isChildMode, selectedChildProfile?.id, reload]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-[#D4E2DA] border-t-[#133E30] rounded-full animate-spin" />
      </div>
    );
  }

  if (parentPortal) return <div className="space-y-5">
    <header className="rounded-[1.5rem] border border-[#2D5947] bg-gradient-to-br from-[#102F24] to-[#20503C] p-5 text-white sm:p-7">
      <p className="mb-1.5 text-xs font-extrabold uppercase tracking-[0.14em] text-[#FFDE94]">Portal Ibu Bapa</p>
      <h1 className="font-heading text-2xl font-extrabold sm:text-3xl">Notifikasi</h1>
      <p className="mt-1 text-sm leading-relaxed text-[#D4EADC]">Kemas kini pembelajaran dan permintaan ganjaran keluarga.</p>
    </header>
    {failed ? <section className="rounded-2xl border border-[#DEE8DF] bg-white p-5">
      <p role="status">Notifikasi belum dapat dimuatkan.</p>
      <button className="mt-2 min-h-11 rounded-lg border border-[#C9DCD0] px-3 text-sm font-bold text-[#1C5140]" type="button" onClick={() => setReload(v => v + 1)}>Cuba lagi</button>
    </section> : notifications.length === 0 ? (
      <div className="rounded-2xl border border-[#DEE8DF] bg-white px-4 py-10 text-center">
        <Bell aria-hidden="true" className="mx-auto mb-2 size-7 text-[#527762]" />
        <p className="font-semibold text-[#294E3C]">Belum ada notifikasi.</p>
      </div>
    ) : <ol className="divide-y divide-[#E6EFE8] overflow-hidden rounded-2xl border border-[#DCE8DE] bg-white">
      {notifications.map(n => <li key={n.id} className={`flex min-w-0 items-start gap-3 p-4 sm:px-5 ${n.read ? "" : "bg-[#F1F8F2]"}`}>
        <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#E8F2EA]">{typeIcons[n.type] || <Bell className="size-5 text-[#32664D]" />}</span>
        <div className="min-w-0 flex-1">
          <p className="break-words font-heading text-base font-extrabold text-[#17382A]">{n.title}</p>
          <p className="mt-0.5 break-words text-sm leading-relaxed text-[#4B685A]">{n.message}</p>
          <p className="mt-1 text-xs text-[#506B5E]">{malaysiaRecordDateTime(n.created_date) || "Masa tidak direkodkan"}</p>
          {n.type === "reward_requested" && <Link to="/parent/approvals" className="inline-flex min-h-11 items-center text-sm font-bold text-[#235C43] underline underline-offset-4">Semak permintaan</Link>}
        </div>
      </li>)}
    </ol>}
  </div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold text-[#10261F]">Notifikasi</h1>
        <p className="text-sm text-[#586D65] mt-1">Kemas kini aktiviti kuiz, ganjaran, dan kemajuan pembelajaran.</p>
      </div>

      {failed ? <div role="alert" className="rounded-xl border p-4"><p>Notifikasi belum dapat dimuatkan.</p><button type="button" className="mt-2 min-h-11 underline" onClick={() => setReload(v => v + 1)}>Cuba lagi</button></div> : notifications.length === 0 ? (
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