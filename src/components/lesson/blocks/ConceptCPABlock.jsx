// src/components/lesson/blocks/ConceptCPABlock.jsx
// Blok 3: Nota Konsep CPA (Konkrit → Bergambar → Abstrak)
// Memaparkan gambarajah visual SVG berwarna + teks besar mesra umur + suara guru semula jadi

import React, { useState } from "react";
import { BookOpen, Eye, Brain, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { personalize } from "@/lib/personalize";
import MathVisualDiagram from "../MathVisualDiagram";
import TeacherVoiceButton from "../TeacherVoiceButton";
import VisualDiagnosticsOverlay from "../VisualDiagnosticsOverlay";
import FlashcardVisual from "../FlashcardVisual";
import CustomBlockImageFrame from "../CustomBlockImageFrame";
import { extractCpaPhaseDiagnostics } from "@/utils/visualDiagnosticsExtractor";
import { useBlockVisualActions } from "../useBlockVisualActions";

const CPA_PHASES = [
  {
    key: "concrete",
    step: "1",
    label: "Konkrit",
    sublabel: "Objek Sebenar",
    icon: Eye
  },
  {
    key: "pictorial",
    step: "2",
    label: "Bergambar",
    sublabel: "Rajah & Visual",
    icon: BookOpen
  },
  {
    key: "abstract",
    step: "3",
    label: "Abstrak",
    sublabel: "Simbol & Petua",
    icon: Brain
  }
];

export default function ConceptCPABlock({
  content,
  studentName,
  ageTier,
  onComplete,
  isCompleted,
  onUpdateContent,
  showVisualDiagnostics = false,
  lessonMeta = {}
}) {
  const [activePhase, setActivePhase] = useState(0);
  const { generatingKey, notices, regenerate, reset } = useBlockVisualActions({
    lessonMeta,
    onUpdateContent
  });

  const bodyTextClass = ageTier?.bodyTextClass || "text-base leading-relaxed";
  const headingTextClass = ageTier?.headingTextClass || "text-base sm:text-lg font-bold";
  const showAudio = ageTier?.showAudioOnEveryBlock !== false;

  return (
    <div className="p-5 sm:p-6 bg-white border border-[#E2DED2] rounded-2xl space-y-5 text-left">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE2] pb-3">
        <span className="text-xs font-bold text-[#0F5132] flex items-center gap-1.5">
          <BookOpen className="w-4 h-4" /> Nota Konsep (Pendekatan CPA)
        </span>
        <span className="text-xs text-[#5C6F64] font-medium">
          Konkrit · Bergambar · Abstrak
        </span>
      </div>

      {/* Pemilih fasa CPA */}
      <div className="grid grid-cols-3 gap-2 p-1 bg-[#F4F2EA] rounded-xl">
        {CPA_PHASES.map((phase, idx) => {
          const isActive = activePhase === idx;
          const isDone = idx < activePhase;
          return (
            <button
              key={phase.key}
              type="button"
              onClick={() => setActivePhase(idx)}
              className={`py-2.5 px-2 rounded-lg text-center transition-all ${
                isActive
                  ? "bg-white text-[#14261D] shadow-sm font-bold"
                  : isDone
                  ? "text-[#0F5132] font-semibold hover:bg-white/60"
                  : "text-[#5C6F64] font-medium hover:text-[#14261D]"
              }`}
            >
              <div className="text-xs sm:text-[13px] flex items-center justify-center gap-1">
                {isDone && !isActive && <CheckCircle2 className="w-3.5 h-3.5 text-[#0F5132]" />}
                <span>{phase.step}. {phase.label}</span>
              </div>
              <span className="text-[11px] text-[#6B7E73] block mt-0.5">{phase.sublabel}</span>
            </button>
          );
        })}
      </div>

      {CPA_PHASES.map((phase, idx) => {
        if (idx !== activePhase) return null;
        const phaseContent = content[phase.key] || {};
        const PhaseIcon = phase.icon;

        const titleText = personalize(phaseContent.title || phase.label, studentName);
        const explanationText = personalize(phaseContent.explanation || "", studentName);
        const keyTermText =
          phase.key === "abstract" && phaseContent.key_term
            ? `Istilah penting: ${phaseContent.key_term}. ${personalize(
                phaseContent.key_definition || "",
                studentName
              )}`
            : "";
        const narration = `${titleText}. ${explanationText}. ${keyTermText}`;
        const phaseTargetKey = `cpa_${phase.key}`;
        const diagnostics = showVisualDiagnostics
          ? extractCpaPhaseDiagnostics(phase.key, phaseContent, lessonMeta)
          : null;

        const renderPhaseOverlay = (variant) => (
          <VisualDiagnosticsOverlay
            variant={variant}
            diagnostics={diagnostics}
            lessonMeta={lessonMeta}
            isGenerating={generatingKey === phaseTargetKey}
            generationNotice={notices[phaseTargetKey]}
            onRegenerateImage={({ visualStyleId, customInstruction, prompt }) =>
              regenerate({
                targetKey: phaseTargetKey,
                cardType: diagnostics?.cardType,
                cardLabel: diagnostics?.cardLabel,
                diagnostics,
                sourceText: `${titleText} ${explanationText} ${phaseContent.key_term || ""} ${phaseContent.key_definition || ""}`,
                visualStyleId,
                customInstruction,
                prompt,
                applyPatch: (prev, res) => ({
                  ...prev,
                  [phase.key]: {
                    ...(prev[phase.key] || {}),
                    custom_image_url: res.url,
                    visual_style: res.visualStyleId,
                    custom_style_note: customInstruction,
                    image_prompt_enriched: res.prompt
                  }
                })
              })
            }
            onResetImage={() =>
              reset({
                targetKey: phaseTargetKey,
                clearPatch: (prev) => ({
                  ...prev,
                  [phase.key]: {
                    ...(prev[phase.key] || {}),
                    custom_image_url: "",
                    visual_style: "watercolor_storybook",
                    custom_style_note: "",
                    image_prompt_enriched: ""
                  }
                })
              })
            }
          />
        );

        return (
          <div key={phase.key} className="space-y-4">
            <div className="p-4 sm:p-5 bg-[#FAF8F2] border border-[#E6E1D3] rounded-xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <PhaseIcon className="w-4 h-4 text-[#0F5132] shrink-0" />
                  <h4 className={`${headingTextClass} text-[#14261D]`}>{titleText}</h4>
                </div>
                {showAudio && (
                  <TeacherVoiceButton
                    clipId={`cpa-${phase.key}`}
                    text={narration}
                    studentName={studentName}
                    ageTierId={ageTier?.id || "early_primary"}
                    mode="note"
                    label="Dengar Nota Ini"
                  />
                )}
              </div>

              {/* Gambarajah Visual Berwarna atau Ilustrasi AI Tersuai untuk fasa Konkrit, Bergambar & Abstrak */}
              {(phaseContent.custom_image_url || phaseContent.visual || phase.key === "abstract") && (
                <div className="pt-0.5 relative">
                  {phaseContent.custom_image_url ? (
                    <CustomBlockImageFrame
                      imageUrl={phaseContent.custom_image_url}
                      visualStyleId={phaseContent.visual_style}
                      alt={titleText}
                    />
                  ) : phaseContent.visual ? (
                    <MathVisualDiagram
                      visual={phaseContent.visual}
                      contextText={`${titleText} ${explanationText}`}
                    />
                  ) : (
                    <div className="p-3 bg-white border border-[#DCE5DF] rounded-xl">
                      <FlashcardVisual
                        symbol={phaseContent.key_term || ""}
                        term={titleText}
                        definition={`${explanationText} ${phaseContent.key_definition || ""}`}
                        accent="emerald"
                      />
                    </div>
                  )}
                  {showVisualDiagnostics && renderPhaseOverlay("diagram")}
                </div>
              )}

              <p className={`${bodyTextClass} text-[#263A30] whitespace-pre-line`}>
                {explanationText}
              </p>

              {phase.key === "abstract" && phaseContent.key_term && (
                <div className="p-4 bg-[#EEF5F0] border border-[#CCE2D3] rounded-xl space-y-1">
                  <span className="text-xs font-bold text-[#0F5132] block">
                    Istilah Penting KSSR
                  </span>
                  <p className={`${bodyTextClass} text-[#14261D]`}>
                    <strong>{phaseContent.key_term}</strong> —{" "}
                    {personalize(phaseContent.key_definition || "", studentName)}
                  </p>
                </div>
              )}

              {showVisualDiagnostics &&
                !phaseContent.custom_image_url &&
                !phaseContent.visual &&
                phase.key !== "abstract" &&
                renderPhaseOverlay("card")}
            </div>

            {idx < CPA_PHASES.length - 1 ? (
              <Button
                type="button"
                onClick={() => setActivePhase(idx + 1)}
                className="w-full h-12 bg-[#1D3B2E] hover:bg-[#142B21] text-white font-semibold text-sm sm:text-base rounded-xl transition-colors"
              >
                Seterusnya: {CPA_PHASES[idx + 1].step}. {CPA_PHASES[idx + 1].label}
              </Button>
            ) : (
              <Button
                type="button"
                onClick={onComplete}
                className="w-full h-12 bg-[#0F5132] hover:bg-[#0B3F27] text-white font-semibold text-sm sm:text-base rounded-xl transition-colors"
              >
                {isCompleted ? "Nota Konsep Difahami" : "Saya Faham Konsep Ini"}
              </Button>
            )}
          </div>
        );
      })}
    </div>
  );
}
