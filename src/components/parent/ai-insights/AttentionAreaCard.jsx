// src/components/parent/ai-insights/AttentionAreaCard.jsx
// Early warning system — educational observations only, never medical diagnoses.
import React from "react";
import { AlertTriangle } from "lucide-react";
import InsightCard from "./InsightCard";

const safeParse = (str) => {
  if (!str) return [];
  if (Array.isArray(str)) return str;
  try { return JSON.parse(str); } catch { return []; }
};

export default function AttentionAreaCard({ report }) {
  const warnings = safeParse(report.early_warnings);
  if (!warnings.length) return null;

  return (
    <InsightCard icon={AlertTriangle} title="Kawasan Perhatian" accentColor="bg-amber-50 text-amber-800 border border-amber-200">
      <div className="space-y-2">
        {warnings.map((w, i) => (
          <div key={i} className="flex items-start gap-2.5 bg-amber-50 rounded-xl p-3 border border-amber-200">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-amber-900">{w.type}</p>
              <p className="text-xs text-[#3C544B] font-medium leading-relaxed mt-0.5">{w.message}</p>
            </div>
          </div>
        ))}
        <p className="text-xs text-[#637870] italic mt-1">
          * Pemerhatian pendidikan sahaja, bukan diagnosis perubatan.
        </p>
      </div>
    </InsightCard>
  );
}