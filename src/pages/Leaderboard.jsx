import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import { Crown, Flame, Loader2, Trophy } from "lucide-react";
import { useStudentData } from "@/hooks/useStudentData";

const PODIUM_STYLES = [
  { gradient: "from-amber-300 via-yellow-400 to-amber-500", border: "border-amber-400", text: "text-amber-700", medal: "🥇", height: "h-32", order: "md:order-2" },
  { gradient: "from-slate-200 via-slate-300 to-slate-400", border: "border-slate-400", text: "text-slate-700", medal: "🥈", height: "h-24", order: "md:order-1" },
  { gradient: "from-orange-300 via-amber-400 to-orange-500", border: "border-orange-400", text: "text-orange-700", medal: "🥉", height: "h-20", order: "md:order-3" },
];

function AvatarBubble({ entry, size = "w-14 h-14" }) {
  if (entry.profile_picture_url) {
    return (
      <img src={entry.profile_picture_url} alt={entry.name} className={`${size} rounded-full object-cover border-2 border-white shadow-sm`} />
    );
  }
  return (
    <div className={`${size} rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center text-xl`}>
      {entry.avatar_emoji || "🧑"}
    </div>
  );
}

const SCOPES = [
  { id: "global", label: "Global", emoji: "🌍" },
  { id: "friends", label: "Rakan", emoji: "👥" },
  { id: "school", label: "Sekolah", emoji: "🏫" },
  { id: "district", label: "Kawasan", emoji: "📍" },
  { id: "state", label: "Negeri", emoji: "🗺️" },
];

const SCOPE_LABELS = {
  global: "Global",
  friends: "Rakan",
  school: "Sekolah",
  district: "Kawasan",
  state: "Negeri",
};

function LeaderboardRow({ entry, isMe, showStreak }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className={`flex items-center gap-3 p-3.5 rounded-2xl border transition-colors ${
        isMe
          ? "bg-[#133E30] border-[#133E30] text-white shadow-sm"
          : "bg-white border-[#DEE3D8] hover:border-[#133E30]/30"
      }`}
    >
      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-heading font-bold text-sm shrink-0 tabular-metric ${
        isMe
          ? "bg-white/15 text-[#FBBF24]"
          : entry.rank <= 3
          ? "bg-amber-50 border border-amber-200 text-amber-800"
          : "bg-[#F7F8F4] border border-[#DEE3D8] text-[#586D65]"
      }`}>
        {entry.rank}
      </div>
      <AvatarBubble entry={entry} size="w-10 h-10" />
      <div className="flex-1 min-w-0">
        <p className={`font-heading font-semibold truncate text-sm ${isMe ? "text-white" : "text-[#10261F]"}`}>
          {entry.name} {isMe && <span className="text-[#FBBF24] text-xs font-medium">(Anda)</span>}
        </p>
        <p className={`text-xs ${isMe ? "text-[#C7DCD2]" : "text-[#586D65]"}`}>
          Tahap {entry.level}{showStreak ? ` · ${entry.streak_days} hari` : ""}
        </p>
      </div>
      <div className="text-right shrink-0">
        <p className={`font-heading font-bold text-sm tabular-metric ${isMe ? "text-[#FBBF24]" : "text-[#133E30]"}`}>
          {showStreak ? `${entry.streak_days} hari` : entry.total_xp.toLocaleString()}
        </p>
        <p className={`text-[11px] uppercase font-semibold ${isMe ? "text-[#C7DCD2]" : "text-[#586D65]"}`}>
          {showStreak ? "Streak" : "XP"}
        </p>
      </div>
    </motion.div>
  );
}

export default function Leaderboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("xp");
  const [scope, setScope] = useState("global");
  const { studentId } = useStudentData();

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      try {
        const response = await base44.functions.invoke("fetchLeaderboard", { scope, student_id: studentId });
        setData(response?.data || response);
      } catch (err) {
        console.error("Leaderboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, [scope, studentId]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-9 h-9 text-[#133E30] animate-spin" />
        <p className="mt-3 text-xs font-semibold text-[#586D65] uppercase tracking-wider">Memuat carta juara...</p>
      </div>
    );
  }

  const board = tab === "xp" ? data?.leaderboard : data?.streakboard;
  const myId = studentId || data?.my_entry?.student_id;
  const filterInfo = data?.filter_info || {};
  const hasScopeData = scope === "school" ? !!filterInfo.school
    : scope === "state" ? !!filterInfo.state
    : scope === "district" ? !!filterInfo.district
    : true;
  const top10 = (board || []).slice(0, 10);
  const myEntryInTop10 = top10.some(e => e.student_id === myId);

  return (
    <div className="space-y-6 pb-4">
      {/* Header */}
      <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 text-center shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
        <div className="inline-flex items-center gap-2 text-[#B45309] mb-2">
          <Crown className="w-4 h-4" />
          <span className="font-semibold text-xs uppercase tracking-wider">Carta Juara</span>
        </div>
        <h1 className="text-2xl md:text-3xl font-heading font-bold text-[#10261F]">Juara Hutan Ilmu</h1>
        <p className="text-sm text-[#586D65] mt-1">Bandingkan kemajuan anda bersama rakan pelajar lain.</p>
      </div>

      {/* Scope Selector */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {SCOPES.map(s => (
          <button
            key={s.id}
            onClick={() => setScope(s.id)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-semibold text-xs whitespace-nowrap transition-colors shrink-0 border ${
              scope === s.id
                ? "bg-[#133E30] border-[#133E30] text-white"
                : "bg-white text-[#3C544B] border-[#DEE3D8] hover:bg-[#EFF4F0]"
            }`}
          >
            <span>{s.emoji}</span> {s.label}
          </button>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 bg-white p-1.5 rounded-2xl border border-[#DEE3D8]">
        <button
          onClick={() => setTab("xp")}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-semibold text-sm whitespace-nowrap transition-colors ${
            tab === "xp" ? "bg-[#133E30] text-white" : "text-[#586D65] hover:bg-[#F7F8F4]"
          }`}
        >
          <Trophy className="w-4 h-4" /> Carta XP
        </button>
        <button
          onClick={() => setTab("streak")}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-semibold text-sm whitespace-nowrap transition-colors ${
            tab === "streak" ? "bg-[#133E30] text-white" : "text-[#586D65] hover:bg-[#F7F8F4]"
          }`}
        >
          <Flame className="w-4 h-4" /> Carta Streak
        </button>
      </div>

      {(!board || board.length === 0) ? (
        <div className="bg-white border border-[#DEE3D8] rounded-2xl text-center py-14 px-4">
          <div className="text-4xl mb-3">{scope === "global" ? "🌱" : "📋"}</div>
          <p className="font-semibold text-sm text-[#586D65]">
            {scope === "global"
              ? "Belum ada juara lagi. Jadilah yang pertama."
              : scope === "friends"
              ? "Tambah rakan untuk melihat kedudukan anda dalam kalangan rakan."
              : !hasScopeData
              ? "Lengkapkan profil sekolah dan lokasi anda untuk melihat carta ini."
              : "Tiada pelajar lain dalam kategori ini lagi."}
          </p>
        </div>
      ) : (
        <>
          {/* Top 10 Standard List */}
          <div className="space-y-2.5">
            {top10.map(entry => (
              <LeaderboardRow key={entry.student_id} entry={entry} isMe={entry.student_id === myId} showStreak={tab === "streak"} />
            ))}
          </div>

          {/* Floating My Rank Card — only if outside top 10 */}
          {data?.my_entry && !myEntryInTop10 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#133E30] rounded-2xl p-5 text-white shadow-sm flex items-center gap-4 mt-2"
            >
              <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center font-heading font-bold text-lg text-[#FBBF24] tabular-metric">
                #{data.my_entry.rank}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-heading font-bold text-base truncate">{data.my_entry.name}</p>
                <p className="text-[#C7DCD2] text-xs mt-0.5 tabular-metric">
                  Tahap {data.my_entry.level} · {tab === "streak" ? `${data.my_entry.streak_days} hari` : `${data.my_entry.total_xp.toLocaleString()} XP`}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-heading font-bold text-xl text-[#FBBF24] tabular-metric">
                  {tab === "streak" ? `${data.my_entry.streak_days} hari` : data.my_entry.total_xp.toLocaleString()}
                </p>
                <p className="text-[#C7DCD2] text-[11px] uppercase font-semibold">
                  {tab === "streak" ? "Streak Anda" : "XP Anda"}
                </p>
              </div>
            </motion.div>
          )}

          {/* Total count */}
          <p className="text-center text-xs text-[#586D65] font-medium pt-1 tabular-metric">
            {data?.total_students || board.length} pelajar{scope !== "global" ? ` dalam ${SCOPE_LABELS[scope] || scope}` : ""} dalam carta
          </p>
        </>
      )}
    </div>
  );
}