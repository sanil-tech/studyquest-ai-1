// src/components/lesson/blocks/KnowledgeCheckBlock.jsx
// Blok 6: Kuiz Penguasaan PBD (3–5 soalan aneka pilihan dengan penerangan sebenar)

import React, { useState, useMemo } from "react";
import { Award, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { personalize } from "@/lib/personalize";

export default function KnowledgeCheckBlock({ content, studentName, onComplete, isCompleted, onMistake }) {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const questions = useMemo(() => {
    return (content.questions || []).map((q, idx) => ({
      id: idx,
      stem: personalize(q.stem || q.question || `Soalan ${idx + 1}`, studentName),
      options: (q.options || []).map((opt) => personalize(String(opt), studentName)),
      correctIndex: typeof q.correct_index === "number" ? q.correct_index : Number(q.correct_index) || 0,
      explanation: personalize(q.explanation || "", studentName),
      tpLevel: q.tp_level || "",
      misconceptionTag: q.misconception_tag || ""
    }));
  }, [content.questions, studentName]);

  const handleSelect = (qIdx, optIdx) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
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

  const allAnswered = Object.keys(answers).length >= questions.length;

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

  return (
    <div className="p-5 sm:p-6 bg-white border border-[#E2DED2] rounded-2xl space-y-5 text-left">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE2] pb-3">
        <span className="text-xs font-bold text-[#0F5132] flex items-center gap-1.5">
          <Award className="w-4 h-4" /> Ujian Penguasaan PBD
        </span>
        <span className="text-xs font-medium text-[#5C6F64] tabular-nums">
          {questions.length} Soalan · +50 XP
        </span>
      </div>

      <div className="space-y-6">
        {questions.map((q, qIdx) => {
          const selected = answers[qIdx];

          return (
            <div key={qIdx} className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm sm:text-[15px] font-bold text-[#14261D] leading-snug">
                  {qIdx + 1}. {q.stem}
                </p>
                {q.tpLevel && (
                  <span className="text-[11px] font-semibold text-[#5C6F64] shrink-0">
                    {q.tpLevel}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 gap-2">
                {q.options.map((opt, optIdx) => {
                  const isSelected = selected === optIdx;
                  const isCorrect = optIdx === q.correctIndex;
                  const optLetter = String.fromCharCode(65 + optIdx);

                  let style =
                    "bg-[#FAF8F2] border-[#E4E0D4] text-[#1E3128] hover:border-[#0F5132] hover:bg-white";
                  if (submitted) {
                    if (isCorrect) {
                      style = "bg-[#EBF4EE] border-[#0F5132] text-[#0F5132] font-semibold";
                    } else if (isSelected && !isCorrect) {
                      style = "bg-[#FDF2F2] border-[#C94A4A] text-[#9C2B2B]";
                    } else {
                      style = "bg-[#FAF8F2] border-[#ECE8DD] text-[#8B9990]";
                    }
                  } else if (isSelected) {
                    style = "bg-[#0F5132] border-[#0F5132] text-white font-semibold";
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => handleSelect(qIdx, optIdx)}
                      disabled={submitted}
                      className={`w-full min-h-[44px] text-left px-4 py-3 rounded-xl border text-sm transition-colors flex items-center justify-between gap-3 ${style}`}
                    >
                      <span>
                        <strong className="mr-2">{optLetter}.</strong>
                        {opt}
                      </span>
                      {submitted && isCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-[#0F5132] shrink-0" />
                      )}
                      {submitted && isSelected && !isCorrect && (
                        <XCircle className="w-4 h-4 text-[#C94A4A] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {submitted && q.explanation && (
                <div className="p-3.5 bg-[#FAF8F2] border border-[#E6E1D3] rounded-xl text-xs sm:text-sm text-[#2D4036] leading-relaxed">
                  <strong className="text-[#0F5132]">Penerangan: </strong>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {submitted ? (
        <div className="space-y-3 pt-2">
          <div
            className={`p-4 rounded-xl text-center border ${
              score >= 60
                ? "bg-[#EEF5F0] border-[#C3DEC9] text-[#0F5132]"
                : "bg-[#FDF6EA] border-[#ECCFA0] text-[#8F5312]"
            }`}
          >
            <p className="text-base font-bold tabular-nums">
              {score >= 80 ? "Cemerlang" : score >= 60 ? "Bagus" : "Teruskan Usaha"}, {studentName}! Skor: {score}%
            </p>
            <p className="text-xs mt-1 tabular-nums opacity-90">
              {questions.filter((q, i) => answers[i] === q.correctIndex).length} daripada {questions.length} soalan betul
            </p>
          </div>
          <Button
            type="button"
            onClick={onComplete}
            className="w-full h-11 bg-[#0F5132] hover:bg-[#0B3F27] text-white font-semibold text-sm rounded-xl transition-colors"
          >
            {isCompleted ? "Kuiz Selesai" : "Lihat Keputusan & Ganjaran"}
          </Button>
        </div>
      ) : (
        <Button
          type="button"
          onClick={handleSubmit}
          disabled={!allAnswered}
          className="w-full h-11 bg-[#0F5132] hover:bg-[#0B3F27] disabled:opacity-40 text-white font-semibold text-sm rounded-xl transition-colors"
        >
          Semak Jawapan Kuiz
        </Button>
      )}
    </div>
  );
}
