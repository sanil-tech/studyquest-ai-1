// src/components/parent/ai-insights/ParentSuggestionsCard.jsx
// AI-generated home activities parents can do outside StudyQuest.
import React from "react";
import { Lightbulb } from "lucide-react";
import InsightCard from "./InsightCard";

const safeParse = (str) => {
  if (!str) return [];
  if (Array.isArray(str)) return str;
  try { return JSON.parse(str); } catch { return []; }
};

export default function ParentSuggestionsCard({ report }) {
  const activities = safeParse(report.home_activities);
  if (!activities.length) return null;

  return (
    <InsightCard icon={Lightbulb} title="Aktiviti di Rumah" accentColor="bg-[#EDF4F0] text-[#133E30]">
      <div className="space-y-2">
        {activities.map((act, i) => (
          <div key={i} className="bg-[#F7F8F4] rounded-xl p-3 border border-[#DEE3D8]">
            <div className="flex items-center justify-between gap-2 mb-1">
              <p className="text-xs font-bold text-[#10261F]">{act.name}</p>
              {act.duration && (
                <span className="text-xs font-semibold text-[#133E30] whitespace-nowrap shrink-0 tabular-metric">
                  {act.duration}
                </span>
              )}
            </div>
            {act.purpose && (
              <p className="text-xs text-[#586D65] font-medium leading-relaxed">{act.purpose}</p>
            )}
          </div>
        ))}
      </div>
    </InsightCard>
  );
}