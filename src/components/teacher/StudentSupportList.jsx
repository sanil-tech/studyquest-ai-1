// src/components/teacher/StudentSupportList.jsx
// Displays list of students requiring pedagogical intervention or foundation support

import React from "react";
import { ShieldAlert, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function StudentSupportList({ students = [], onSelectStudent }) {
  if (!students.length) {
    return (
      <div className="p-6 bg-white border border-[#DEE3D8] rounded-2xl text-center text-[#586D65] font-medium text-xs shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
        Semua murid dalam kelas mencapai penguasaan kukuh (TP4+). Tiada murid memerlukan pemulihan khas.
      </div>
    );
  }

  return (
    <div className="p-6 bg-white border border-[#DEE3D8] rounded-2xl space-y-4 text-left shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-rose-700 uppercase tracking-wider flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-rose-600" /> Senarai Murid Perlu Bimbingan &amp; Pemulihan ({students.length})
        </h3>
      </div>

      <div className="space-y-2.5">
        {students.map((student) => (
          <div
            key={student.student_id}
            className="p-4 bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:border-[#C5D1C8] transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white border border-[#DEE3D8] flex items-center justify-center text-xl shrink-0">
                {student.avatar || "🦧"}
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="text-xs sm:text-sm font-bold text-[#10261F]">{student.nickname}</h4>
                  <span className="text-xs font-semibold text-rose-700 tabular-metric">
                    · TP{student.tp_level} ({student.mastery_score}%)
                  </span>
                </div>
                <p className="text-xs text-[#586D65]">
                  <strong className="text-[#10261F]">Punca:</strong> {student.weakness}
                </p>
              </div>
            </div>

            {onSelectStudent && (
              <Button
                onClick={() => onSelectStudent(student)}
                size="sm"
                className="w-full sm:w-auto h-9 px-3.5 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-1 shrink-0 whitespace-nowrap"
              >
                <span>Bimbing</span> <ChevronRight className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
