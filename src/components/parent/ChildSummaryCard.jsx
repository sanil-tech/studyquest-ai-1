import React from "react";
import { Coins, Flame, ChevronDown } from "lucide-react";
import { getChildDisplayName, getChildAvatar, isAvatarUrl } from "@/lib/childUtils";

/**
 * Simple, compact child card for the dashboard grid.
 * Click to expand the full detail panel below.
 */
export default function ChildSummaryCard({ child, isSelected = false, onClick }) {
  const displayName = getChildDisplayName(child);
  const avatar = getChildAvatar(child);
  const avatarIsUrl = isAvatarUrl(avatar);

  const currentLevel = child.realProgress?.level || 1;
  const streakDays = child.realProgress?.streak_days || 0;
  const coins = child.wallet?.balance || 0;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left p-3.5 rounded-2xl border transition-colors ${
        isSelected
          ? "bg-[#EDF4F0] border-[#133E30] shadow-[0_1px_2px_rgba(16,38,31,0.06)]"
          : "bg-white border-[#DEE3D8] hover:border-[#8BB5A2]"
      }`}
    >
      <div className="flex items-center gap-2.5">
        <div className="w-10 h-10 rounded-xl bg-[#F7F8F4] flex items-center justify-center border border-[#DEE3D8] shrink-0 overflow-hidden">
          {avatarIsUrl ? (
            <img src={avatar} alt={displayName} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
          ) : (
            <span className="text-lg select-none">{avatar}</span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-heading text-sm font-bold text-[#10261F] truncate">{displayName}</h3>
          <div className="flex items-center gap-1.5 mt-0.5 text-xs text-[#586D65] font-medium">
            <span className="font-semibold text-[#133E30] tabular-metric">
              Lv {currentLevel}
            </span>
            {child.education_level && (
              <>
                <span aria-hidden="true">·</span>
                <span className="truncate">{child.education_level}</span>
              </>
            )}
          </div>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-[#586D65] shrink-0 transition-transform ${isSelected ? "rotate-180 text-[#133E30]" : ""}`}
        />
      </div>

      <div className="flex items-center gap-4 mt-2.5 pt-2.5 border-t border-[#DEE3D8] text-xs font-semibold tabular-metric">
        <span className="flex items-center gap-1 text-amber-800">
          <Coins className="w-3.5 h-3.5 text-amber-600" /> {coins}
        </span>
        <span className="flex items-center gap-1 text-[#133E30]">
          <Flame className="w-3.5 h-3.5 text-[#133E30]" /> {streakDays}h
        </span>
      </div>
    </button>
  );
}