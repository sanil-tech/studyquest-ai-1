// src/components/lesson/InfographicBlock.jsx
import React, { useState } from "react";
import { personalize } from "@/lib/personalize";
import { bersihkanTeksUntukSuara } from "@/components/lesson/BlockRenderer";
import {
  Image as ImageIcon,
  Sparkles,
  Volume2,
  VolumeX,
  Maximize2,
  X,
  CheckCircle2,
  Tag,
  Lightbulb,
  Info
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function InfographicBlock({
  blockTitle,
  payload = {},
  studentName = "Pengembara",
  onCompleted,
  isCompleted = false
}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);

  // Extract structured fields with backward compatibility fallbacks
  const imageUrl = payload.image_url || payload.media_url || "";
  const title = payload.title || blockTitle || "Infografik Visual";
  const description =
    payload.short_description ||
    payload.summary ||
    (typeof payload.raw_markdown === "string" ? payload.raw_markdown : "") ||
    "";

  const keyPoints =
    Array.isArray(payload.key_points) && payload.key_points.length > 0
      ? payload.key_points
      : Array.isArray(payload.key_takeaways)
      ? payload.key_takeaways
      : [];

  const visualLabels =
    Array.isArray(payload.visual_labels) && payload.visual_labels.length > 0
      ? payload.visual_labels
      : Array.isArray(payload.sections)
      ? payload.sections.map((s) => ({
          label: s.heading || s.title || "Mata Fokus",
          detail: s.content || s.description || "",
          icon: "📌"
        }))
      : [];

  const handleSpeak = () => {
    if (!window.speechSynthesis) return;
    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      return;
    }

    const textToSpeak = `${title}. ${description}. ${keyPoints.join(". ")}`;
    const cleanText = bersihkanTeksUntukSuara(personalize(textToSpeak, studentName));
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = "ms-MY";
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);

    setIsPlaying(true);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="space-y-4 text-left text-[#10261F]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-3 gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#EDF4F0] border border-[#D4E2DA] flex items-center justify-center shrink-0">
            <ImageIcon className="w-4 h-4 text-[#133E30]" />
          </div>
          <div className="min-w-0">
            <span className="text-xs font-semibold text-[#586D65] block">
              Kad Visual Pembelajaran
            </span>
            <h3 className="font-heading text-base font-bold text-[#10261F] truncate">
              {personalize(title, studentName)}
            </h3>
          </div>
        </div>

        <Button
          type="button"
          onClick={handleSpeak}
          variant="ghost"
          size="sm"
          className="h-9 px-3 bg-white hover:bg-[#EFF4F0] text-[#133E30] rounded-xl border border-[#DEE3D8] text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
        >
          {isPlaying ? (
            <>
              <VolumeX className="w-3.5 h-3.5 text-rose-700" />
              <span>Henti</span>
            </>
          ) : (
            <>
              <Volume2 className="w-3.5 h-3.5 text-[#133E30]" />
              <span>Dengar</span>
            </>
          )}
        </Button>
      </div>

      {/* Main Image Banner / Visual Hero */}
      <div className="relative group rounded-2xl overflow-hidden border border-[#DEE3D8] bg-[#F7F8F4]">
        {imageUrl ? (
          <div className="relative">
            <img
              src={imageUrl}
              alt={title}
              className="w-full max-h-[60vh] object-contain mx-auto bg-white transition-transform duration-300 group-hover:scale-[1.01]"
              loading="lazy"
            />
            <button
              onClick={() => setIsZoomed(true)}
              className="absolute top-3 right-3 px-2.5 py-1.5 bg-white/95 hover:bg-[#EFF4F0] text-[#133E30] rounded-xl border border-[#DEE3D8] transition-colors flex items-center gap-1.5 text-xs font-semibold shadow-sm"
              title="Besarkan Imej"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Besarkan</span>
            </button>
          </div>
        ) : (
          <div className="p-6 bg-[#EDF4F0] text-center space-y-2.5">
            <div className="w-11 h-11 mx-auto rounded-xl bg-white border border-[#D4E2DA] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-[#133E30]" />
            </div>
            <h4 className="font-heading text-sm font-bold text-[#10261F]">
              {personalize(title, studentName)}
            </h4>
            <p className="text-xs text-[#586D65] max-w-md mx-auto leading-relaxed">
              Infografik ini memberikan gambaran visual bagi topik ini.
            </p>
          </div>
        )}
      </div>

      {/* Short Description */}
      {description && (
        <div className="p-4 bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#133E30]">
            <Info className="w-3.5 h-3.5" />
            <span>Penerangan Ringkas</span>
          </div>
          <p className="text-xs sm:text-sm text-[#3C544B] leading-relaxed">
            {personalize(description, studentName)}
          </p>
        </div>
      )}

      {/* Key Points Badges / Cards */}
      {keyPoints.length > 0 && (
        <div className="space-y-2.5">
          <span className="text-xs font-semibold text-[#B45309] flex items-center gap-1.5">
            <Lightbulb className="w-3.5 h-3.5 text-[#D97706]" />
            <span>Poin Pembelajaran Utama</span>
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {keyPoints.map((pt, idx) => (
              <div
                key={idx}
                className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl flex items-start gap-2.5"
              >
                <span className="w-5 h-5 rounded-md bg-amber-100 text-[#B45309] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-metric">
                  {idx + 1}
                </span>
                <p className="text-xs text-[#10261F] font-medium leading-snug">
                  {personalize(pt, studentName)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Visual Labels / Elements */}
      {visualLabels.length > 0 && (
        <div className="space-y-2.5">
          <span className="text-xs font-semibold text-[#133E30] flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-[#133E30]" />
            <span>Fokus Elemen Visual</span>
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {visualLabels.map((lbl, idx) => (
              <div
                key={idx}
                className="p-3 bg-white border border-[#DEE3D8] rounded-xl space-y-1"
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm">{lbl.icon || "📌"}</span>
                  <h5 className="text-xs font-bold text-[#10261F]">
                    {personalize(lbl.label || lbl.heading || "", studentName)}
                  </h5>
                </div>
                {(lbl.detail || lbl.content) && (
                  <p className="text-xs text-[#586D65] leading-relaxed pl-6">
                    {personalize(lbl.detail || lbl.content || "", studentName)}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Complete Action Button */}
      {onCompleted && (
        <Button
          onClick={onCompleted}
          className={`w-full h-11 font-semibold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 whitespace-nowrap ${
            isCompleted
              ? "bg-[#EDF4F0] hover:bg-[#D4E2DA] text-[#133E30] border border-[#D4E2DA]"
              : "bg-[#133E30] hover:bg-[#1A5240] text-white"
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>{isCompleted ? "Infografik Selesai" : "Selesai Infografik"}</span>
        </Button>
      )}

      {/* Image Fullscreen Zoom Modal */}
      {isZoomed && imageUrl && (
        <div className="fixed inset-0 z-50 bg-[#10261F]/70 backdrop-blur-sm p-4 sm:p-8 flex flex-col items-center justify-center space-y-4">
          <button
            type="button"
            onClick={() => setIsZoomed(false)}
            className="absolute top-4 right-4 p-2.5 bg-white hover:bg-[#EFF4F0] text-[#10261F] rounded-xl border border-[#DEE3D8] shadow-md"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="max-w-4xl max-h-[85vh] overflow-auto rounded-2xl border border-[#DEE3D8] bg-white p-2 shadow-xl">
            <img src={imageUrl} alt={title} className="w-full h-auto object-contain rounded-xl" />
          </div>
          <p className="text-xs text-white font-semibold">{personalize(title, studentName)}</p>
        </div>
      )}
    </div>
  );
}
