// src/components/lesson/blocks/KnowledgeCheckBlock.jsx
// Blok 6: Kuiz Penguasaan PBD (Visual Gambarajah Setiap Soalan + Bantuan Suara + Mod Fokus Mengikut Umur)
// Untuk Tahun 1–2 (umur 7–8 tahun): lalai 1 soalan setiap skrin dengan rajah besar & butang bacaan suara

import React, { useState, useMemo } from "react";
import {
  Award,
  CheckCircle2,
  XCircle,
  Volume2,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { personalize } from "@/lib/personalize";
import { speakMalay } from "@/lib/ageTierConfig";
import MathVisualDiagram from "../MathVisualDiagram";

export default function KnowledgeCheckBlock({
  content,
  studentName,
  ageTier,
  onComplete,
  isCompleted,
  onMistake
}) {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [singleFocusMode, setSingleFocusMode] = useState(
    ageTier?.quizSingleFocusDefault ?? true
  );
  const [currentQIdx, setCurrentQIdx] = useState(0);

  const speechRate = ageTier?.speechRate || 0.85;
  const headingTextClass = ageTier?.headingTextClass || "text-base sm:text-lg font-bold";
  const optionBtnClass =
    ageTier?.optionBtnClass || "min-h-[54px] text-base font-semibold px-4 py-3.5";
  const bodyTextClass = ageTier?.bodyTextClass || "text-sm sm:text-base leading-relaxed";

  const questions = useMemo(() => {
    return (content.questions || []).map((q, idx) => ({
      id: idx,
      stem: personalize(q.stem || q.question || `Soalan ${idx + 1}`, studentName),
      options: (q.options || []).map((opt) => personalize(String(opt), studentName)),
      correctIndex:
        typeof q.correct_index === "number" ? q.correct_index : Number(q.correct_index) || 0,
      explanation: personalize(q.explanation || "", studentName),
      tpLevel: q.tp_level || "",
      misconceptionTag: q.misconception_tag || "",
      visual: q.visual || null
    }));
  }, [content.questions, studentName]);

  const handleSelect = (qIdx, optIdx) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
  };

  const handleSpeakQuestion = (q, qIdx) => {
    const optionsSpoken = q.options
      .map((opt, idx) => `Pilihan ${String.fromCharCode(65 + idx)}, ${opt}`)
      .join(". ");
    speakMalay(`Soalan ${qIdx + 1}. ${q.stem}. ${optionsSpoken}`, {
      studentName,
      rate: speechRate
    });
  };

  const handleSpeakExplanation = (q) => {
    if (!q.explanation) return;
    speakMalay(`Penerangan jawapan. ${q.explanation}`, {
      studentName,
      rate: speechRate
    });
  };

  const handleSubmit = () => {
    setSubmitted(true);
    questions.forEach((q, idx) => {
      if (answers[idx] !== q.correctIndex && onMistake) {
        onMistake({
          question: q.stem,
          selectedOption: q.options[answers[idx]],
          correctOption: q.options[q.correctIndex],
          misconceptionTag: q.misconceptionTag
        });
      }
    });
  };

  const score = useMemo(() => {
    if (!submitted) return 0;
    let correct = 0;
    questions.forEach((q, idx) => {
      if (answers[idx] === q.correctIndex) correct++;
    });
    return Math.round((correct / Math.max(questions.length, 1)) * 100);
  }, [submitted, answers, questions]);

  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount >= questions.length;

  if (questions.length === 0) {
    return (
      <div className="p-6 bg-white rounded-2xl border border-[#E2DED2] text-center space-y-3">
        <Award className="w-8 h-8 text-[#0F5132] mx-auto" />
        <p className="text-sm font-semibold text-[#14261D]">Tiada soalan kuiz untuk blok ini.</p>
        <Button
          type="button"
          onClick={onComplete}
          className="bg-[#0F5132] hover:bg-[#0B3F27] text-white font-semibold rounded-xl"
        >
          Teruskan
        </Button>
      </div>
    );
  }

  const renderQuestionCard = (q, qIdx) => {
    const selected = answers[qIdx];

    return (
      <div key={qIdx} className="space-y-4">
        {/* Bar atas soalan: Nombor, Tahap PBD & Butang Dengar Soalan */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold text-[#4B5F53]">
            <span>
              Soalan {qIdx + 1} daripada {questions.length}
            </span>
            {q.tpLevel && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#0F5132]">{q.tpLevel}</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleSpeakQuestion(q, qIdx)}
            className="px-3 py-1.5 rounded-xl bg-[#EEF5F0] hover:bg-[#DFECE3] border border-[#C6DFCE] text-[#0F5132] text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <Volume2 className="w-4 h-4" /> Dengar Soalan & Pilihan
          </button>
        </div>

        {/* Teks soalan jelas dan besar */}
        <p className={`${headingTextClass} text-[#14261D] leading-snug`}>
          {qIdx + 1}. {q.stem}
        </p>

        {/* Gambarajah Visual Soalan untuk bantu murid Tahun 1 memahami tanpa bergantung pada bacaan semata-mata */}
        {q.visual && (
          <div className="py-1">
            <MathVisualDiagram visual={q.visual} />
          </div>
        )}

        {/* Pilihan jawapan dengan sasaran sentuhan mesra kanak-kanak */}
        <div className="grid grid-cols-1 gap-2.5">
          {q.options.map((opt, optIdx) => {
            const isSelected = selected === optIdx;
            const isCorrect = optIdx === q.correctIndex;
            const optLetter = String.fromCharCode(65 + optIdx);

            let style =
              "bg-[#FAF8F2] border-[#E4E0D4] text-[#1E3128] hover:border-[#0F5132] hover:bg-white";
            let letterStyle = "bg-white border border-[#DED9CA] text-[#14261D]";

            if (submitted) {
              if (isCorrect) {
                style = "bg-[#EBF4EE] border-[#0F5132] text-[#0F5132] font-bold";
                letterStyle = "bg-[#0F5132] border-[#0F5132] text-white";
              } else if (isSelected && !isCorrect) {
                style = "bg-[#FDF2F2] border-[#C94A4A] text-[#9C2B2B]";
                letterStyle = "bg-[#C94A4A] border-[#C94A4A] text-white";
              } else {
                style = "bg-[#FAF8F2] border-[#ECE8DD] text-[#8B9990]";
                letterStyle = "bg-[#F2EFE7] border-[#E5E1D6] text-[#9AA89F]";
              }
            } else if (isSelected) {
              style = "bg-[#0F5132] border-[#0F5132] text-white font-bold";
              letterStyle = "bg-white/20 border-white/30 text-white";
            }

            return (
              <button
                key={optIdx}
                type="button"
                onClick={() => handleSelect(qIdx, optIdx)}
                disabled={submitted}
                className={`w-full text-left rounded-xl border transition-colors flex items-center justify-between gap-3 ${optionBtnClass} ${style}`}
              >
                <span className="flex items-center gap-3">
                  <span
                    className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 ${letterStyle}`}
                  >
                    {optLetter}
                  </span>
                  <span className="leading-snug">{opt}</span>
                </span>
                {submitted && isCorrect && (
                  <CheckCircle2 className="w-5 h-5 text-[#0F5132] shrink-0" />
                )}
                {submitted && isSelected && !isCorrect && (
                  <XCircle className="w-5 h-5 text-[#C94A4A] shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Penerangan jawapan selepas disemak + butang dengar */}
        {submitted && q.explanation && (
          <div className="p-4 bg-[#FAF8F2] border border-[#E6E1D3] rounded-xl space-y-2">
            <div className="flex items-center justify-between gap-2">
              <strong className="text-xs font-bold text-[#0F5132]">Penerangan Jawapan</strong>
              <button
                type="button"
                onClick={() => handleSpeakExplanation(q)}
                className="px-2.5 py-1 rounded-lg bg-white hover:bg-[#EEF5F0] border border-[#DCE5DF] text-[#0F5132] text-[11px] font-bold flex items-center gap-1 transition-colors"
              >
                <Volume2 className="w-3.5 h-3.5" /> Dengar
              </button>
            </div>
            <p className={`${bodyTextClass} text-[#2D4036]`}>{q.explanation}</p>
          </div>
        )}
      </div>
    );
  };

  const activeQuestion = questions[currentQIdx] || questions[0];

  return (
    <div className="p-5 sm:p-6 bg-white border border-[#E2DED2] rounded-2xl space-y-5 text-left">
      {/* Header Kuiz + Butang Tukar Mod Fokus (1 Soalan vs Semua) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE2] pb-3">
        <span className="text-xs font-bold text-[#0F5132] flex items-center gap-1.5">
          <Award className="w-4 h-4" /> Ujian Penguasaan PBD
        </span>
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-[#5C6F64] tabular-nums">
            {answeredCount}/{questions.length} Dijawab · +50 XP
          </span>
          <button
            type="button"
            onClick={() => setSingleFocusMode((prev) => !prev)}
            className="text-xs font-semibold text-[#0F5132] hover:underline"
          >
            {singleFocusMode ? "Lihat Semua" : "Mod 1 Soalan"}
          </button>
        </div>
      </div>

      {singleFocusMode ? (
        <div className="space-y-5">
          {/* Pemilih nombor soalan pantas */}
          <div className="flex items-center gap-2 flex-wrap">
            {questions.map((q, idx) => {
              const isCurrent = idx === currentQIdx;
              const isAnswered = answers[idx] !== undefined;
              const isCorrect = submitted && answers[idx] === q.correctIndex;
              const isWrong = submitted && answers[idx] !== q.correctIndex;

              let tabStyle =
                "bg-[#F7F5EE] border-[#E4E0D4] text-[#5C6F64] hover:border-[#0F5132]";
              if (submitted) {
                if (isCorrect) {
                  tabStyle = isCurrent
                    ? "bg-[#0F5132] border-[#0F5132] text-white"
                    : "bg-[#EBF4EE] border-[#BBD9C6] text-[#0F5132]";
                } else if (isWrong) {
                  tabStyle = isCurrent
                    ? "bg-[#C94A4A] border-[#C94A4A] text-white"
                    : "bg-[#FDF2F2] border-[#F0C6C6] text-[#9C2B2B]";
                }
              } else if (isCurrent) {
                tabStyle = "bg-[#0F5132] border-[#0F5132] text-white";
              } else if (isAnswered) {
                tabStyle = "bg-[#EBF4EE] border-[#BBD9C6] text-[#0F5132]";
              }

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentQIdx(idx)}
                  className={`w-10 h-10 rounded-xl border text-sm font-bold tabular-nums transition-colors ${tabStyle}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {/* Kad soalan aktif */}
          <div className="p-4 sm:p-5 bg-[#FDFCF9] border border-[#EAE5D8] rounded-2xl">
            {renderQuestionCard(activeQuestion, currentQIdx)}
          </div>

          {/* Navigasi soalan sebelum / seterusnya */}
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setCurrentQIdx((prev) => Math.max(0, prev - 1))}
              disabled={currentQIdx === 0}
              className="px-4 py-2.5 rounded-xl bg-[#F7F5EE] border border-[#E2DED2] text-[#3A4D43] text-xs sm:text-sm font-semibold flex items-center gap-1.5 hover:bg-[#EFECE2] disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" /> Sebelumnya
            </button>

            {currentQIdx < questions.length - 1 ? (
              <button
                type="button"
                onClick={() =>
                  setCurrentQIdx((prev) => Math.min(questions.length - 1, prev + 1))
                }
                className="px-4 py-2.5 rounded-xl bg-[#1D3B2E] hover:bg-[#142B21] text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors"
              >
                Soalan Seterusnya <ChevronRight className="w-4 h-4" />
              </button>
            ) : !submitted ? (
              <Button
                type="button"
                onClick={handleSubmit}
                disabled={!allAnswered}
                className="h-11 px-5 bg-[#0F5132] hover:bg-[#0B3F27] disabled:opacity-40 text-white font-semibold text-sm rounded-xl transition-colors"
              >
                Semak Jawapan Kuiz
              </Button>
            ) : (
              <span className="text-xs font-semibold text-[#0F5132]">
                Soalan Terakhir
              </span>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {questions.map((q, qIdx) => (
            <div
              key={qIdx}
              className="p-4 sm:p-5 bg-[#FDFCF9] border border-[#EAE5D8] rounded-2xl"
            >
              {renderQuestionCard(q, qIdx)}
            </div>
          ))}
        </div>
      )}

      {/* Bahagian Keputusan & Tindakan Akhir */}
      {submitted ? (
        <div className="space-y-3 pt-2">
          <div
            className={`p-4 rounded-xl text-center border ${
              score >= 60
                ? "bg-[#EEF5F0] border-[#C3DEC9] text-[#0F5132]"
                : "bg-[#FDF6EA] border-[#ECCFA0] text-[#8F5312]"
            }`}
          >
            <p className="text-base sm:text-lg font-bold tabular-nums">
              {score >= 80 ? "Cemerlang" : score >= 60 ? "Bagus" : "Teruskan Usaha"},{" "}
              {studentName}! Skor: {score}%
            </p>
            <p className="text-xs sm:text-sm mt-1 tabular-nums opacity-90">
              {questions.filter((q, i) => answers[i] === q.correctIndex).length} daripada{" "}
              {questions.length} soalan betul
            </p>
          </div>
          <Button
            type="button"
            onClick={onComplete}
            className="w-full h-12 bg-[#0F5132] hover:bg-[#0B3F27] text-white font-semibold text-sm sm:text-base rounded-xl transition-colors"
          >
            {isCompleted ? "Kuiz Selesai" : "Lihat Keputusan & Ganjaran"}
          </Button>
        </div>
      ) : (
        !singleFocusMode && (
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={!allAnswered}
            className="w-full h-12 bg-[#0F5132] hover:bg-[#0B3F27] disabled:opacity-40 text-white font-semibold text-sm sm:text-base rounded-xl transition-colors"
          >
            Semak Jawapan Kuiz
          </Button>
        )
      )}
    </div>
  );
}
