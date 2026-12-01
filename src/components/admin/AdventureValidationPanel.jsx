import React from "react";
import { CheckCircle2, XCircle, AlertCircle, ShieldCheck } from "lucide-react";

/**
 * AdventureValidationPanel Component
 * 
 * Displays schema validation checklist for AdventurePackage objects in Content Studio.
 * 
 * @param {Object} props
 * @param {Object} props.adventurePackage - The AdventurePackage JSON to validate
 */
export function AdventureValidationPanel({ adventurePackage }) {
  if (!adventurePackage) {
    return (
      <div className="p-4 border border-[#DEE3D8] rounded-xl text-xs text-[#586D65] bg-[#F7F8F4]">
        Menunggu data AdventurePackage untuk pengesahan schema...
      </div>
    );
  }

  const {
    world,
    adventure_story,
    otan_companion,
    mission_journey,
    assessment,
    completion_report
  } = adventurePackage;

  // Check 1: Required sections
  const hasSections = Boolean(
    world &&
    adventure_story &&
    otan_companion &&
    mission_journey &&
    assessment &&
    completion_report
  );

  // Check 2: Four mission stages
  const stages = Array.isArray(mission_journey) ? mission_journey.map(m => m.stage) : [];
  const requiredStages = ["DISCOVER", "INTERACT", "PRACTICE", "CHALLENGE"];
  const hasFourStages = requiredStages.every(stage => stages.includes(stage));

  // Check 3: Assessment exists
  const hasAssessment = Boolean(
    assessment &&
    Array.isArray(assessment.quiz) &&
    assessment.quiz.length > 0 &&
    assessment.ai_explanation
  );

  // Check 4: Otan dialogue exists
  const hasOtanDialogue = Boolean(
    otan_companion &&
    otan_companion.greeting &&
    Array.isArray(otan_companion.hint_messages) &&
    otan_companion.hint_messages.length > 0 &&
    Array.isArray(otan_companion.encouragement)
  );

  const checks = [
    {
      id: "sections",
      label: "6 Seksyen Wajib Wujud",
      detail: "World, Story, Otan, Mission Journey, Assessment, Report",
      passed: hasSections
    },
    {
      id: "stages",
      label: "4 Peringkat Misi Kembara",
      detail: "DISCOVER, INTERACT, PRACTICE, CHALLENGE",
      passed: hasFourStages
    },
    {
      id: "assessment",
      label: "Soalan Penilaian & AI Explanation",
      detail: "Kuiz dan syarat penguasaan murid lengkap",
      passed: hasAssessment
    },
    {
      id: "otan",
      label: "Dialog & Petunjuk Maskot Otan",
      detail: "Ucapan aluan, petunjuk, dan pujian lengkap",
      passed: hasOtanDialogue
    }
  ];

  const allPassed = checks.every(c => c.passed);

  return (
    <div className="p-4 border border-[#DEE3D8] rounded-2xl bg-white text-[#10261F] space-y-3 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <div className="flex items-center justify-between pb-2.5 border-b border-[#DEE3D8]">
        <h4 className="font-heading font-bold text-sm text-[#10261F] flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#133E30]" /> Audit Pengesahan Schema
        </h4>
        <span
          className={`text-xs font-semibold flex items-center gap-1 whitespace-nowrap ${
            allPassed ? "text-[#133E30]" : "text-amber-800"
          }`}
        >
          {allPassed ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5" /> Lulus Schema
            </>
          ) : (
            <>
              <AlertCircle className="w-3.5 h-3.5" /> Perlu Perhatian
            </>
          )}
        </span>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {checks.map(check => (
          <div
            key={check.id}
            className={`p-3 rounded-xl border text-xs space-y-0.5 flex items-start gap-2 ${
              check.passed
                ? "bg-[#EDF4F0] border-[#D4E2DA]"
                : "bg-rose-50 border-rose-200"
            }`}
          >
            {check.passed ? (
              <CheckCircle2 className="w-4 h-4 text-[#133E30] shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
            )}
            <div>
              <span className="font-semibold text-[#10261F] block">{check.label}</span>
              <span className="text-xs text-[#586D65]">{check.detail}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AdventureValidationPanel;
