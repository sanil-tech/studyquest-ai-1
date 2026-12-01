// src/components/Stepper.jsx
import React from "react";

/**
 * Simple horizontal stepper component.
 * Props:
 *  - steps: array of step names (strings)
 *  - current: name of the current step
 *  - onStepClick: optional callback(stepName) for navigating back to completed steps
 */
export default function Stepper({ steps, current, onStepClick }) {
  return (
    <div className="flex items-center justify-center gap-4 mb-6 overflow-x-auto">
      {steps.map((step, idx) => {
        const isCompleted = steps.indexOf(current) > idx;
        const isActive = step === current;
        const circleClasses = `w-8 h-8 flex items-center justify-center rounded-full transition-colors text-sm font-bold tabular-metric ${
          isCompleted
            ? "bg-[#EDF4F0] text-[#133E30] border border-[#D4E2DA]"
            : isActive
            ? "bg-[#133E30] text-white"
            : "bg-white text-[#586D65] border border-[#DEE3D8]"
        }`;
        const labelClasses = `text-xs mt-1 whitespace-nowrap ${isActive ? "text-[#133E30] font-semibold" : "text-[#586D65]"}`;
        return (
          <div key={step} className="flex flex-col items-center cursor-pointer" onClick={() => onStepClick && isCompleted && onStepClick(step)}>
            <div className={circleClasses}>
              {isCompleted ? "✓" : idx + 1}
            </div>
            <div className={labelClasses}>{step}</div>
          </div>
        );
      })}
    </div>
  );
}
