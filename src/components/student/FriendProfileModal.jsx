import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2, Check } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { useStudentData } from "@/hooks/useStudentData";
import { ACHIEVEMENT_TIERS, evaluateAchievements, buildStatsFromData } from "@/lib/achievements";
import { resolveCssAvatar } from "@/lib/avatarSystem";

function FriendAvatar({ user, size = "w-20 h-20" }) {
  const cssAvatar = resolveCssAvatar(user?.profile_picture_url) || resolveCssAvatar(user?.avatar_emoji);
  if (cssAvatar) {
    return (
      <div className={`${size} rounded-full bg-gradient-to-br ${cssAvatar.bg} border-4 border-white/80 shadow-md flex items-center justify-center text-4xl shrink-0`}>
        <span className="select-none">{cssAvatar.emoji}</span>
      </div>
    );
  }
  if (user?.profile_picture_url) {
    return (
      <img
        src={user.profile_picture_url}
        alt={user.nickname}
        referrerPolicy="no-referrer"
        className={`${size} rounded-full object-cover border-4 border-white/80 shadow-md bg-white shrink-0`}
      />
    );
  }
  return (
    <div className={`${size} rounded-full bg-[#EDF4F0] border-4 border-white/80 shadow-md flex items-center justify-center text-4xl shrink-0`}>
      <span className="select-none">{user?.avatar_emoji || "🧑"}</span>
    </div>
  );
}

function StatBox({ icon, label, value }) {
  return (
    <div className="flex flex-col items-center bg-white/10 border border-white/15 rounded-xl py-2 px-3 min-w-[68px]">
      <span className="text-base">{icon}</span>
      <span className="font-heading text-sm font-bold text-white leading-tight mt-0.5 tabular-metric">{value}</span>
      <span className="text-[10px] text-[#C7DCD2] uppercase font-semibold tracking-wide">{label}</span>
    </div>
  );
}

export default function FriendProfileModal({ friend, open, onOpenChange }) {
  const { studentId } = useStudentData();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [profileData, setProfileData] = useState(null);

  useEffect(() => {
    if (!open || !friend?.student_id) return;
    let cancelled = false;
    const fetchProfile = async () => {
      setLoading(true);
      setProfileData(null);
      try {
        const response = await base44.functions.invoke("manageFriends", {
          action: "view_profile",
          friend_id: friend.student_id,
          student_id: studentId,
        });
        const data = response?.data || response;
        if (data?.success && !cancelled) {
          setProfileData(data);
        } else {
          toast({ title: "Gagal", description: data?.error || "Tidak dapat memuatkan profil rakan.", variant: "destructive" });
        }
      } catch {
        if (!cancelled) {
          toast({ title: "Gagal", description: "Ralat pelayan.", variant: "destructive" });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchProfile();
    return () => { cancelled = true; };
  }, [open, friend?.student_id, studentId, toast]);

  const stats = useMemo(() => buildStatsFromData(profileData), [profileData]);
  const evaluated = useMemo(() => evaluateAchievements(stats), [stats]);
  const earnedBadges = evaluated.filter((a) => a.earned);
  const lockedBadges = evaluated.filter((a) => !a.earned);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-[#10261F]/55 backdrop-blur-sm"
          onClick={() => onOpenChange(false)}
        >
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-[#F7F8F4] w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl max-h-[92vh] overflow-y-auto shadow-2xl border border-[#DEE3D8] text-[#10261F]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={() => onOpenChange(false)}
              aria-label="Tutup profil rakan"
              className="sticky top-2.5 float-right z-10 mr-2.5 w-8 h-8 rounded-full bg-white/95 border border-[#DEE3D8] shadow-sm flex items-center justify-center text-[#3C544B] hover:bg-[#EFF4F0] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <Loader2 className="w-9 h-9 text-[#133E30] animate-spin" />
                <p className="mt-3 text-xs font-semibold text-[#586D65] uppercase tracking-wider">Memuat profil rakan...</p>
              </div>
            ) : profileData ? (
              <div className="pb-6">
                {/* Botanical Banner Header */}
                <div className="bg-[#133E30] px-6 pt-10 pb-6 sm:rounded-t-2xl rounded-t-2xl">
                  <div className="flex flex-col items-center text-center">
                    <FriendAvatar user={profileData.user} />
                    <h2 className="font-heading text-xl font-bold text-white mt-3">
                      {profileData.user?.nickname || "Pelajar"}
                    </h2>
                    {profileData.user?.school_name && (
                      <p className="text-xs text-[#D6E5DD] font-medium mt-0.5">{profileData.user.school_name}</p>
                    )}
                    <p className="text-xs text-[#C7DCD2] mt-0.5">
                      {profileData.user?.school_year || ""}
                      {profileData.user?.state ? ` · ${profileData.user.state}` : ""}
                    </p>
                  </div>

                  {/* Stats Row */}
                  <div className="flex items-center justify-center gap-2 mt-4">
                    <StatBox icon="⭐" label="Tahap" value={profileData.progress?.level || 1} />
                    <StatBox icon="⚡" label="XP" value={(profileData.progress?.total_xp || 0).toLocaleString()} />
                    <StatBox icon="🔥" label="Streak" value={profileData.progress?.streak_days || 0} />
                    <StatBox icon="🪙" label="Syiling" value={profileData.wallet?.balance || 0} />
                  </div>
                </div>

                {/* Achievement Summary */}
                <div className="px-5 mt-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-heading text-sm font-bold text-[#10261F]">Lencana Pencapaian</h3>
                    <span className="text-xs font-semibold text-[#133E30] tabular-metric">
                      {earnedBadges.length} / {evaluated.length} diperoleh
                    </span>
                  </div>

                  {/* Earned Badges */}
                  {earnedBadges.length > 0 && (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                      {earnedBadges.map((badge) => {
                        const tierStyle = ACHIEVEMENT_TIERS[badge.tier] || ACHIEVEMENT_TIERS.bronze;
                        return (
                          <div
                            key={badge.id}
                            className={`relative rounded-xl p-2.5 border text-center bg-gradient-to-br ${tierStyle.bg} ${tierStyle.border}`}
                          >
                            <div className="text-2xl">{badge.icon}</div>
                            <p className="text-[10px] font-semibold text-[#10261F] mt-1 leading-tight line-clamp-2">{badge.name}</p>
                            <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#133E30] flex items-center justify-center">
                              <Check className="w-2.5 h-2.5 text-[#FBBF24]" strokeWidth={3} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {earnedBadges.length === 0 && (
                    <div className="text-center py-6 bg-white rounded-2xl border border-[#DEE3D8]">
                      <div className="text-3xl mb-1">🌱</div>
                      <p className="text-xs font-semibold text-[#586D65]">Belum ada lencana lagi</p>
                    </div>
                  )}

                  {/* Locked Badges Preview */}
                  {lockedBadges.length > 0 && (
                    <div className="mt-4">
                      <p className="text-[11px] font-semibold text-[#586D65] uppercase tracking-wider mb-2">Lencana Belum Diperoleh</p>
                      <div className="flex flex-wrap gap-1.5">
                        {lockedBadges.slice(0, 16).map((badge) => (
                          <div
                            key={badge.id}
                            className="w-9 h-9 rounded-lg bg-white border border-[#DEE3D8] flex items-center justify-center text-[#7A8F87]"
                            title={`${badge.name} — ${badge.description}`}
                          >
                            <span className="text-base opacity-45">🔒</span>
                          </div>
                        ))}
                        {lockedBadges.length > 16 && (
                          <div className="w-9 h-9 rounded-lg bg-white border border-[#DEE3D8] flex items-center justify-center text-[10px] font-bold text-[#586D65] tabular-metric">
                            +{lockedBadges.length - 16}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20">
                <div className="text-4xl mb-2">😕</div>
                <p className="text-sm font-semibold text-[#586D65]">Profil tidak tersedia</p>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}