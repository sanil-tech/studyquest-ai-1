// src/components/parent/ai-insights/InsightCard.jsx
// Reusable card wrapper for AI insight cards.
import React from "react";
import { Card } from "@/components/ui/card";

export default function InsightCard({ icon: Icon, title, badge, accentColor = "bg-[#EDF4F0] text-[#133E30]", children }) {
  return (
    <Card className="p-4 bg-white rounded-2xl border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className={`p-1.5 rounded-lg shrink-0 ${accentColor}`}>
            <Icon className="w-4 h-4" />
          </div>
          <h3 className="font-heading text-sm font-bold text-[#10261F] truncate">{title}</h3>
        </div>
        {badge && (
          <span className="text-xs font-medium text-[#586D65] whitespace-nowrap shrink-0">
            {badge}
          </span>
        )}
      </div>
      {children}
    </Card>
  );
}