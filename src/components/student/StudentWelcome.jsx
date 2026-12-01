import React, { useState, useEffect } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { onboardingRules } from '../../data/domainRules.js';
import { completeChildOnboarding } from '../../services/familyService';

const StudentWelcome = ({ childProfile, onComplete }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const steps = onboardingRules.steps;

  useEffect(() => {
    if (currentStepIndex < steps.length - 1) {
      // Simulate the progression through diagnostic and AI generation
      const timer = setTimeout(() => {
        setCurrentStepIndex(prev => prev + 1);
      }, 3000);
      return () => clearTimeout(timer);
    } else {
      // Final step reached, automatically complete onboarding after a brief delay
      const finishTimer = setTimeout(() => {
        handleFinish();
      }, 2000);
      return () => clearTimeout(finishTimer);
    }
  }, [currentStepIndex]);

  const handleFinish = async () => {
    await completeChildOnboarding(childProfile.id);
    onComplete();
  };

  const activeStep = steps[currentStepIndex];

  return (
    <div className="min-h-screen bg-[#F7F8F4] text-[#10261F] flex flex-col items-center justify-center p-4 font-body">
      <div className="text-center max-w-md w-full">
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#133E30] mb-6 tracking-tight">
          Hai {childProfile.name}!
        </h1>

        <div className="bg-white rounded-2xl p-8 border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
          <div className="flex flex-col items-center justify-center min-h-[150px]">
            {currentStepIndex === steps.length - 1 ? (
              <CheckCircle2 className="w-16 h-16 text-[#133E30] mb-4" />
            ) : (
              <Loader2 className="w-14 h-14 text-[#133E30] animate-spin mb-6" />
            )}

            <h2 className="font-heading text-xl font-bold text-[#10261F] mb-2">
              {activeStep.title}
            </h2>
            <p className="text-sm text-[#3C544B] font-medium leading-relaxed">
              {activeStep.description}
            </p>
          </div>

          <div className="flex justify-center gap-2 mt-8">
            {steps.map((step, idx) => (
              <div
                key={step.id}
                className={`h-2 rounded-full transition-all duration-500 ${
                  idx === currentStepIndex ? 'w-8 bg-amber-500' :
                  idx < currentStepIndex ? 'w-2 bg-[#133E30]' : 'w-2 bg-[#DEE3D8]'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentWelcome;
