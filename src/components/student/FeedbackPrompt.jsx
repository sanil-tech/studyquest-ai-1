import React, { useState } from 'react';
import { submitStudentFeedback } from '../../services/feedbackService';
import { feedbackRules } from '../../data/domainRules.js';

const FeedbackPrompt = ({ childId, onComplete }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSelect = async (valueId) => {
    setIsSubmitting(true);
    await submitStudentFeedback(childId, valueId);
    setIsSubmitting(false);
    setSubmitted(true);
    
    // Auto advance after short delay
    setTimeout(() => {
      if(onComplete) onComplete();
    }, 1500);
  };

  if (submitted) {
    return (
      <div className="bg-[#EDF4F0] border border-[#D4E2DA] rounded-2xl p-6 text-center">
        <p className="text-lg font-bold text-[#133E30]">Terima Kasih!</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 sm:p-8 shadow-[0_1px_2px_rgba(16,38,31,0.04)] text-center font-body">
      <h3 className="font-heading text-xl sm:text-2xl font-bold text-[#10261F] mb-6">
        Bagaimana perasaan kamu hari ini?
      </h3>

      <div className="flex justify-center gap-4 sm:gap-8">
        {feedbackRules.student_emoji_options.map((option) => (
          <button
            key={option.id}
            onClick={() => handleSelect(option.id)}
            disabled={isSubmitting}
            className="flex flex-col items-center gap-2 group transition-transform active:scale-95 disabled:opacity-50"
          >
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#F7F8F4] border border-[#DEE3D8] flex items-center justify-center text-4xl sm:text-5xl group-hover:bg-[#EDF4F0] group-hover:border-[#133E30] transition-colors">
              {option.emoji}
            </div>
            <span className="text-sm font-semibold text-[#586D65] group-hover:text-[#133E30] transition-colors">
              {option.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default FeedbackPrompt;
