import React from 'react';
import { generateCertificate } from '../../services/learningEvidenceService';
import { Award } from 'lucide-react';

const ProgressCertificate = ({ studentId, topicName }) => {
  let cert = null;
  try {
    cert = generateCertificate(studentId, topicName);
  } catch (e) {
    return null;
  }

  if (!cert || !cert.earned) return null;

  return (
    <div className="bg-[#133E30] border border-[#1E5845] rounded-2xl p-2 shadow-[0_1px_2px_rgba(16,38,31,0.08)]">
      <div className="border border-amber-300/30 rounded-xl p-8 text-center flex flex-col items-center justify-center">
        <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center mb-4">
          <Award className="w-8 h-8 text-amber-300" />
        </div>
        
        <h3 className="text-xs font-semibold text-amber-300 uppercase tracking-wider mb-1">
          {cert.title}
        </h3>
        
        <p className="font-heading text-xl sm:text-2xl font-bold text-white leading-tight mb-4">
          {cert.message}
        </p>
        
        <div className="mt-2 border-t border-white/15 pt-4 w-full">
          <p className="text-xs text-[#D6E5DD] font-mono tabular-metric">
            Disahkan pada {cert.date}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ProgressCertificate;
