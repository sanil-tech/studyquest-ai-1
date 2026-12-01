import React from 'react';
import { generateTimeline } from '../../services/learningEvidenceService';
import { History, CheckCircle2 } from 'lucide-react';

const LearningTimeline = ({ studentId }) => {
  let timeline = [];
  try {
    timeline = generateTimeline(studentId);
  } catch (e) {
    return null;
  }

  return (
    <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 shadow-[0_1px_2px_rgba(16,38,31,0.04)] relative overflow-hidden">
      <h3 className="font-heading text-lg font-bold text-[#10261F] flex items-center gap-2 mb-6 relative z-10">
        <History className="w-5 h-5 text-[#133E30]" /> Bukti Pembelajaran
      </h3>

      <div className="relative z-10 space-y-6 before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-[#D4E2DA] before:to-transparent">
        {timeline.map((event, index) => (
          <div key={index} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
            {/* Icon */}
            <div className={`flex items-center justify-center w-10 h-10 rounded-full border-4 border-white shadow-xs shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 ${
              event.highlight ? 'bg-[#133E30] text-white' : 'bg-[#EAEFE7] text-[#586D65]'
            }`}>
              <CheckCircle2 className="w-5 h-5" />
            </div>

            {/* Content */}
            <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-2xl border border-[#DEE3D8] bg-[#F7F8F4]">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className={`text-xs font-semibold ${event.highlight ? 'text-[#133E30]' : 'text-[#586D65]'}`}>
                  {event.stage}
                </span>
                {event.score && (
                  <span className={`text-xs font-bold tabular-metric ${event.highlight ? 'text-[#133E30]' : 'text-[#3C544B]'}`}>
                    {event.score}
                  </span>
                )}
              </div>
              <h4 className="font-heading font-bold text-[#10261F] mb-1">{event.title}</h4>
              <p className="text-xs text-[#586D65] leading-relaxed">{event.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LearningTimeline;
