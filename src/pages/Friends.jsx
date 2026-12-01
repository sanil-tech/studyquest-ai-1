import React, { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import { Search, UserPlus, Check, X, Loader2, Users, UserMinus, Clock, Inbox, Eye } from "lucide-react";
import { useStudentData } from "@/hooks/useStudentData";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import FriendProfileModal from "@/components/student/FriendProfileModal";
import { resolveCssAvatar } from "@/lib/avatarSystem";

function AvatarBubble({ entry, size = "w-12 h-12" }) {
  const cssAvatar = resolveCssAvatar(entry?.profile_picture_url) || resolveCssAvatar(entry?.avatar_emoji);
  if (cssAvatar) {
    return (
      <div className={`${size} rounded-full bg-gradient-to-br ${cssAvatar.bg} border border-[#D4E2DA] flex items-center justify-center text-xl shrink-0`}>
        <span className="select-none">{cssAvatar.emoji}</span>
      </div>
    );
  }
  if (entry?.profile_picture_url) {
    return (
      <img
        src={entry.profile_picture_url}
        alt={entry.nickname}
        referrerPolicy="no-referrer"
        className={`${size} rounded-full object-cover border border-[#D4E2DA] shrink-0 bg-white`}
      />
    );
  }
  return (
    <div className={`${size} rounded-full bg-[#EDF4F0] border border-[#D4E2DA] flex items-center justify-center text-xl shrink-0`}>
      <span className="select-none">{entry?.avatar_emoji || "🧑"}</span>
    </div>
  );
}

export default function Friends() {
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [friends, setFriends] = useState([]);
  const [pendingIncoming, setPendingIncoming] = useState([]);
  const [pendingOutgoing, setPendingOutgoing] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [tab, setTab] = useState("friends");
  const [selectedFriend, setSelectedFriend] = useState(null);
  const { studentId } = useStudentData();
  const { toast } = useToast();

  const loadFriends = useCallback(async () => {
    setLoading(true);
    try {
      const response = await base44.functions.invoke("manageFriends", { action: "list", student_id: studentId });
      const data = response?.data || response;
      if (data?.success) {
        setFriends(data.friends || []);
        setPendingIncoming(data.pendingIncoming || []);
        setPendingOutgoing(data.pendingOutgoing || []);
      }
    } catch (err) {
      console.error("Load friends error:", err);
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  useEffect(() => {
    loadFriends();
  }, [loadFriends]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim() || searchQuery.trim().length < 2) return;
    setSearching(true);
    setHasSearched(true);
    try {
      const response = await base44.functions.invoke("manageFriends", { action: "search", query: searchQuery, student_id: studentId });
      const data = response?.data || response;
      if (data?.success) {
        setSearchResults(data.results || []);
      }
    } catch (err) {
      console.error("Search error:", err);
    } finally {
      setSearching(false);
    }
  };

  const handleSendRequest = async (addresseeId) => {
    setActionLoading(true);
    try {
      const response = await base44.functions.invoke("manageFriends", { action: "send_request", addressee_id: addresseeId, student_id: studentId });
      const data = response?.data || response;
      if (data?.success) {
        toast({ title: "Permintaan dihantar! ✉️", description: data.message });
        setSearchResults([]);
        setSearchQuery("");
        setHasSearched(false);
        loadFriends();
      } else {
        toast({ title: "Gagal", description: data?.error || "Ralat berlaku.", variant: "destructive" });
      }
    } catch (err) {
      toast({ title: "Gagal", description: "Ralat pelayan.", variant: "destructive" });
    } finally {
      setActionLoading(false);
    }
  };

  const handleAccept = async (friendshipId) => {
    setActionLoading(true);
    try {
      const response = await base44.functions.invoke("manageFriends", { action: "accept", friendship_id: friendshipId, student_id: studentId });
      const data = response?.data || response;
      if (data?.success) {
        toast({ title: "Rakan diterima! 🎉", description: data.message });
        loadFriends();
      }
    } catch (err) {
      toast({ title: "Gagal", description: "Ralat pelayan.", variant: "destructive" });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDecline = async (friendshipId) => {
    setActionLoading(true);
    try {
      const response = await base44.functions.invoke("manageFriends", { action: "decline", friendship_id: friendshipId, student_id: studentId });
      const data = response?.data || response;
      if (data?.success) {
        toast({ title: "Permintaan ditolak", description: data.message });
        loadFriends();
      }
    } catch (err) {
      toast({ title: "Gagal", description: "Ralat pelayan.", variant: "destructive" });
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemove = async (friendshipId) => {
    setActionLoading(true);
    try {
      const response = await base44.functions.invoke("manageFriends", { action: "remove", friendship_id: friendshipId, student_id: studentId });
      const data = response?.data || response;
      if (data?.success) {
        toast({ title: "Rakan dibuang", description: data.message });
        loadFriends();
      }
    } catch (err) {
      toast({ title: "Gagal", description: "Ralat pelayan.", variant: "destructive" });
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-9 h-9 text-[#133E30] animate-spin" />
        <p className="mt-3 text-xs font-semibold text-[#586D65] uppercase tracking-wider">Memuat rakan...</p>
      </div>
    );
  }

  const pendingCount = pendingIncoming.length;

  return (
    <div className="space-y-6 pb-4 text-[#10261F]">
      <div className="text-left sm:text-center">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#133E30] mb-1">
          <Users className="w-3.5 h-3.5" /> Rangkaian Rakan
        </p>
        <h1 className="font-heading text-2xl md:text-3xl font-extrabold text-[#10261F]">Cari &amp; Tambah Rakan</h1>
        <p className="text-sm text-[#586D65] mt-1">Tambah rakan yang menggunakan StudyQuest!</p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="flex-1 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#586D65]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama panggilan, username, atau ID pelajar..."
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#DEE3D8] bg-white text-sm text-[#10261F] placeholder:text-[#637870] focus:outline-none focus:border-[#133E30]"
          />
        </div>
        <Button type="submit" disabled={searching || searchQuery.trim().length < 2} className="bg-[#133E30] hover:bg-[#1A5240] text-white rounded-xl px-5">
          {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
        </Button>
      </form>

      {searchResults.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-bold text-[#586D65] uppercase tracking-wider px-1">Hasil Carian</p>
          {searchResults.map(r => {
            const alreadyFriend = friends.some(f => f.student_id === r.id);
            const alreadyRequested = pendingOutgoing.some(f => f.student_id === r.id);
            const incomingRequest = pendingIncoming.some(f => f.student_id === r.id);
            return (
              <motion.div key={r.id} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 p-3.5 bg-white border border-[#DEE3D8] rounded-2xl">
                <AvatarBubble entry={r} size="w-10 h-10" />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-[#10261F] truncate text-sm">{r.nickname}</p>
                  <p className="text-xs text-[#586D65] truncate">
                    {r.username ? `@${r.username}` : r.student_id_code || ""}
                    {r.school_name ? ` · ${r.school_name}` : ""}
                  </p>
                </div>
                {alreadyFriend ? (
                  <span className="text-xs font-semibold text-emerald-700">Rakan ✓</span>
                ) : incomingRequest ? (
                  <span className="text-xs font-semibold text-[#133E30]">Terima dulu</span>
                ) : alreadyRequested ? (
                  <span className="text-xs font-semibold text-[#586D65]">Menunggu</span>
                ) : (
                  <Button size="sm" onClick={() => handleSendRequest(r.id)} disabled={actionLoading} className="bg-[#133E30] hover:bg-[#1A5240] text-white rounded-xl text-xs whitespace-nowrap">
                    <UserPlus className="w-3.5 h-3.5 mr-1" /> Tambah
                  </Button>
                )}
              </motion.div>
            );
          })}
        </div>
      )}

      {hasSearched && searchResults.length === 0 && !searching && (
        <div className="text-center py-8 bg-white border border-[#DEE3D8] rounded-2xl">
          <div className="text-3xl mb-2">🔍</div>
          <p className="font-semibold text-[#586D65] text-sm">Tiada pelajar dijumpai. Cuba nama lain!</p>
        </div>
      )}

      <div className="flex gap-1.5 bg-[#EFF4F0] p-1 rounded-xl border border-[#DEE3D8]">
        <button onClick={() => setTab("friends")} className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg font-semibold text-sm transition-colors whitespace-nowrap ${tab === "friends" ? "bg-[#133E30] text-white" : "text-[#586D65] hover:text-[#10261F]"}`}>
          <Users className="w-4 h-4" /> Rakan ({friends.length})
        </button>
        <button onClick={() => setTab("requests")} className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg font-semibold text-sm transition-colors whitespace-nowrap ${tab === "requests" ? "bg-[#133E30] text-white" : "text-[#586D65] hover:text-[#10261F]"}`}>
          <Inbox className="w-4 h-4" /> Permintaan {pendingCount > 0 && <span className="bg-[#F59E0B] text-[#10261F] text-[10px] font-bold rounded-full px-1.5 py-0.5 tabular-metric">{pendingCount}</span>}
        </button>
      </div>

      {tab === "friends" ? (
        friends.length === 0 ? (
          <div className="text-center py-14 bg-white border border-[#DEE3D8] rounded-2xl">
            <div className="text-4xl mb-3">🤝</div>
            <p className="font-bold text-[#10261F]">Belum ada rakan lagi.</p>
            <p className="text-xs text-[#586D65] mt-1">Cari rakan di atas untuk mula menambah!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {friends.map(f => (
              <motion.div key={f.friendship_id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3 p-3.5 bg-white border border-[#DEE3D8] rounded-2xl hover:border-[#133E30]/40 transition-colors cursor-pointer" onClick={() => setSelectedFriend(f)}>
                <AvatarBubble entry={f} size="w-10 h-10" />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-[#10261F] truncate text-sm">{f.nickname}</p>
                  <p className="text-xs text-emerald-700 font-medium">Rakan ✓</p>
                </div>
                <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); setSelectedFriend(f); }} className="text-[#133E30] hover:bg-[#EFF4F0] rounded-xl">
                  <Eye className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); handleRemove(f.friendship_id); }} disabled={actionLoading} className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 rounded-xl">
                  <UserMinus className="w-4 h-4" />
                </Button>
              </motion.div>
            ))}
          </div>
        )
      ) : (
        <div className="space-y-4">
          {pendingIncoming.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-[#586D65] uppercase tracking-wider px-1">Permintaan Masuk</p>
              {pendingIncoming.map(f => (
                <motion.div key={f.friendship_id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3 p-3.5 bg-[#EDF4F0] border border-[#D4E2DA] rounded-2xl">
                  <AvatarBubble entry={f} size="w-10 h-10" />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-[#10261F] truncate text-sm">{f.nickname}</p>
                    <p className="text-xs text-[#133E30]">Ingin menjadi rakan kamu</p>
                  </div>
                  <div className="flex gap-1.5">
                    <Button size="sm" onClick={() => handleAccept(f.friendship_id)} disabled={actionLoading} className="bg-[#133E30] hover:bg-[#1A5240] text-white rounded-xl text-xs px-3 whitespace-nowrap">
                      <Check className="w-3.5 h-3.5 mr-1" /> Terima
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => handleDecline(f.friendship_id)} disabled={actionLoading} className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 rounded-xl px-2.5">
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {pendingOutgoing.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-[#586D65] uppercase tracking-wider px-1">Menunggu Jawapan</p>
              {pendingOutgoing.map(f => (
                <motion.div key={f.friendship_id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3 p-3.5 bg-white border border-[#DEE3D8] rounded-2xl">
                  <AvatarBubble entry={f} size="w-10 h-10" />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-[#10261F] truncate text-sm">{f.nickname}</p>
                    <p className="text-xs text-[#586D65] flex items-center gap-1"><Clock className="w-3 h-3" /> Menunggu jawapan</p>
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => handleRemove(f.friendship_id)} disabled={actionLoading} className="text-[#586D65] hover:bg-[#EFF4F0] rounded-xl text-xs">
                    Batal
                  </Button>
                </motion.div>
              ))}
            </div>
          )}

          {pendingIncoming.length === 0 && pendingOutgoing.length === 0 && (
            <div className="text-center py-14 bg-white border border-[#DEE3D8] rounded-2xl">
              <div className="text-4xl mb-3">📭</div>
              <p className="font-bold text-[#586D65]">Tiada permintaan rakan.</p>
            </div>
          )}
        </div>
      )}

      <FriendProfileModal
        friend={selectedFriend}
        open={!!selectedFriend}
        onOpenChange={(v) => { if (!v) setSelectedFriend(null); }}
      />
    </div>
  );
}