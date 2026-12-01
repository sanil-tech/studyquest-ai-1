// src/components/parent/ai-insights/RecommendedMissionCard.jsx
// AI-recommended actions and missions for the child.
import React from "react";
import { Target } from "lucide-react";
import InsightCard from "./InsightCard";

const safeParse = (str) => {
  if (!str) return [];
  if (Array.isArray(str)) return str;
  try { return JSON.parse(str); } catch { return []; }
};

export default function RecommendedMissionCard({ report }) {
  const recommendations = safeParse(report.recommendations);
  if (!recommendations.length) return null;

  return (
    <InsightCard icon={Target} title="Misi Disyorkan" accentColor="bg-[#EDF4F0] text-[#133E30]">
      <div className="space-y-2">
        {recommendations.map((rec, i) => (
          <div key={i} className="bg-[#EDF4F0] rounded-xl p-3 border border-[#D4E2DA]">
            <p className="text-xs font-bold text-[#10261F] mb-0.5">{rec.action}</p>
            {rec.mission && (
              <p className="text-xs font-medium text-[#133E30] flex items-center gap-1">
                Misi: {rec.mission}
              </p>
            )}
          </div>
        ))}
      </div>
    </InsightCard>
  );
}