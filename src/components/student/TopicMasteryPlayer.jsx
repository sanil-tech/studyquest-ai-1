import React, { useState, useEffect } from 'react';
import { useBase44 } from '@base44/sdk/react';
import { ChevronRight, Target, Brain } from 'lucide-react';
import RemediationView from './RemediationView';

export default function TopicMasteryPlayer({ studentId, topic, onBack }) {
  const base44 = useBase44();
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        setLoading(true);
        // Fetch questions generated in Fasa 2
        let fetched = await base44.entities.QuestionBank.filter({
          topic_id: topic.id,
          status: "published"
        });
        
        // Ensure N x 5 distribution order or shuffle
        if (fetched && fetched.length > 0) {
          setQuestions(fetched);
        } else {
          setQuestions([]);
        }
      } catch (err) {
        console.error("Failed to load questions", err);
      } finally {
        setLoading(false);
      }
    };
    if (topic?.id) fetchQuestions();
  }, [topic, base44]);

  const handleSelectOption = (idx) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questions[currentIdx].id]: idx
    }));
  };

  const handleNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(currentIdx + 1);
    }
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      
      const payload = {
        student_id: studentId,
        assessment_id: topic.id,
        duration_seconds: 120, // Example hardcoded or calculated
        answers: questions.map(q => ({
          question_id: q.id,
          selected_option_id: selectedAnswers[q.id]?.toString(),
          is_correct: selectedAnswers[q.id] === q.correct_index,
          subtopic_id: q.subtopic_id,
          tp_level: q.tp_level
        }))
      };

      // Call Fasa 1 endpoint
      const response = await base44.functions.evaluateDiagnosticQuiz(payload);
      
      if (response && response.success) {
        setResult(response);
      } else {
        console.error("Submission failed", response);
        alert("Ralat semasa menghantar kuiz.");
      }
    } catch (err) {
      console.error("Error submitting", err);
      alert("Ralat pelayan.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="text-center p-8 text-[#133E30] font-semibold">Menyiapkan Kuiz Diagnostik...</div>;
  if (!questions || questions.length === 0) return <div className="text-center p-8 text-[#586D65]">Tiada soalan ditemui untuk topik ini.</div>;

  if (result) {
    return (
      <RemediationView
        result={result}
        topic={topic}
        onClose={onBack}
        questions={questions}
      />
    );
  }

  const currentQ = questions[currentIdx];
  let options = [];
  try {
    options = typeof currentQ.options === 'string' ? JSON.parse(currentQ.options) : currentQ.options;
  } catch(e) { options = []; }

  const hasSelected = selectedAnswers[currentQ.id] !== undefined;

  return (
    <div className="w-full max-w-3xl mx-auto p-4 sm:p-6 font-body">
      <div className="mb-6 flex justify-between items-center">
        <button onClick={onBack} className="text-[#3C544B] hover:text-[#10261F] transition-colors text-sm font-semibold whitespace-nowrap">
          ← Kembali
        </button>
        <div className="flex gap-2">
          {questions.map((_, i) => (
            <div
              key={i}
              className={`h-2 w-8 rounded-full transition-colors duration-300 ${
                i === currentIdx ? 'bg-[#133E30]' :
                selectedAnswers[questions[i].id] !== undefined ? 'bg-[#D4E2DA]' : 'bg-[#EAEFE7]'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 sm:p-10 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
        <div className="flex items-center gap-2 mb-5 text-xs font-semibold text-[#586D65] tabular-metric">
          <span className="text-[#133E30] flex items-center gap-1.5">
            <Brain className="w-3.5 h-3.5" /> TP {currentQ.tp_level}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Soalan {currentIdx + 1} daripada {questions.length}
          </span>
        </div>

        <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#10261F] mb-7 leading-snug">
          {currentQ.question_text}
        </h2>

        <div className="space-y-3">
          {options.map((opt, idx) => {
            const isSelected = selectedAnswers[currentQ.id] === idx;
            return (
              <button
                key={idx}
                onClick={() => handleSelectOption(idx)}
                className={`w-full text-left p-4 rounded-xl border transition-colors flex items-center gap-4 ${
                  isSelected
                    ? "bg-[#EDF4F0] border-[#133E30] text-[#10261F]"
                    : "bg-[#F7F8F4] border-[#DEE3D8] text-[#10261F] hover:bg-[#EFF4F0]"
                }`}
              >
                <div className={`flex-shrink-0 w-8 h-8 rounded-lg border flex items-center justify-center font-bold text-sm transition-colors ${
                  isSelected ? "bg-[#133E30] border-[#133E30] text-white" : "bg-white border-[#DEE3D8] text-[#586D65]"
                }`}>
                  {String.fromCharCode(65 + idx)}
                </div>
                <span className="font-medium text-sm sm:text-base">{opt}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-8 flex justify-end">
          {currentIdx < questions.length - 1 ? (
            <button
              onClick={handleNext}
              disabled={!hasSelected}
              className="flex items-center gap-2 px-6 py-3 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-sm rounded-xl transition-colors disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
            >
              Seterusnya <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!hasSelected || submitting}
              className="flex items-center gap-2 px-6 py-3 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-sm rounded-xl transition-colors disabled:opacity-40 whitespace-nowrap"
            >
              {submitting ? "Memproses..." : "Hantar Jawapan"} <Target className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
