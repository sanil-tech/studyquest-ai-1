// src/components/parent/ai-insights/LearningPatternCard.jsx
// Shows how the child learns — visual/auditory/kinesthetic, evidence, preferred activities.
import React from "react";
import { Brain } from "lucide-react";
import InsightCard from "./InsightCard";

const safeParse = (str) => {
  if (!str) return null;
  if (typeof str === "object") return str;
  try { return JSON.parse(str); } catch { return null; }
};

export default function LearningPatternCard({ report }) {
  const pattern = safeParse(report.learning_pattern);
  if (!pattern) return null;

  return (
    <InsightCard icon={Brain} title="Corak Pembelajaran" accentColor="bg-[#EDF4F0] text-[#133E30]">
      <div className="space-y-2">
        {pattern.pattern_type && (
          <p className="text-xs font-bold text-[#133E30]">
            {pattern.pattern_type}
          </p>
        )}
        {pattern.evidence && (
          <p className="text-xs text-[#3C544B] font-medium leading-relaxed">{pattern.evidence}</p>
        )}
        {pattern.preferred_activities?.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-1 text-xs text-[#586D65] font-medium">
            {pattern.preferred_activities.map((act, i) => (
              <React.Fragment key={i}>
                {i > 0 && <span aria-hidden="true">·</span>}
                <span>✓ {act}</span>
              </React.Fragment>
            ))}
          </div>
        )}
      </div>
    </InsightCard>
  );
}