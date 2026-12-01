import React from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export default function AssessmentCoverageCheck({ passed, score, notes }) {
  return (
    <div className={`p-4 rounded-2xl border ${passed ? 'border-[#D4E2DA] bg-[#EDF4F0]' : 'border-amber-200 bg-amber-50'}`}>
      <div className="flex items-center gap-2 mb-2">
        {passed ? <CheckCircle2 className="w-5 h-5 text-[#133E30]" /> : <AlertCircle className="w-5 h-5 text-amber-700" />}
        <h4 className={`font-heading font-bold tabular-metric ${passed ? 'text-[#133E30]' : 'text-amber-900'}`}>
          Assessment Coverage (Score: {score})
        </h4>
      </div>
      {notes.length > 0 ? (
        <ul className="list-disc list-inside text-sm text-[#3C544B] ml-7">
          {notes.map((note, idx) => (
            <li key={idx}>{note}</li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-[#3C544B] ml-7">All required phases (Concept, Practice, Assessment) are present.</p>
      )}
    </div>
  );
}
