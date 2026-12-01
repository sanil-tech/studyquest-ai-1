import { Loader2, Volume2 } from "lucide-react";

export default function TTSButton({ loading, audioUrl, onPlay, label = "Dengar Soalan" }) {
  if (loading) {
    return (
      <div className="flex items-center gap-2 text-xs font-semibold text-[#586D65]">
        <Loader2 className="w-4 h-4 animate-spin text-[#133E30]" /> Sedang sediakan audio...
      </div>
    );
  }
  if (!audioUrl) return null;
  return (
    <button
      onClick={onPlay}
      className="flex items-center gap-2 bg-[#EDF4F0] hover:bg-[#D4E2DA] border border-[#D4E2DA] text-[#133E30] font-semibold px-4 py-2 rounded-xl text-sm transition-colors whitespace-nowrap"
    >
      <Volume2 className="w-4 h-4" /> {label}
    </button>
  );
}