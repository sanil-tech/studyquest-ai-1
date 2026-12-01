import React, { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { getChildSessionToken } from "@/lib/childSessionToken";
import { useStudentData } from "@/hooks/useStudentData";
import { DIAGNOSTIC_MODULES_META } from "@/lib/diagnosticQuestionBank";
import FoundationProfile from "@/components/diagnostic/FoundationProfile";
import { Loader2, Sparkles, Target, Lightbulb, Heart, Rocket, CheckCircle, AlertCircle, Gamepad2, Map as MapIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DiagnosticResult() {
  const { sessionId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { studentId } = useStudentData();

  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(null);
  const [skillResults, setSkillResults] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [learningPath, setLearningPath] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      // Try router state first (from assessment page)
      const stateData = location.state;

      if (stateData?.moduleResults && stateData?.overallScore != null) {
        const mr = stateData.moduleResults;

        const sessionData = {
          reading_level: mr.membaca?.level || 1,
          writing_level: mr.menulis?.level || 1,
          numeracy_level: mr.mengira?.level || 1,
          reading_mastery: mr.membaca?.mastery || "needs_foundation",
          writing_mastery: mr.menulis?.mastery || "needs_foundation",
          numeracy_mastery: mr.mengira?.mastery || "needs_foundation",
          total_score: stateData.overallScore,
        };

        // Map skill profiles to display format
        const skills = (stateData.skillProfiles || []).map((p) => {
          const moduleMeta = DIAGNOSTIC_MODULES_META.find((m) => m.id === p.subject);
          return {
            subject: p.subject,
            skill: p.skill,
            skill_display_name: moduleMeta?.skillDisplayNames[p.skill] || p.skill,
            score: p.score,
            mastery_level: p.mastery_level,
          };
        });

        setSession(sessionData);
        setSkillResults(skills);
        setAnalysis(stateData.analysis);
        setLearningPath(stateData.learningPath);
        setLoading(false);
        return;
      }

      // Fallback: load from fetchChildDashboard
      try {
        const res = await base44.functions.invoke("fetchChildDashboard", {
          student_id: studentId,
          child_session_token: getChildSessionToken() || undefined,
        });

        if (res.data?.success && res.data.diagnosticSession) {
          const ds = res.data.diagnosticSession;
          setSession({
            reading_level: ds.reading_level,
            writing_level: ds.writing_level,
            numeracy_level: ds.numeracy_level,
            reading_mastery: ds.reading_mastery,
            writing_mastery: ds.writing_mastery,
            numeracy_mastery: ds.numeracy_mastery,
            total_score: ds.total_score,
          });
          setSkillResults(res.data.diagnosticSkills || []);

          if (ds.ai_analysis) {
            try {
              setAnalysis(JSON.parse(ds.ai_analysis));
            } catch (e) {
              setAnalysis(null);
            }
          }
        } else {
          navigate("/diagnostic");
        }
      } catch (err) {
        console.error("Failed to load diagnostic result:", err);
        navigate("/dashboard");
      }
      setLoading(false);
    };

    loadData();
  }, [sessionId, location.state, navigate, studentId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F8F4] flex items-center justify-center">
        <div className="text-center space-y-3">
          <Loader2 className="w-10 h-10 text-[#133E30] animate-spin mx-auto" />
          <p className="text-sm font-semibold text-[#586D65]">Memuatkan keputusan...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-[#F7F8F4] flex items-center justify-center px-4">
        <div className="text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-[#D97706] mx-auto" />
          <p className="text-sm font-semibold text-[#586D65]">Keputusan diagnostik tidak dijumpai.</p>
          <Button onClick={() => navigate("/diagnostic")} className="bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold rounded-xl">
            Ambil Diagnostik
          </Button>
        </div>
      </div>
    );
  }

  const safeParse = (val) => {
    if (!val) return [];
    if (Array.isArray(val)) return val;
    try { return JSON.parse(val); } catch { return []; }
  };

  const strengths = safeParse(analysis?.strengths);
  const weaknesses = safeParse(analysis?.weaknesses);
  const activities = safeParse(analysis?.recommended_activities);
  const recommendedTopics = safeParse(learningPath?.recommended_topics);
  const recommendedGames = safeParse(learningPath?.recommended_games);

  return (
    <div className="min-h-screen bg-[#F7F8F4] font-body text-[#10261F] pb-20">
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-2 pt-2"
        >
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200 }}
            className="text-5xl"
          >
            🎉
          </motion.div>
          <h1 className="font-heading text-2xl font-extrabold text-[#10261F]">Misi Penemuan Selesai!</h1>
          <p className="text-sm text-[#586D65]">Suku dah kenal siapa kamu. Inilah profil asas kamu!</p>
        </motion.div>

        {/* Foundation Profile */}
        <FoundationProfile session={session} skillResults={skillResults} learningPath={learningPath} />

        {/* Learning Path */}
        {learningPath && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-white border border-[#DEE3D8] rounded-2xl p-5 space-y-3 shadow-[0_1px_2px_rgba(16,38,31,0.04)]"
          >
            <div className="flex items-center gap-2">
              <MapIcon className="w-5 h-5 text-[#133E30]" />
              <h3 className="text-sm font-bold text-[#10261F]">Laluan Pembelajaran</h3>
            </div>
            <p className="text-xs text-[#3C544B] leading-relaxed">{learningPath.overall_recommendation}</p>

            {/* Recommended Topics */}
            {recommendedTopics.length > 0 && (
              <div className="space-y-2 mt-3">
                <p className="text-[11px] font-bold text-[#586D65] uppercase tracking-wider">Topik Cadangan:</p>
                {recommendedTopics.slice(0, 5).map((topic, i) => (
                  <div key={i} className="flex items-start gap-2.5 bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl p-3">
                    <span className={`text-[11px] font-bold shrink-0 ${
                      topic.priority === "high" ? "text-rose-700" : "text-[#B45309]"
                    }`}>
                      {topic.priority === "high" ? "Utama" : "Sederhana"}
                    </span>
                    <div>
                      <p className="text-xs font-bold text-[#10261F]">{topic.subject} → {topic.topic}</p>
                      <p className="text-[11px] text-[#586D65]">{topic.reason}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Recommended Games */}
            {recommendedGames.length > 0 && (
              <div className="space-y-2 mt-3">
                <p className="text-[11px] font-bold text-[#586D65] uppercase tracking-wider flex items-center gap-1">
                  <Gamepad2 className="w-3.5 h-3.5" /> Permainan Cadangan:
                </p>
                {recommendedGames.slice(0, 3).map((game, i) => (
                  <div key={i} className="flex items-start gap-2.5 bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl p-3">
                    <Gamepad2 className="w-4 h-4 text-[#133E30] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-[#10261F] capitalize">{game.game_type.replace(/_/g, " ")}</p>
                      <p className="text-[11px] text-[#586D65]">{game.reason}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* AI Analysis */}
        {analysis ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-4"
          >
            {/* Multimodal Foundation Profiles */}
            {(analysis.reading_profile || analysis.writing_profile || analysis.numeracy_profile) && (
              <div className="bg-white border border-[#DEE3D8] rounded-2xl p-5 space-y-3 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#D97706]" />
                  <h3 className="text-sm font-bold text-[#10261F]">Profil Asas Multimodal AI</h3>
                </div>
                <div className="grid grid-cols-1 gap-3">
                  {analysis.reading_profile && (
                    <div className="bg-[#EDF4F0] border border-[#D4E2DA] rounded-xl p-3.5">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-xs font-bold text-[#133E30]">📖 Membaca</p>
                        <span className="text-xs font-semibold text-[#133E30]">
                          {analysis.reading_profile.level}
                        </span>
                      </div>
                      <p className="text-xs text-[#10261F]">✓ {analysis.reading_profile.strength}</p>
                      <p className="text-xs text-[#586D65] mt-0.5">→ {analysis.reading_profile.needs}</p>
                    </div>
                  )}
                  {analysis.writing_profile && (
                    <div className="bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl p-3.5">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-xs font-bold text-[#10261F]">✏️ Menulis</p>
                        <span className="text-xs font-semibold text-[#133E30]">
                          {analysis.writing_profile.level}
                        </span>
                      </div>
                      <p className="text-xs text-[#10261F]">✓ {analysis.writing_profile.strength}</p>
                      <p className="text-xs text-[#586D65] mt-0.5">→ {analysis.writing_profile.needs}</p>
                    </div>
                  )}
                  {analysis.numeracy_profile && (
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-xs font-bold text-[#B45309]">🔢 Mengira</p>
                        <span className="text-xs font-semibold text-[#B45309]">
                          {analysis.numeracy_profile.level}
                        </span>
                      </div>
                      <p className="text-xs text-[#10261F]">✓ {analysis.numeracy_profile.strength}</p>
                      <p className="text-xs text-[#586D65] mt-0.5">→ {analysis.numeracy_profile.needs}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
            {/* Strengths */}
            {strengths.length > 0 && (
              <div className="bg-white border border-[#DEE3D8] rounded-2xl p-5 space-y-3 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-emerald-700" />
                  <h3 className="text-sm font-bold text-[#10261F]">Kekuatan Kamu</h3>
                </div>
                <div className="space-y-2">
                  {strengths.map((s, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-[#10261F]">{s.skill}</p>
                        <p className="text-xs text-[#586D65]">{s.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Areas to Develop */}
            {weaknesses.length > 0 && (
              <div className="bg-white border border-[#DEE3D8] rounded-2xl p-5 space-y-3 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
                <div className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-[#D97706]" />
                  <h3 className="text-sm font-bold text-[#10261F]">Fokus Latihan</h3>
                </div>
                <div className="space-y-2">
                  {weaknesses.map((w, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <Lightbulb className="w-4 h-4 text-[#D97706] mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-[#10261F]">{w.skill}</p>
                        <p className="text-xs text-[#586D65]">{w.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recommended Starting Point */}
            {analysis.recommended_starting_point && (
              <div className="bg-white border border-[#DEE3D8] rounded-2xl p-5 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
                <div className="flex items-center gap-2 mb-2">
                  <Rocket className="w-5 h-5 text-[#133E30]" />
                  <h3 className="text-sm font-bold text-[#10261F]">Titik Permulaan Cadangan</h3>
                </div>
                <p className="text-xs text-[#3C544B] leading-relaxed">{analysis.recommended_starting_point}</p>
              </div>
            )}

            {/* Recommended Activities */}
            {activities.length > 0 && (
              <div className="bg-white border border-[#DEE3D8] rounded-2xl p-5 space-y-2 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
                <div className="flex items-center gap-2 mb-1">
                  <Target className="w-5 h-5 text-[#133E30]" />
                  <h3 className="text-sm font-bold text-[#10261F]">Aktiviti Cadangan</h3>
                </div>
                {activities.map((a, i) => (
                  <div key={i} className="flex items-start gap-2 bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl p-3">
                    <span className="text-xs font-bold text-[#133E30] shrink-0 tabular-metric">{i + 1}.</span>
                    <div>
                      <p className="text-xs font-bold text-[#10261F]">{a.activity}</p>
                      <p className="text-xs text-[#586D65]">{a.purpose}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Parent Insight */}
            {analysis.parent_insight && (
              <div className="bg-[#133E30] text-white border border-[#1A5240] rounded-2xl p-5 shadow-[0_2px_8px_rgba(19,62,48,0.12)]">
                <div className="flex items-center gap-2 mb-2">
                  <Heart className="w-5 h-5 text-[#FBBF24]" />
                  <h3 className="text-sm font-bold text-white">Mesej untuk Ibu Bapa</h3>
                </div>
                <p className="text-xs text-[#E4EFEA] leading-relaxed">{analysis.parent_insight}</p>
              </div>
            )}
          </motion.div>
        ) : (
          <div className="bg-white border border-[#DEE3D8] rounded-2xl p-4 text-center">
            <p className="text-xs text-[#586D65]">Analisis AI sedang diproses. Sila semak semula nanti.</p>
          </div>
        )}

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="space-y-3 pt-2"
        >
          <button
            onClick={() => navigate("/dashboard")}
            className="w-full h-12 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-sm rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            <Rocket className="w-4 h-4 text-[#FBBF24]" />
            Teroka Sekarang!
          </button>
          <p className="text-center text-xs text-[#586D65]">
            Suku akan bantu kamu memulakan perjalanan belajar yang sesuai! 🐢
          </p>
        </motion.div>
      </div>
    </div>
  );
}