// src/components/quiz/QuestionCard.jsx
import React from "react";
import OptionButton from "./OptionButton";

export default function QuestionCard({
  question,
  selectedOption,
  isSubmitted,
  onSelectOption
}) {
  if (!question) return null;

  const { question_text, question_image_url, options = [], correct_answer } = question;

  return (
    <div className="bg-white rounded-2xl p-6 border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)] space-y-5">
      {/* Question Text */}
      <h2 className="font-heading text-base sm:text-lg font-bold text-[#10261F] leading-relaxed">
        {question_text}
      </h2>

      {/* Optional Illustration Image */}
      {question_image_url && (
        <div className="rounded-xl overflow-hidden border border-[#DEE3D8] max-h-56 mx-auto bg-[#F7F8F4]">
          <img
            src={question_image_url}
            alt="Soalan"
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* MCQ Choice Options */}
      <div className="space-y-2.5 pt-2">
        {options.map((opt, idx) => {
          const isSelected = selectedOption === opt.label;
          const isCorrectChoice = opt.label === correct_answer;

          return (
            <OptionButton
              key={opt.label || idx}
              option={opt}
              isSelected={isSelected}
              isSubmitted={isSubmitted}
              isCorrect={isCorrectChoice}
              onClick={() => onSelectOption(opt.label)}
              disabled={isSubmitted}
            />
          );
        })}
      </div>
    </div>
  );
}
