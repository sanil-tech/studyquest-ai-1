import WangPilotCheck from "./WangPilotCheck";
// src/components/lesson/blocks/KnowledgeCheckBlock.jsx
// Blok 6: Kuiz Penguasaan PBD
// Menyokong Bank 10+ Soalan PBD dengan penggiliran soalan baharu & rawak pilihan jawapan
// pada setiap sesi ulangkaji, gambarajah visual setiap soalan & bacaan Suara Guru.

import React, { useState, useMemo, useCallback, useEffect } from "react";
import {
  Award,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Shuffle,
  RefreshCcw
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { personalize } from "@/lib/personalize";
import { stopTeacherVoice } from "@/lib/teacherVoice";
import MathVisualDiagram from "../MathVisualDiagram";
import TeacherVoiceButton from "../TeacherVoiceButton";
import VisualDiagnosticsOverlay from "../VisualDiagnosticsOverlay";
import CustomBlockImageFrame from "../CustomBlockImageFrame";
import { extractKnowledgeCheckQuestionDiagnostics } from "@/utils/visualDiagnosticsExtractor";
import { useBlockVisualActions } from "../useBlockVisualActions";

function shuffleArray(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function readSeenIndices(bankId) {
  if (!bankId || typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(`studyquest_pbd_seen_${bankId}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveSeenIndices(bankId, indices) {
  if (!bankId || typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      `studyquest_pbd_seen_${bankId}`,
      JSON.stringify(indices)
    );
  } catch {
    // Ignore storage quota errors
  }
}

function shuffleQuestionOptions(q) {
  const indexed = q.options.map((text, idx) => ({
    text,
    isCorrect: idx === q.correctIndex
  }));
  const shuffled = shuffleArray(indexed);
  const newCorrectIndex = Math.max(
    0,
    shuffled.findIndex((item) => item.isCorrect)
  );
  return {
    ...q,
    options: shuffled.map((item) => item.text),
    correctIndex: newCorrectIndex
  };
}

function selectRotatedQuestions({
  bank,
  bankId,
  roundSize,
  includeAll,
  avoidIndices = []
}) {
  if (bank.length === 0) return [];

  if (includeAll || bank.length <= roundSize) {
    return shuffleArray(bank).map(shuffleQuestionOptions);
  }

  const storedSeen = readSeenIndices(bankId);
  const seenSet = new Set([...storedSeen, ...avoidIndices]);

  let unseen = bank.filter((q) => !seenSet.has(q.origIdx));
  let seen = bank.filter((q) => seenSet.has(q.origIdx));

  let chosen = [];
  if (unseen.length >= roundSize) {
    chosen = shuffleArray(unseen).slice(0, roundSize);
    const updatedSeen = [...seenSet, ...chosen.map((q) => q.origIdx)];
    if (updatedSeen.length >= bank.length) {
      // Semua soalan bank telah dilalui — simpan set terkini sahaja supaya pusingan depan mula segar
      saveSeenIndices(
        bankId,
        chosen.map((q) => q.origIdx)
      );
    } else {
      saveSeenIndices(bankId, updatedSeen);
    }
  } else {
    // Ambil semua soalan belum dilihat + lengkapkan daripada soalan lama secara rawak
    const needed = roundSize - unseen.length;
    const avoidImmediate = new Set(avoidIndices);
    const olderSeen = seen.filter((q) => !avoidImmediate.has(q.origIdx));
    const fillerPool =
      olderSeen.length >= needed ? olderSeen : seen;
    chosen = [
      ...shuffleArray(unseen),
      ...shuffleArray(fillerPool).slice(0, needed)
    ];
    saveSeenIndices(
      bankId,
      chosen.map((q) => q.origIdx)
    );
  }

  return shuffleArray(chosen).map(shuffleQuestionOptions);
}

export default function KnowledgeCheckBlock(props) {
  return props.content?.studio_core_bonus ? <WangPilotCheck {...props} /> : <LegacyKnowledgeCheckBlock {...props} />;
}
function LegacyKnowledgeCheckBlock({
  content,
  studentName,
  ageTier,
  onComplete,
  isCompleted,
  onMistake,
  onUpdateContent,
  showVisualDiagnostics = false,
  lessonMeta = {}
}) {
  const { generatingKey, notices, regenerate, reset } = useBlockVisualActions({
    lessonMeta,
    onUpdateContent
  });

  const bankId = content.bank_id || "default_pbd";
  const defaultRoundSize = Number(content.quiz_round_size) || 5;

  const fullBank = useMemo(() => {
    return (content.questions || []).map((q, idx) => ({
      origIdx: idx,
      stem: personalize(q.stem || q.question || `Soalan ${idx + 1}`, studentName),
      options: (q.options || []).map((opt) => personalize(String(opt), studentName)),
      correctIndex:
        typeof q.correct_index === "number"
          ? q.correct_index
          : Number(q.correct_index) || 0,
      explanation: personalize(q.explanation || "", studentName),
      tpLevel: q.tp_level || "",
      misconceptionTag: q.misconception_tag || "",
      visual: q.visual || null,
      custom_image_url: q.custom_image_url || "",
      visual_style: q.visual_style || "watercolor_storybook",
      custom_style_note: q.custom_style_note || "",
      image_prompt_enriched: q.image_prompt_enriched || ""
    }));
  }, [content.questions, studentName]);

  const hasLargeBank = fullBank.length > defaultRoundSize;

  const [includeAllQuestions, setIncludeAllQuestions] = useState(false);
  const [roundNumber, setRoundNumber] = useState(1);
  const [questions, setQuestions] = useState(() =>
    selectRotatedQuestions({
      bank: fullBank,
      bankId,
      roundSize: defaultRoundSize,
      includeAll: false
    })
  );
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [singleFocusMode, setSingleFocusMode] = useState(
    ageTier?.quizSingleFocusDefault ?? true
  );
  const [currentQIdx, setCurrentQIdx] = useState(0);

  // Segerakkan semula jika modul pelajaran atau bank soalan berubah
  const bankSignature = `${bankId}::${defaultRoundSize}::${fullBank.length}`;
  useEffect(() => {
    setIncludeAllQuestions(false);
    setRoundNumber(1);
    setAnswers({});
    setSubmitted(false);
    setCurrentQIdx(0);
    setQuestions(
      selectRotatedQuestions({
        bank: fullBank,
        bankId,
        roundSize: defaultRoundSize,
        includeAll: false
      })
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bankSignature]);

  // Kemas kini imej tersuai soalan tanpa menetapkan semula pusingan atau soalan aktif
  useEffect(() => {
    setQuestions((prev) =>
      prev.map((q) => {
        const latest = fullBank.find((b) => b.origIdx === q.origIdx);
        if (!latest) return q;
        return {
          ...q,
          custom_image_url: latest.custom_image_url,
          visual_style: latest.visual_style,
          custom_style_note: latest.custom_style_note,
          image_prompt_enriched: latest.image_prompt_enriched
        };
      })
    );
  }, [fullBank]);

  const startFreshRound = useCallback(
    (nextIncludeAll = includeAllQuestions) => {
      stopTeacherVoice();
      const prevIds = questions.map((q) => q.origIdx);
      const freshSet = selectRotatedQuestions({
        bank: fullBank,
        bankId,
        roundSize: defaultRoundSize,
        includeAll: nextIncludeAll,
        avoidIndices: prevIds
      });
      setQuestions(freshSet);
      setAnswers({});
      setSubmitted(false);
      setCurrentQIdx(0);
      setRoundNumber((prev) => prev + 1);
    },
    [fullBank, bankId, defaultRoundSize, includeAllQuestions, questions]
  );

  const handleToggleBankMode = () => {
    const nextVal = !includeAllQuestions;
    setIncludeAllQuestions(nextVal);
    startFreshRound(nextVal);
  };

  const ageTierId = ageTier?.id || "early_primary";
  const headingTextClass = ageTier?.headingTextClass || "text-base sm:text-lg font-bold";
  const optionBtnClass =
    ageTier?.optionBtnClass || "min-h-[54px] text-base font-semibold px-4 py-3.5";
  const bodyTextClass = ageTier?.bodyTextClass || "text-sm sm:text-base leading-relaxed";

  const handleSelect = (qIdx, optIdx) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
  };

  const handleSubmit = () => {
    stopTeacherVoice();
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
  const allAnswered = answeredCount >= questions.length && questions.length > 0;

  if (fullBank.length === 0) {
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
    const optionsSpoken = q.options
      .map((opt, idx) => `Pilihan ${String.fromCharCode(65 + idx)}: ${opt}`)
      .join(". ");
    const questionNarration = `${q.stem} ${optionsSpoken}.`;

    return (
      <div key={`${roundNumber}-${q.origIdx}-${qIdx}`} className="space-y-4">
        {/* Bar atas soalan */}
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

          <TeacherVoiceButton
            clipId={`quiz-r${roundNumber}-q${q.origIdx}`}
            text={questionNarration}
            studentName={studentName}
            ageTierId={ageTierId}
            mode="quiz"
            label="Dengar Soalan & Pilihan"
          />
        </div>

        {/* Teks soalan */}
        <p className={`${headingTextClass} text-[#14261D] leading-snug`}>
          {qIdx + 1}. {q.stem}
        </p>

        {/* Gambarajah Visual Soalan atau Ilustrasi AI Tersuai */}
        {(() => {
          const qDiagnostics = showVisualDiagnostics
            ? extractKnowledgeCheckQuestionDiagnostics(q, qIdx)
            : null;
          const qTargetKey = `question_${q.origIdx}`;

          const renderQOverlay = (variant) => (
            <VisualDiagnosticsOverlay
              variant={variant}
              diagnostics={qDiagnostics}
              lessonMeta={lessonMeta}
              isGenerating={generatingKey === qTargetKey}
              generationNotice={notices[qTargetKey]}
              onRegenerateImage={({ visualStyleId, customInstruction, prompt }) =>
                regenerate({
                  targetKey: qTargetKey,
                  cardType: "KNOWLEDGE_CHECK_QUESTION",
                  cardLabel: qDiagnostics?.cardLabel,
                  diagnostics: qDiagnostics,
                  sourceText: `${q.stem || ""} ${(q.options || []).join(" ")}`,
                  visualStyleId,
                  customInstruction,
                  prompt,
                  applyPatch: (prev, res) => {
                    const nextQuestions = [...(prev.questions || [])];
                    if (nextQuestions[q.origIdx]) {
                      nextQuestions[q.origIdx] = {
                        ...nextQuestions[q.origIdx],
                        custom_image_url: res.url,
                        visual_style: res.visualStyleId,
                        custom_style_note: customInstruction,
                        image_prompt_enriched: res.prompt
                      };
                    }
                    return { ...prev, questions: nextQuestions };
                  }
                })
              }
              onResetImage={() =>
                reset({
                  targetKey: qTargetKey,
                  clearPatch: (prev) => {
                    const nextQuestions = [...(prev.questions || [])];
                    if (nextQuestions[q.origIdx]) {
                      nextQuestions[q.origIdx] = {
                        ...nextQuestions[q.origIdx],
                        custom_image_url: "",
                        visual_style: "watercolor_storybook",
                        custom_style_note: "",
                        image_prompt_enriched: ""
                      };
                    }
                    return { ...prev, questions: nextQuestions };
                  }
                })
              }
            />
          );

          return (
            <>
              {(q.custom_image_url || q.visual) && (
                <div className="py-1 relative">
                  {q.custom_image_url ? (
                    <CustomBlockImageFrame
                      imageUrl={q.custom_image_url}
                      visualStyleId={q.visual_style}
                      alt={q.stem || `Ilustrasi soalan ${qIdx + 1}`}
                      compact
                    />
                  ) : (
                    <MathVisualDiagram visual={q.visual} contextText={q.stem} />
                  )}
                  {showVisualDiagnostics && renderQOverlay("diagram")}
                </div>
              )}
              {showVisualDiagnostics && !q.custom_image_url && !q.visual && renderQOverlay("card")}
            </>
          );
        })()}

        {/* Pilihan jawapan */}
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

        {/* Penerangan jawapan */}
        {submitted && q.explanation && (
          <div className="p-4 bg-[#FAF8F2] border border-[#E6E1D3] rounded-xl space-y-2">
            <div className="flex items-center justify-between gap-2">
              <strong className="text-xs font-bold text-[#0F5132]">Penerangan Jawapan</strong>
              <TeacherVoiceButton
                clipId={`quiz-r${roundNumber}-exp${q.origIdx}`}
                text={`Penerangan jawapan. ${q.explanation}`}
                studentName={studentName}
                ageTierId={ageTierId}
                mode="note"
                label="Dengar"
                variant="compact"
              />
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
      {/* Header Kuiz + Maklumat Bank Soalan PBD & Kawalan Ulangkaji */}
      <div className="space-y-2 border-b border-[#EFECE2] pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-[#0F5132] flex items-center gap-1.5">
            <Award className="w-4 h-4" /> Ujian Penguasaan PBD
          </span>
          <div className="flex items-center gap-3 text-xs">
            <span className="font-medium text-[#5C6F64] tabular-nums">
              {answeredCount}/{questions.length} Dijawab · +50 XP
            </span>
            <button
              type="button"
              onClick={() => setSingleFocusMode((prev) => !prev)}
              className="font-semibold text-[#0F5132] hover:underline"
            >
              {singleFocusMode ? "Lihat Semua" : "Mod 1 Soalan"}
            </button>
          </div>
        </div>

        {hasLargeBank && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[#5C6F64]">
            <span className="flex items-center gap-1.5">
              <Shuffle className="w-3.5 h-3.5 text-[#0F5132]" />
              <span>
                Bank PBD:{" "}
                <strong className="text-[#14261D]">{fullBank.length} soalan</strong> · Set
                Pusingan #{roundNumber} (soalan berubah setiap ulangkaji)
              </span>
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleToggleBankMode}
                className="font-semibold text-[#0F5132] hover:underline"
              >
                {includeAllQuestions
                  ? `Set Ringkas (${defaultRoundSize} Soalan)`
                  : `Jawab Semua ${fullBank.length} Soalan`}
              </button>
              <button
                type="button"
                onClick={() => startFreshRound(includeAllQuestions)}
                className="font-semibold text-[#9A5518] hover:underline"
              >
                Tukar Set Baharu
              </button>
            </div>
          </div>
        )}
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
                  onClick={() => {
                    stopTeacherVoice();
                    setCurrentQIdx(idx);
                  }}
                  className={`w-10 h-10 rounded-xl border text-sm font-bold tabular-nums transition-colors ${tabStyle}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {/* Kad soalan aktif */}
          <div className="p-4 sm:p-5 bg-[#FDFCF9] border border-[#EAE5D8] rounded-2xl">
            {activeQuestion && renderQuestionCard(activeQuestion, currentQIdx)}
          </div>

          {/* Navigasi soalan sebelum / seterusnya */}
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                stopTeacherVoice();
                setCurrentQIdx((prev) => Math.max(0, prev - 1));
              }}
              disabled={currentQIdx === 0}
              className="px-4 py-2.5 rounded-xl bg-[#F7F5EE] border border-[#E2DED2] text-[#3A4D43] text-xs sm:text-sm font-semibold flex items-center gap-1.5 hover:bg-[#EFECE2] disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" /> Sebelumnya
            </button>

            {currentQIdx < questions.length - 1 ? (
              <button
                type="button"
                onClick={() => {
                  stopTeacherVoice();
                  setCurrentQIdx((prev) => Math.min(questions.length - 1, prev + 1));
                }}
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
              <span className="text-xs font-semibold text-[#0F5132]">Soalan Terakhir</span>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {questions.map((q, qIdx) => (
            <div
              key={`${roundNumber}-${q.origIdx}-${qIdx}`}
              className="p-4 sm:p-5 bg-[#FDFCF9] border border-[#EAE5D8] rounded-2xl"
            >
              {renderQuestionCard(q, qIdx)}
            </div>
          ))}
        </div>
      )}

      {/* Bahagian Keputusan & Butang Ulangkaji Set Soalan Baharu */}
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

          <div className="flex flex-col sm:flex-row gap-2.5">
            <Button
              type="button"
              onClick={() => startFreshRound(includeAllQuestions)}
              variant="outline"
              className="sm:flex-1 h-12 bg-white border-[#D6D0C2] text-[#14261D] hover:bg-[#F4F2EA] font-semibold text-sm rounded-xl flex items-center justify-center gap-2"
            >
              <RefreshCcw className="w-4 h-4 text-[#0F5132]" />
              Ulangkaji Set Soalan Baharu
            </Button>

            <Button
              type="button"
              onClick={onComplete}
              className="sm:flex-1 h-12 bg-[#0F5132] hover:bg-[#0B3F27] text-white font-semibold text-sm sm:text-base rounded-xl transition-colors"
            >
              {isCompleted ? "Kuiz Selesai" : "Lihat Keputusan & Ganjaran"}
            </Button>
          </div>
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
