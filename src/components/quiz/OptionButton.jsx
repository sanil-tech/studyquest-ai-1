// src/components/quiz/OptionButton.jsx
import React from "react";
import { CheckCircle2, XCircle } from "lucide-react";

export default function OptionButton({
  option,
  isSelected,
  isSubmitted,
  isCorrect,
  onClick,
  disabled
}) {
  const { label, text } = option;

  // Determine button background and border based on submission state
  let buttonStyle = "bg-white border-[#DEE3D8] text-[#10261F] hover:border-[#133E30] hover:bg-[#F7F8F4]";

  if (isSelected && !isSubmitted) {
    buttonStyle = "bg-[#EDF4F0] border-[#133E30] text-[#10261F]";
  } else if (isSubmitted) {
    if (isCorrect) {
      buttonStyle = "bg-[#EDF4F0] border-[#133E30] text-[#133E30]";
    } else if (isSelected && !isCorrect) {
      buttonStyle = "bg-rose-50 border-rose-300 text-rose-800";
    } else {
      buttonStyle = "bg-[#F7F8F4] border-[#DEE3D8] text-[#637870] opacity-60";
    }
  }

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-full p-4 rounded-xl border text-left flex items-start gap-3 transition-colors ${buttonStyle}`}
    >
      <span className={`flex-shrink-0 w-8 h-8 rounded-lg font-bold text-xs flex items-center justify-center border ${
        isSelected ? "bg-[#133E30] text-white border-[#133E30]" : "bg-[#F7F8F4] text-[#3C544B] border-[#DEE3D8]"
      }`}>
        {label}
      </span>

      <span className="flex-1 text-xs sm:text-sm font-semibold pt-1.5 leading-snug">
        {text}
      </span>

      {isSubmitted && isCorrect && (
        <CheckCircle2 className="w-5 h-5 text-[#133E30] flex-shrink-0 mt-1" />
      )}
      {isSubmitted && isSelected && !isCorrect && (
        <XCircle className="w-5 h-5 text-rose-700 flex-shrink-0 mt-1" />
      )}
    </button>
  );
}
