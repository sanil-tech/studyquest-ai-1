import React from "react";
import { useNavigate } from "react-router-dom";
import { Star, Zap, Coins, Flame, BookOpen, Clock, TrendingUp, ArrowRight, X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { getChildDisplayName, getChildAvatar, isAvatarUrl } from "@/lib/childUtils";
import SukuAIInsights from "@/components/parent/ai-insights/SukuAIInsights";
import DiagnosticReportCard from "@/components/parent/DiagnosticReportCard";
import moment from "moment";

/**
 * Full detail panel shown when a child card is clicked.
 * Combines the full stats report + AI Learning Insights.
 */
export default function ChildDetailPanel({ child, onClose }) {
  const navigate = useNavigate();

  const displayName = getChildDisplayName(child);
  const avatar = getChildAvatar(child);
  const avatarIsUrl = isAvatarUrl(avatar);

  const currentXP = child.realProgress?.total_xp || 0;
  const currentLevel = child.realProgress?.level || 1;
  const xpForNext = currentLevel ? currentLevel * 200 : 200;
  const xpPercentage = Math.min(Math.round((currentXP / xpForNext) * 100), 100);

  const streakDays = child.realProgress?.streak_days || 0;
  const coins = child.wallet?.balance || 0;
  const currentTopic = child.latestSession?.topic_name || "Misi Belum Mula";
  const totalStudyMinutes = child.latestSession?.duration_minutes || 0;

  const lastActiveTime = child.realProgress?.last_study_date
    ? moment(child.realProgress.last_study_date).format("DD/MM/YYYY")
    : "Tiada rekod aktif";

  return (
    <div className="space-y-4">
      <Card className="p-5 bg-white border border-[#DEE3D8] rounded-2xl shadow-[0_1px_2px_rgba(16,38,31,0.04)] space-y-4 relative">
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 p-1.5 rounded-lg text-[#586D65] hover:bg-[#EFF4F0] hover:text-[#133E30] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Profile Header */}
        <div className="flex items-center gap-3 pr-8">
          <div className="w-12 h-12 rounded-xl bg-[#EDF4F0] flex items-center justify-center border border-[#D4E2DA] shrink-0 overflow-hidden">
            {avatarIsUrl ? (
              <img src={avatar} alt={displayName} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
            ) : (
              <span className="text-xl select-none">{avatar}</span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-heading text-base font-bold text-[#10261F] truncate">{displayName}</h2>
            {child.full_name && child.full_name !== displayName && (
              <p className="text-xs text-[#586D65] font-medium truncate">{child.full_name}</p>
            )}
            <div className="flex items-center gap-2 mt-1 text-xs text-[#586D65] font-medium">
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3 text-[#637870]" /> {lastActiveTime}
              </span>
              {child.education_level && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{child.education_level}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5 bg-[#F7F8F4] p-3.5 rounded-xl border border-[#DEE3D8]">
          <div className="flex justify-between items-center text-xs font-semibold text-[#3C544B]">
            <span className="flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-[#133E30]" /> Kemajuan Tahap
            </span>
            <span className="tabular-metric text-[#10261F]">{currentXP} / {xpForNext} XP ({xpPercentage}%)</span>
          </div>
          <Progress value={xpPercentage} className="h-2 bg-[#EAEFE7] rounded-full" />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-4 gap-2">
          <div className="bg-[#F7F8F4] border border-[#DEE3D8] p-2.5 rounded-xl flex flex-col items-center justify-center text-center">
            <Star className="w-4 h-4 text-[#133E30] mb-1" />
            <span className="text-xs font-medium text-[#586D65]">Tahap</span>
            <span className="text-sm font-bold text-[#10261F] tabular-metric">{currentLevel}</span>
          </div>
          <div className="bg-[#F7F8F4] border border-[#DEE3D8] p-2.5 rounded-xl flex flex-col items-center justify-center text-center">
            <Zap className="w-4 h-4 text-[#133E30] mb-1" />
            <span className="text-xs font-medium text-[#586D65]">XP</span>
            <span className="text-sm font-bold text-[#10261F] tabular-metric">{currentXP}</span>
          </div>
          <div className="bg-[#F7F8F4] border border-[#DEE3D8] p-2.5 rounded-xl flex flex-col items-center justify-center text-center">
            <Coins className="w-4 h-4 text-amber-600 mb-1" />
            <span className="text-xs font-medium text-[#586D65]">Syiling</span>
            <span className="text-sm font-bold text-[#10261F] tabular-metric">{coins}</span>
          </div>
          <div className="bg-[#F7F8F4] border border-[#DEE3D8] p-2.5 rounded-xl flex flex-col items-center justify-center text-center">
            <Flame className="w-4 h-4 text-amber-700 mb-1" />
            <span className="text-xs font-medium text-[#586D65]">Streak</span>
            <span className="text-sm font-bold text-[#10261F] tabular-metric">{streakDays}</span>
          </div>
        </div>

        {/* Mission Footer Info */}
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-[#EDF4F0] border border-[#D4E2DA] p-3 rounded-xl flex items-center gap-2.5">
            <BookOpen className="w-4 h-4 text-[#133E30] shrink-0" />
            <div className="min-w-0">
              <span className="block text-xs font-medium text-[#586D65]">Topik Semasa</span>
              <span className="text-xs font-bold text-[#10261F] truncate block">{currentTopic}</span>
            </div>
          </div>
          <div className="bg-[#F7F8F4] border border-[#DEE3D8] p-3 rounded-xl flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-[#133E30] shrink-0" />
            <div className="min-w-0">
              <span className="block text-xs font-medium text-[#586D65]">Sesi Terakhir</span>
              <span className="text-xs font-bold text-[#10261F] tabular-metric">{totalStudyMinutes} minit</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate(`/parent/child/${child.id}`)}
          className="w-full flex items-center justify-center gap-1.5 text-sm font-semibold text-[#133E30] hover:text-[#1A5240] py-2 whitespace-nowrap"
        >
          Lihat Laporan Penuh Anak <ArrowRight className="w-4 h-4" />
        </button>
      </Card>

      {/* Diagnostic Report */}
      <div>
        <h3 className="font-heading text-sm font-bold text-[#10261F] mb-2">Keputusan Diagnostik</h3>
        <DiagnosticReportCard childId={child.id} childName={displayName} />
      </div>

      {/* AI Learning Insights */}
      <SukuAIInsights childId={child.id} />
    </div>
  );
}