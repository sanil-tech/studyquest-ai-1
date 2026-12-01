import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Loader2, CheckCircle2, RotateCw, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useDiagnosticAudio } from "@/hooks/useDiagnosticAudio";

export default function DiagnosticImageUploadQuestion({ question, questionNumber, totalQuestions, onAnswerNext }) {
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [imageUrl, setImageUrl] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const fileInputRef = useRef(null);

  // Auto-play instruction
  const { audioUrl, loading: loadingAudio, playAudio } = useDiagnosticAudio(question.id, question.question, true);

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setImageUrl(file_url);
      await analyzeHandwriting(file_url);
    } catch (err) {
      console.error("Upload error:", err);
      alert("Gagal memuat naik gambar. Cuba lagi.");
    } finally {
      setUploading(false);
    }
  };

  const analyzeHandwriting = async (imgUrl) => {
    setAnalyzing(true);
    try {
      const res = await base44.functions.invoke("analyzeHandwriting", {
        image_url: imgUrl,
        target_text: question.correct || question.display || "",
        skill: question._meta?.skill,
        sub_skill: question._meta?.sub_skill,
        question_id: question.id,
      });
      setAiAnalysis(res.data);
    } catch (err) {
      console.error("Handwriting analysis error:", err);
      // Fallback — allow manual submit
      setAiAnalysis({
        overall_score: 0,
        is_correct: false,
        strength: "Pelajar berusaha menulis.",
        needs_practice: "Latihan menulis diperlukan.",
        educational_feedback: "Teruskan berlatih!",
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSubmit = () => {
    setShowResult(true);
  };

  const handleNext = () => {
    onAnswerNext(
      aiAnalysis?.is_correct ?? true,
      {
        imageUrl,
        target: question.correct,
        question: question.display,
        ai_analysis: aiAnalysis,
      }
    );
    setImageUrl(null);
    setShowResult(false);
    setAiAnalysis(null);
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <motion.div
      key={question.id}
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Progress dots */}
      <div className="flex items-center justify-center gap-1.5">
        {Array.from({ length: totalQuestions }).map((_, i) => (
          <div
            key={i}
            className={`h-2 rounded-full transition-all duration-300 ${
              i < questionNumber ? "bg-[#133E30] w-8" : i === questionNumber - 1 ? "bg-[#F59E0B] w-8" : "bg-[#DEE3D8] w-4"
            }`}
          />
        ))}
      </div>

      <p className="text-center text-xs font-semibold text-[#586D65] tabular-metric">
        Soalan {questionNumber} / {totalQuestions} · Tulisan Tangan
      </p>

      {/* Question + what to write */}
      <div className="text-center space-y-3 py-2">
        <p className="font-heading text-lg font-bold text-[#10261F]">{question.question}</p>
        {question.display && (
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="font-heading text-5xl sm:text-6xl font-bold text-[#133E30] py-6 min-h-[100px] flex items-center justify-center bg-[#F7F8F4] border border-[#DEE3D8] rounded-2xl"
          >
            {question.display}
          </motion.div>
        )}
      </div>

      {/* TTS — auto-plays; replay button */}
      <div className="flex items-center justify-center">
        {loadingAudio ? (
          <div className="flex items-center gap-2 text-xs font-semibold text-[#586D65]">
            <div className="w-4 h-4 border-2 border-[#D4E2DA] border-t-[#133E30] rounded-full animate-spin" />
            Sediakan suara...
          </div>
        ) : audioUrl ? (
          <button
            onClick={playAudio}
            className="flex items-center gap-2 bg-[#EDF4F0] border border-[#D4E2DA] hover:bg-[#E1ECE6] text-[#133E30] font-semibold px-4 py-2 rounded-xl text-sm transition-colors whitespace-nowrap"
          >
            <RotateCw className="w-4 h-4" /> Dengar Lagi
          </button>
        ) : null}
      </div>

      {/* Upload / Analyzing / Result */}
      {!showResult && (
        <div className="space-y-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileSelect}
            className="hidden"
          />

          {!imageUrl ? (
            <div className="flex flex-col items-center gap-3">
              <motion.button
                onClick={triggerFileInput}
                whileTap={{ scale: 0.97 }}
                disabled={uploading}
                className="w-20 h-20 rounded-full flex items-center justify-center bg-[#133E30] hover:bg-[#1A5240] text-white transition-colors shadow-sm"
              >
                {uploading ? (
                  <Loader2 className="w-8 h-8 text-white animate-spin" />
                ) : (
                  <Camera className="w-8 h-8 text-white" />
                )}
              </motion.button>
              <p className="text-sm font-semibold text-[#3C544B]">
                {uploading ? "Sedang memuat naik..." : "Ambil gambar tulisan kamu"}
              </p>
            </div>
          ) : analyzing ? (
            <div className="flex flex-col items-center gap-3 py-4">
              <div className="w-16 h-16 rounded-full flex items-center justify-center bg-[#EDF4F0] border border-[#D4E2DA]">
                <Sparkles className="w-7 h-7 text-[#133E30] animate-pulse" />
              </div>
              <p className="text-sm font-semibold text-[#133E30]">
                Suku sedang menganalisis tulisan kamu...
              </p>
              <div className="rounded-2xl overflow-hidden border border-[#DEE3D8] max-w-xs">
                <img src={imageUrl} alt="Tulisan pelajar" className="w-full max-h-40 object-contain bg-white" />
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="relative rounded-2xl overflow-hidden border border-[#D4E2DA]">
                <img src={imageUrl} alt="Tulisan pelajar" className="w-full max-h-64 object-contain bg-white" />
                <div className="absolute top-2.5 right-2.5 bg-[#133E30] text-white rounded-full p-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={triggerFileInput}
                  className="py-3 bg-white hover:bg-[#EFF4F0] text-[#133E30] font-semibold text-sm rounded-xl border border-[#DEE3D8] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <Camera className="w-4 h-4" /> Ambil Semula
                </button>
                <button
                  onClick={handleSubmit}
                  className="py-3 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-sm rounded-xl transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <CheckCircle2 className="w-4 h-4" /> Hantar
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Result with AI handwriting analysis */}
      <AnimatePresence>
        {showResult && aiAnalysis && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            {/* AI Analysis scores */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl p-3 text-center">
                <p className="text-xs font-medium text-[#586D65]">Pembentukan</p>
                <p className={`text-lg font-bold tabular-metric mt-0.5 ${(aiAnalysis.writing_accuracy || 0) >= 70 ? "text-[#133E30]" : "text-[#B45309]"}`}>
                  {aiAnalysis.writing_accuracy || 0}%
                </p>
              </div>
              <div className="bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl p-3 text-center">
                <p className="text-xs font-medium text-[#586D65]">Ruang</p>
                <p className={`text-lg font-bold tabular-metric mt-0.5 ${(aiAnalysis.spacing || 0) >= 70 ? "text-[#133E30]" : "text-[#B45309]"}`}>
                  {aiAnalysis.spacing || 0}%
                </p>
              </div>
              <div className="bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl p-3 text-center">
                <p className="text-xs font-medium text-[#586D65]">Penjajaran</p>
                <p className={`text-lg font-bold tabular-metric mt-0.5 ${(aiAnalysis.alignment || 0) >= 70 ? "text-[#133E30]" : "text-[#B45309]"}`}>
                  {aiAnalysis.alignment || 0}%
                </p>
              </div>
            </div>

            {/* Feedback */}
            <div className={`p-3.5 rounded-xl text-center font-semibold text-sm border ${
              aiAnalysis.is_correct
                ? "bg-[#EDF4F0] text-[#133E30] border-[#D4E2DA]"
                : "bg-amber-50 text-[#92400E] border-amber-200"
            }`}>
              {aiAnalysis.is_correct ? aiAnalysis.strength : aiAnalysis.needs_practice}
            </div>

            {/* Educational feedback */}
            {aiAnalysis.educational_feedback && (
              <div className="bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl p-3.5">
                <div className="flex items-center gap-1.5 mb-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#133E30]" />
                  <p className="text-xs font-semibold text-[#133E30]">Maklum Balas Suku</p>
                </div>
                <p className="text-xs text-[#3C544B] leading-relaxed">{aiAnalysis.educational_feedback}</p>
              </div>
            )}

            <button
              onClick={handleNext}
              className="w-full py-3.5 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-base rounded-xl transition-colors"
            >
              Seterusnya →
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}