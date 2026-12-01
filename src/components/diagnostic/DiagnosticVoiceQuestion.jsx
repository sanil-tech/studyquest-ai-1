import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, Loader2, Square, RotateCw, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useDiagnosticAudio } from "@/hooks/useDiagnosticAudio";

const ACCURACY_THRESHOLD = 70;

export default function DiagnosticVoiceQuestion({ question, questionNumber, totalQuestions, onAnswerNext }) {
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [showResult, setShowResult] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [manualMode, setManualMode] = useState(false);
  const [micError, setMicError] = useState(false);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const audioFileUrlRef = useRef(null);

  const targetText = question.correct || question.display || "";
  // Auto-play the example reading
  const { audioUrl, loading: loadingAudio, playAudio } = useDiagnosticAudio(question.id, targetText, true);

  const startRecording = async () => {
    setTranscript("");
    setShowResult(false);
    setManualMode(false);
    setAiAnalysis(null);
    setMicError(false);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        stream.getTracks().forEach((track) => track.stop());
        await transcribeAndAnalyze(audioBlob);
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setRecording(true);
    } catch (err) {
      console.error("Mic access error:", err);
      setMicError(true);
      setManualMode(true);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      setTranscribing(true);
    }
  };

  const transcribeAndAnalyze = async (audioBlob) => {
    try {
      // Step 1: Upload audio
      const audioFile = new File([audioBlob], "recording.webm", { type: "audio/webm" });
      const { file_url } = await base44.integrations.Core.UploadFile({ file: audioFile });
      audioFileUrlRef.current = file_url;

      // Step 2: Transcribe
      const transcribeResult = await base44.integrations.Core.TranscribeAudio({ audio_url: file_url });
      const transcriptText = (transcribeResult || "").trim();
      setTranscript(transcriptText);

      // Step 3: AI Voice Analysis (pronunciation, fluency, confidence)
      setTranscribing(false);
      setAnalyzing(true);

      const analysisRes = await base44.functions.invoke("analyzeReadingVoice", {
        audio_url: file_url,
        target_text: targetText,
        transcript: transcriptText,
        skill: question._meta?.skill,
        sub_skill: question._meta?.sub_skill,
        question_id: question.id,
      });

      const analysis = analysisRes.data;
      setAiAnalysis(analysis);
      setIsCorrect(analysis?.is_correct ?? false);
      setShowResult(true);
    } catch (err) {
      console.error("Voice analysis error:", err);
      setManualMode(true);
    } finally {
      setTranscribing(false);
      setAnalyzing(false);
    }
  };

  const handleNext = () => {
    onAnswerNext(isCorrect, {
      transcript,
      accuracy: aiAnalysis?.pronunciation_accuracy || 0,
      target: targetText,
      audio_url: audioFileUrlRef.current,
      ai_analysis: aiAnalysis,
    });
    setTranscript("");
    setShowResult(false);
    setManualMode(false);
    setAiAnalysis(null);
  };

  const handleManualYes = () => {
    setIsCorrect(true);
    setAiAnalysis({
      pronunciation_accuracy: 100,
      fluency_score: 100,
      confidence: 80,
      strength: "Pelajar membaca dengan betul!",
      needs_practice: "Teruskan latihan bacaan.",
      educational_feedback: "Bagus! Pelajar boleh membaca dengan baik.",
    });
    setShowResult(true);
    setManualMode(false);
  };

  const handleManualNo = () => {
    setIsCorrect(false);
    setAiAnalysis({
      pronunciation_accuracy: 0,
      fluency_score: 0,
      confidence: 30,
      strength: "Pelajar sedang berusaha.",
      needs_practice: "Latihan bacaan diperlukan.",
      educational_feedback: "Teruskan berlatih, kamu semakin baik!",
    });
    setShowResult(true);
    setManualMode(false);
  };

  const statement = showResult && aiAnalysis
    ? isCorrect
      ? `🎉 ${aiAnalysis.strength}`
      : `💪 ${aiAnalysis.needs_practice}`
    : "";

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
        Soalan {questionNumber} / {totalQuestions} · Bacaan Suara
      </p>

      {/* Question + display */}
      <div className="text-center space-y-3 py-2">
        <p className="font-heading text-lg font-bold text-[#10261F]">{question.question}</p>
        {question.display && (
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="font-heading text-5xl sm:text-6xl font-bold text-[#133E30] py-6 min-h-[80px] flex items-center justify-center bg-[#F7F8F4] border border-[#DEE3D8] rounded-2xl"
          >
            {question.display}
          </motion.div>
        )}
      </div>

      {/* TTS — auto-plays example, replay button */}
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

      {/* Recording / Analyzing / Manual mode */}
      {!showResult && !manualMode && (
        <div className="flex flex-col items-center gap-3">
          {analyzing ? (
            <>
              <div className="w-20 h-20 rounded-full flex items-center justify-center bg-[#EDF4F0] border border-[#D4E2DA]">
                <Sparkles className="w-8 h-8 text-[#133E30] animate-pulse" />
              </div>
              <p className="text-sm font-semibold text-[#133E30]">
                Suku sedang menganalisis bacaan kamu...
              </p>
            </>
          ) : (
            <>
              <motion.button
                onClick={recording ? stopRecording : startRecording}
                whileTap={{ scale: 0.97 }}
                disabled={transcribing}
                className={`w-20 h-20 rounded-full flex items-center justify-center border-2 transition-colors shadow-sm ${
                  recording
                    ? "bg-rose-600 border-rose-300 animate-pulse"
                    : transcribing
                      ? "bg-[#EFF4F0] border-[#DEE3D8]"
                      : "bg-[#133E30] border-[#1E5845] hover:bg-[#1A5240]"
                }`}
              >
                {transcribing ? (
                  <Loader2 className="w-8 h-8 text-[#133E30] animate-spin" />
                ) : recording ? (
                  <Square className="w-7 h-7 text-white" />
                ) : (
                  <Mic className="w-8 h-8 text-white" />
                )}
              </motion.button>
              <p className="text-sm font-semibold text-[#3C544B] text-center">
                {transcribing
                  ? "Suku sedang menyemak bacaan kamu..."
                  : recording
                    ? "Sila baca sekarang... (Tekan untuk berhenti)"
                    : "Tekan butang dan baca dengan jelas"}
              </p>
              {micError && (
                <p className="text-xs text-[#B45309] font-semibold text-center max-w-xs">
                  Tidak dapat akses mikrofon. Gunakan mod manual di bawah.
                </p>
              )}
            </>
          )}
        </div>
      )}

      {/* Manual mode */}
      {manualMode && !showResult && (
        <div className="bg-[#F7F8F4] border border-[#DEE3D8] rounded-2xl p-5 text-center">
          <p className="text-sm font-semibold text-[#3C544B] mb-2">Adakah pelajar membaca dengan betul?</p>
          <p className="font-heading text-2xl font-bold text-[#133E30] mb-4">"{question.display}"</p>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleManualYes}
              className="py-3 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold rounded-xl transition-colors"
            >
              Ya, Betul
            </button>
            <button
              onClick={handleManualNo}
              className="py-3 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold rounded-xl transition-colors"
            >
              Belum Tepat
            </button>
          </div>
        </div>
      )}

      {/* Result with AI analysis */}
      <AnimatePresence>
        {showResult && aiAnalysis && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            {transcript && (
              <div className="bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl p-3 text-center">
                <p className="text-xs font-medium text-[#586D65] mb-1">Kamu sebut:</p>
                <p className="text-sm font-semibold text-[#10261F]">"{transcript}"</p>
              </div>
            )}

            {/* AI Analysis scores */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl p-3 text-center">
                <p className="text-xs font-medium text-[#586D65]">Sebutan</p>
                <p className={`text-lg font-bold tabular-metric mt-0.5 ${aiAnalysis.pronunciation_accuracy >= 70 ? "text-[#133E30]" : "text-[#B45309]"}`}>
                  {aiAnalysis.pronunciation_accuracy || 0}%
                </p>
              </div>
              <div className="bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl p-3 text-center">
                <p className="text-xs font-medium text-[#586D65]">Kefasihan</p>
                <p className={`text-lg font-bold tabular-metric mt-0.5 ${aiAnalysis.fluency_score >= 70 ? "text-[#133E30]" : "text-[#B45309]"}`}>
                  {aiAnalysis.fluency_score || 0}%
                </p>
              </div>
              <div className="bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl p-3 text-center">
                <p className="text-xs font-medium text-[#586D65]">Keyakinan</p>
                <p className={`text-lg font-bold tabular-metric mt-0.5 ${aiAnalysis.confidence >= 70 ? "text-[#133E30]" : "text-[#B45309]"}`}>
                  {aiAnalysis.confidence || 0}%
                </p>
              </div>
            </div>

            {/* Feedback */}
            <div className={`p-3.5 rounded-xl text-center font-semibold text-sm border ${
              isCorrect
                ? "bg-[#EDF4F0] text-[#133E30] border-[#D4E2DA]"
                : "bg-amber-50 text-[#92400E] border-amber-200"
            }`}>
              {statement}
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