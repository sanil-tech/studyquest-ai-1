import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2, CheckCircle2, ShieldCheck, Layers } from "lucide-react";
import UniversalLessonPreview from "@/components/admin/UniversalLessonPreview";
import { generateKSSRMissionPackage } from "@/services/aiContentEngine";

export default function AIGenerationPanel({
  spCode = "1.1.1",
  spDescription = "",
  skCode = "1.1",
  grade = "Tahun 1",
  subject = "Matematik",
  topic = "Nombor hingga 100",
  mode = "JUNIOR",
  pbdTarget = "TP3",
  onPackageGenerated
}) {
  const [generating, setGenerating] = useState(false);
  const [generatedPackage, setGeneratedPackage] = useState(null);
  const [validationResult, setValidationResult] = useState(null);

  const handleGenerateMission = async () => {
    setGenerating(true);
    setValidationResult(null);

    try {
      const res = await generateKSSRMissionPackage({
        spCode,
        spDescription,
        skCode,
        grade,
        subject,
        topic,
        pbdTarget
      });

      if (res.success) {
        const pkg = res.missionPackage || res.adventurePackage;
        setGeneratedPackage(pkg);
        setValidationResult({ valid: true, errors: [] });
        if (onPackageGenerated) onPackageGenerated(pkg);
      } else {
        setValidationResult({ valid: false, errors: res.validation_errors || ["Gagal mengesahkan skema."] });
      }
    } catch (err) {
      console.error("AI Generation error:", err);
      setValidationResult({ valid: false, errors: [err.message || "Ralat sistem semasa menjana."] });
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Primary Action Header */}
      <div className="p-6 bg-[#133E30] border border-[#1E5845] rounded-2xl text-white shadow-[0_1px_2px_rgba(16,38,31,0.06)] space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/15 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#D6E5DD] font-medium">
              <span>Mod {mode} ({grade})</span>
              <span aria-hidden="true">·</span>
              <span className="text-amber-300 font-semibold">PBD {pbdTarget}</span>
            </div>
            <h3 className="text-lg font-heading font-bold text-white mt-1">
              Jana Pakej Misi 9-Langkah KSSR
            </h3>
            <p className="text-xs text-[#D6E5DD] mt-0.5 tabular-metric">
              SP {spCode}: {spDescription || topic}
            </p>
          </div>

          <Button
            size="lg"
            disabled={generating}
            onClick={handleGenerateMission}
            className="w-full sm:w-auto bg-amber-500 hover:bg-amber-400 text-[#10261F] font-semibold text-sm px-6 h-11 rounded-xl whitespace-nowrap shrink-0 transition-colors flex items-center justify-center gap-2"
          >
            {generating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Menjana Misi AI...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Jana Misi KSSR</span>
              </>
            )}
          </Button>
        </div>

        {/* Validation Status Notice */}
        {validationResult && (
          <div className={`p-4 rounded-xl border text-xs flex items-start gap-3 ${
            validationResult.valid
              ? "bg-[#1A5240] border-[#2C6E58] text-white"
              : "bg-rose-950/60 border-rose-400/40 text-rose-100"
          }`}>
            {validationResult.valid ? (
              <>
                <ShieldCheck className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Sah & Patuh Skema 9-Step Macro Journey</p>
                  <p className="text-xs text-[#D6E5DD] mt-0.5">Kesemua 9 langkah termasuk 4-Blok CPA (Langkah 2) berjaya disahkan.</p>
                </div>
              </>
            ) : (
              <div>
                <p className="font-semibold text-rose-100 mb-1">Ralat Pematuhan Skema:</p>
                <ul className="list-disc list-inside space-y-0.5 text-rose-200 font-mono text-xs">
                  {validationResult.errors.map((err, idx) => (
                    <li key={idx}>{err}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Universal Student Preview Container */}
      {generatedPackage && (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h4 className="text-sm font-heading font-bold text-[#10261F] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#133E30]" /> Pratinjau Simulator Pelajar (Universal Student View)
            </h4>
            <span className="text-xs font-semibold text-[#133E30] flex items-center gap-1 whitespace-nowrap">
              <CheckCircle2 className="w-3.5 h-3.5" /> Berjaya Dijana
            </span>
          </div>

          <div className="bg-white border border-[#DEE3D8] rounded-2xl p-4 sm:p-6 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
            <UniversalLessonPreview lessonPackage={generatedPackage} previewMode={true} />
          </div>
        </div>
      )}
    </div>
  );
}