// src/components/quiz/QuizRunner.jsx
import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { getActiveStudentId } from "@/lib/rewardSystem";
import { getChildSessionToken } from "@/lib/childSessionToken";
import QuestionCard from "./QuestionCard";
import QuizResult from "./QuizResult";
import { Button } from "@/components/ui/button";
import { ArrowRight, Check, Loader2, AlertCircle } from "lucide-react";

export default function QuizRunner({ assessment, studentName, adaptiveQueueId, onFinish }) {
  const questions = assessment?.questions || [];

  const [currentIndex, setCurrentIndex] = useState(0);
  // selectedAnswers mapping { [question_id]: selected_option_id }
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [status, setStatus] = useState("answering"); // "answering" | "submitting" | "completed" | "error"
  const [submissionResult, setSubmissionResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [startTime] = useState(() => Date.now());

  const currentQuestion = questions[currentIndex] || null;
  const currentQuestionId = currentQuestion?.id || `q_${currentIndex}`;
  const currentSelectedOption = selectedAnswers[currentQuestionId] || null;

  const handleSelectOption = (optionLabelOrId) => {
    if (status === "submitting" || status === "completed") return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestionId]: optionLabelOrId,
    }));
  };

  const handleSubmitAssessment = async () => {
    try {
      setStatus("submitting");
      setErrorMessage("");

      const durationSeconds = Math.max(1, Math.round((Date.now() - startTime) / 1000));

      const formattedAnswers = questions.map((q) => {
        const qId = q.id;
        const selectedOpt = selectedAnswers[qId] || "";
        return {
          question_id: qId,
          selected_option_id: selectedOpt,
          selected_option: selectedOpt,
        };
      });

      const studentId = await getActiveStudentId().catch(() => null);
      const response = await base44.functions.invoke("submitAssessment", {
        student_id: studentId || undefined,
        child_session_token: getChildSessionToken() || undefined,
        assessment_id: assessment?.id,
        answers: formattedAnswers,
        duration_seconds: durationSeconds,
        adaptive_queue_id: adaptiveQueueId || undefined,
      });

      const resData = response?.data;

      if (resData && resData.success) {
        setSubmissionResult({
          success: true,
          attempt_id: resData.attempt_id,
          score_percentage: resData.score ?? resData.score_percentage ?? 0,
          correct_count: resData.correct_count ?? 0,
          total_questions: resData.total_questions ?? questions.length,
          passed: Boolean(resData.passed),
          xp_earned: resData.xp_earned ?? 0,
          coins_earned: resData.coins_earned ?? 0,
          attempt_number: resData.attempt_number ?? 1,
          already_passed: resData.already_passed ?? false,
          reward_status: resData.reward_status ?? "awarded",
          detailed_results: resData.question_results || [],
        });
        setStatus("completed");
      } else {
        setErrorMessage(resData?.error || "Gagal menghantar jawapan ujian.");
        setStatus("error");
      }
    } catch (err) {
      console.error("Submission error:", err);
      setErrorMessage("Ralat rangkaian semasa menghantar jawapan.");
      setStatus("error");
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      handleSubmitAssessment();
    }
  };

  const handleRetry = () => {
    setCurrentIndex(0);
    setSelectedAnswers({});
    setSubmissionResult(null);
    setErrorMessage("");
    setStatus("answering");
  };

  if (status === "completed" && submissionResult) {
    return (
      <QuizResult
        submissionResult={submissionResult}
        isAdaptive={Boolean(adaptiveQueueId)}
        totalQuestions={questions.length}
        completionMessage={assessment?.completion_message}
        onRetry={handleRetry}
        onContinue={onFinish}
      />
    );
  }

  if (status === "submitting") {
    return (
      <div className="p-12 text-center bg-white rounded-2xl border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)] space-y-4 text-[#10261F]">
        <Loader2 className="w-10 h-10 text-[#133E30] animate-spin mx-auto" />
        <h3 className="font-heading text-base font-bold text-[#10261F]">Menilai Jawapan Anda...</h3>
        <p className="text-xs text-[#586D65]">
          Sistem sedang memproses markah dan ganjaran secara selamat di pelayan.
        </p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-rose-200 shadow-[0_1px_2px_rgba(16,38,31,0.04)] space-y-4 text-[#10261F]">
        <AlertCircle className="w-10 h-10 text-rose-700 mx-auto" />
        <h3 className="font-heading text-base font-bold text-rose-800">Ralat Penghantaran</h3>
        <p className="text-xs text-[#586D65]">{errorMessage}</p>
        <div className="flex gap-3 justify-center pt-2">
          <Button
            onClick={handleSubmitAssessment}
            className="bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-xs px-5 py-2.5 rounded-xl whitespace-nowrap"
          >
            Cuba Hantar Lagi
          </Button>
          <Button
            onClick={() => setStatus("answering")}
            variant="outline"
            className="border-[#DEE3D8] bg-white hover:bg-[#EFF4F0] text-[#133E30] font-semibold text-xs px-5 py-2.5 rounded-xl whitespace-nowrap"
          >
            Semak Jawapan
          </Button>
        </div>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-[#DEE3D8] text-[#586D65] font-medium text-xs">
        Soalan tidak dijumpai.
      </div>
    );
  }

  const isLastQuestion = currentIndex + 1 >= questions.length;

  return (
    <div className="space-y-5 text-[#10261F]">
      {/* Progress Header Indicator */}
      <div className="flex items-center justify-between text-xs font-semibold text-[#586D65] px-1 tabular-metric">
        <span>Soalan {currentIndex + 1} daripada {questions.length}</span>
        <span className="text-[#133E30]">
          {Object.keys(selectedAnswers).length} / {questions.length} Dijawab
        </span>
      </div>

      {/* Question Card View */}
      <QuestionCard
        question={currentQuestion}
        selectedOption={currentSelectedOption}
        isSubmitted={false}
        onSelectOption={handleSelectOption}
      />

      {/* Action Submit / Next Button */}
      <div className="flex items-center gap-3 pt-2">
        {currentIndex > 0 && (
          <Button
            onClick={() => setCurrentIndex((prev) => prev - 1)}
            variant="outline"
            className="h-11 px-5 border-[#DEE3D8] bg-white hover:bg-[#EFF4F0] text-[#133E30] font-semibold text-xs rounded-xl whitespace-nowrap"
          >
            Sebelumnya
          </Button>
        )}

        <Button
          onClick={handleNextQuestion}
          disabled={!currentSelectedOption}
          className="flex-1 h-11 bg-[#133E30] hover:bg-[#1A5240] disabled:opacity-40 text-white font-semibold text-xs sm:text-sm rounded-xl transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
        >
          {isLastQuestion ? (
            <><span>Hantar & Lihat Keputusan</span><Check className="w-4 h-4" /></>
          ) : (
            <><span>Soalan Seterusnya</span><ArrowRight className="w-4 h-4" /></>
          )}
        </Button>
      </div>
    </div>
  );
}

