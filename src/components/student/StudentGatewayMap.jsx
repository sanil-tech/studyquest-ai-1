import React, { useState, useEffect } from 'react';
import { useBase44 } from '@base44/sdk/react';
import { Lock, Unlock, Award, PlayCircle } from 'lucide-react';

export default function StudentGatewayMap({ studentId, onSelectTopic }) {
  const base44 = useBase44();
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGatewayData = async () => {
      try {
        setLoading(true);
        // Fetch all curriculum topics
        const allTopics = await base44.entities.Topic.findMany() || [];
        
        // Fetch mastery gates for student
        const gates = await base44.entities.StudentMastery.filter({
          student_id: studentId,
          is_topic_gate: true
        }) || [];

        const merged = allTopics.map(topic => {
          const gate = gates.find(g => g.topic_id === topic.id);
          // Default first topic to unlocked if no gate exists
          const isUnlocked = gate ? gate.is_unlocked : (topic.order_index === 1);
          return {
            ...topic,
            gate_status: gate ? gate.mastery_status : (isUnlocked ? "UNLOCKED" : "LOCKED"),
            is_unlocked: isUnlocked,
            score: gate ? gate.score_percentage : 0,
            tp_level: gate ? gate.max_tp_achieved : 0
          };
        }).sort((a, b) => (a.order_index || 0) - (b.order_index || 0));

        setTopics(merged);
      } catch (err) {
        console.error("Failed to load gateway map", err);
      } finally {
        setLoading(false);
      }
    };
    if (studentId) fetchGatewayData();
  }, [studentId, base44]);

  if (loading) return <div className="text-center p-8 text-[#133E30] font-semibold">Memuatkan Peta Pengembaraan...</div>;

  return (
    <div className="w-full max-w-4xl mx-auto p-4 sm:p-6 space-y-6 font-body">
      <div className="text-center space-y-2 mb-6">
        <h2 className="font-heading text-2xl md:text-3xl font-extrabold text-[#10261F]">
          Peta Penguasaan Topik
        </h2>
        <p className="text-[#586D65] text-sm md:text-base font-medium">
          Lepasi kuiz diagnostik untuk membuka tahap seterusnya.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative">
        {topics.map((topic, idx) => {
          const locked = !topic.is_unlocked;
          const mastered = topic.gate_status === "MASTERED";

          return (
            <div
              key={topic.id}
              className={`relative flex flex-col p-6 rounded-2xl border transition-colors ${
                mastered ? "bg-[#EDF4F0] border-[#D4E2DA] shadow-[0_1px_2px_rgba(16,38,31,0.04)]" :
                locked ? "bg-[#F7F8F4] border-[#DEE3D8] opacity-75" :
                "bg-white border-[#133E30] shadow-sm cursor-pointer hover:bg-[#EDF4F0]/40"
              }`}
              onClick={() => !locked && onSelectTopic(topic)}
            >
              <div className={`w-10 h-10 mx-auto rounded-xl border flex items-center justify-center ${
                mastered ? "bg-amber-50 border-amber-200" : locked ? "bg-white border-[#DEE3D8]" : "bg-[#EDF4F0] border-[#D4E2DA]"
              }`}>
                {mastered ? (
                  <Award className="w-5 h-5 text-amber-600" />
                ) : locked ? (
                  <Lock className="w-5 h-5 text-[#637870]" />
                ) : (
                  <Unlock className="w-5 h-5 text-[#133E30]" />
                )}
              </div>

              <div className="mt-4 text-center space-y-2 flex-1">
                <span className="text-xs font-semibold text-[#586D65] tabular-metric block">
                  Bab {topic.order_index || idx + 1}
                </span>
                <h3 className={`text-base font-bold font-heading leading-tight ${locked ? "text-[#637870]" : "text-[#10261F]"}`}>
                  {topic.title}
                </h3>
              </div>

              <div className="mt-6">
                {mastered ? (
                  <div className="text-center space-y-1">
                    <div className="text-2xl font-bold text-[#133E30] tabular-metric">{topic.score}%</div>
                    <div className="text-xs font-semibold text-[#586D65] tabular-metric">Tahap Penguasaan: TP{topic.tp_level}</div>
                  </div>
                ) : locked ? (
                  <div className="text-center text-xs font-medium text-[#637870]">
                    Selesaikan Bab Sebelumnya
                  </div>
                ) : (
                  <button
                    className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-sm rounded-xl transition-colors whitespace-nowrap"
                  >
                    <PlayCircle className="w-4 h-4" /> Mula Cabaran
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
