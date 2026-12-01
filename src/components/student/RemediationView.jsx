import React from 'react';
import { Award, AlertOctagon, RotateCcw, ArrowRight, Lightbulb } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function RemediationView({ result, topic, onClose, questions }) {
  const navigate = useNavigate();
  const { is_topic_unlocked, subtopics, failed_subtopic_ids } = result;

  const handleRemediation = (subId) => {
    // Navigate to Lesson Content Block corresponding to this subtopic
    // Real implementation would pass lessonId or subtopic mapping
    navigate(`/lesson/${topic.id}?subtopic=${subId}`);
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 sm:p-6 space-y-8 font-body">
      {/* Header Banner */}
      <div className={`p-8 rounded-2xl border flex flex-col items-center justify-center text-center space-y-4 shadow-sm ${
        is_topic_unlocked
          ? "bg-[#133E30] border-[#1E5845] text-white"
          : "bg-rose-50 border-rose-200 text-rose-900"
      }`}>
        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center border ${
          is_topic_unlocked ? "bg-amber-500 border-amber-400 text-[#10261F]" : "bg-white border-rose-200 text-rose-700"
        }`}>
          {is_topic_unlocked ? <Award className="w-8 h-8" /> : <AlertOctagon className="w-8 h-8" />}
        </div>

        <div className="space-y-2 max-w-xl">
          <h2 className={`font-heading text-2xl sm:text-3xl font-extrabold ${is_topic_unlocked ? "text-white" : "text-rose-900"}`}>
            {is_topic_unlocked ? "Tahniah! Topik Dikuasai" : "Misi Pemulihan Diperlukan"}
          </h2>
          <p className={`text-sm font-medium ${is_topic_unlocked ? "text-[#D6E5DD]" : "text-rose-800"}`}>
            {is_topic_unlocked
              ? "Anda telah berjaya melepasi tahap minimum 60% untuk semua subtopik. Pengembaraan seterusnya telah dibuka!"
              : "Terdapat beberapa subtopik yang belum mencapai tahap minimum 60%. Mari kita ulangkaji bersama!"}
          </p>
        </div>
      </div>

      {/* Subtopic Breakdown Grid */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold font-heading text-[#10261F] px-1">Analisis Prestasi Subtopik</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {subtopics.map((sub, idx) => {
            const isFailed = !sub.is_passed;
            const wrongQuestions = questions?.filter(q => q.subtopic_id === sub.subtopic_id && !result.answers?.find(a => a.question_id === q.id && a.is_correct));

            return (
              <div key={idx} className={`p-5 rounded-2xl border bg-white shadow-[0_1px_2px_rgba(16,38,31,0.04)] flex flex-col justify-between ${
                isFailed ? "border-rose-200" : "border-[#DEE3D8]"
              }`}>
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="text-xs font-semibold text-[#586D65] mb-1">Subtopik</h4>
                      <div className="text-base font-bold text-[#10261F]">{sub.subtopic_id}</div>
                    </div>
                    <div className="text-right">
                      <div className={`text-2xl font-bold tabular-metric ${isFailed ? "text-rose-700" : "text-[#133E30]"}`}>
                        {sub.score_percentage}%
                      </div>
                      <div className="text-xs font-semibold text-[#586D65] tabular-metric">TP Tertinggi: {sub.max_tp_achieved}</div>
                    </div>
                  </div>

                  {isFailed && wrongQuestions?.length > 0 && (
                    <div className="mt-4 p-3.5 bg-amber-50 border border-amber-200 rounded-xl space-y-1.5">
                      <div className="flex items-center gap-1.5 text-amber-900 text-xs font-bold">
                        <Lightbulb className="w-4 h-4" /> Bimbingan AI
                      </div>
                      <p className="text-xs text-amber-800 font-medium leading-relaxed">
                        {wrongQuestions[0].explanation || "Sila ulangkaji konsep asas bagi topik ini."}
                      </p>
                    </div>
                  )}
                </div>

                {isFailed && (
                  <button
                    onClick={() => handleRemediation(sub.subtopic_id)}
                    className="mt-5 w-full flex items-center justify-center gap-2 py-3 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-xs rounded-xl transition-colors whitespace-nowrap"
                  >
                    <RotateCcw className="w-4 h-4" /> Ulangkaji Subtopik Ini
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="pt-4 flex justify-center">
        {is_topic_unlocked ? (
          <button
            onClick={onClose}
            className="flex items-center gap-2 px-6 py-3 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold rounded-xl transition-colors whitespace-nowrap"
          >
            Teruskan Pengembaraan <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-white hover:bg-[#EFF4F0] border border-[#DEE3D8] text-[#133E30] font-semibold rounded-xl transition-colors whitespace-nowrap"
          >
            Kembali ke Peta Utama
          </button>
        )}
      </div>
    </div>
  );
}
