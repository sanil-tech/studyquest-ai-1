import React, { useState } from 'react';
import { submitParentFeedback } from '../../services/feedbackService';
import { feedbackRules } from '../../data/domainRules.js';
import { Send, CheckCircle2 } from 'lucide-react';

const FeedbackForm = ({ parentId }) => {
  const [responses, setResponses] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    await submitParentFeedback(parentId, responses);
    setIsSubmitting(false);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="bg-[#EDF4F0] border border-[#D4E2DA] rounded-2xl p-8 text-center">
        <CheckCircle2 className="w-12 h-12 text-[#133E30] mx-auto mb-4" />
        <h3 className="font-heading text-xl font-bold text-[#10261F] mb-2">Terima Kasih!</h3>
        <p className="text-[#3C544B] text-sm">Maklum balas anda amat berharga untuk meningkatkan kualiti StudyQuest.</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 sm:p-8 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <div className="mb-6">
        <h3 className="font-heading text-xl font-bold text-[#10261F]">Maklum Balas Ibu Bapa</h3>
        <p className="text-[#586D65] text-sm mt-1">Bantu kami menambah baik pengalaman pilot ini.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {feedbackRules.parent_survey.questions.map((q) => (
          <div key={q.id}>
            <label className="block text-sm font-semibold text-[#10261F] mb-2.5">
              {q.text}
            </label>
            
            {q.type === 'scale_1_to_5' ? (
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(val => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setResponses(prev => ({ ...prev, [q.id]: val }))}
                    className={`flex-1 py-2.5 rounded-xl border text-sm font-bold transition-colors tabular-metric ${
                      responses[q.id] === val 
                        ? 'bg-[#133E30] border-[#133E30] text-white' 
                        : 'bg-[#F7F8F4] border-[#DEE3D8] text-[#3C544B] hover:border-[#8BB5A2]'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            ) : (
              <textarea
                value={responses[q.id] || ''}
                onChange={e => setResponses(prev => ({ ...prev, [q.id]: e.target.value }))}
                className="w-full bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl p-3 text-[#10261F] placeholder:text-[#637870] focus:outline-none focus:border-[#133E30] focus:ring-1 focus:ring-[#133E30] min-h-[100px] text-sm"
                placeholder="Taip komen anda di sini..."
              />
            )}
          </div>
        ))}

        <button
          type="submit"
          disabled={isSubmitting || Object.keys(responses).length === 0}
          className="w-full bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold py-3 px-4 rounded-xl transition-colors disabled:opacity-50 flex items-center justify-center gap-2 whitespace-nowrap"
        >
          {isSubmitting ? "Menghantar..." : "Hantar Maklum Balas"} <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};

export default FeedbackForm;
