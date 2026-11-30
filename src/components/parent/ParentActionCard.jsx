import React from "react";
import { useNavigate } from "react-router-dom";
import { Lightbulb, ArrowRight, CheckCircle2 } from "lucide-react";

export default function ParentActionCard({
  childName,
  weakSubtopic,
  tpLevel,
  remediationHint,
  onAction,
}) {
  const navigate = useNavigate();
  const displayName = childName || "Anak anda";

  const handleActionClick = () => {
    if (onAction) {
      onAction();
    } else {
      navigate("/parent/report");
    }
  };

  if (!weakSubtopic) {
    return (
      <div className="bg-white border border-[#D4E3DA] rounded-2xl p-5 flex items-start gap-4">
        <div className="w-10 h-10 rounded-xl bg-[#EAF3EE] text-[#133E30] flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#135D43]">
            Penguasaan Baik · TP5–TP6
          </p>
          <h4 className="font-heading text-base font-bold text-[#10261F] mt-0.5">
            Prestasi {displayName} berada pada tahap memberangsangkan
          </h4>
          <p className="text-sm text-[#586D65] mt-1 leading-relaxed">
            Tiada topik pemulihan kritikal buat masa ini. Teruskan rutin belajar harian untuk mengekalkan momentum.
          </p>
        </div>
      </div>
    );
  }

  const levelLabel = tpLevel <= 2 ? "Tahap Asas (TP1–2)" : "Tahap Perkembangan (TP3–4)";

  return (
    <div className="bg-white border border-[#F0D3B8] rounded-2xl p-5 flex items-start gap-4">
      <div className="w-10 h-10 rounded-xl bg-[#FEF4E6] text-[#B45309] flex items-center justify-center shrink-0">
        <Lightbulb className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-[#B45309]">
          Perlu Bimbingan · {levelLabel}
        </p>
        <h4 className="font-heading text-base font-bold text-[#10261F] mt-0.5">
          Fokus Ulangkaji: {weakSubtopic}
        </h4>
        <p className="text-sm text-[#586D65] mt-1.5 leading-relaxed">
          {remediationHint ||
            `Cuba semak semula kefahaman ${displayName} dengan latihan asas berkaitan ${weakSubtopic}.`}
        </p>

        <button
          type="button"
          onClick={handleActionClick}
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#133E30] hover:text-[#1E5C47] transition-colors"
        >
          <span>Lihat Laporan &amp; Modul Ulangkaji</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
