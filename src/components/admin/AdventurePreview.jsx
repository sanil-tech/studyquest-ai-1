import React from "react";
import { Sparkles, Compass, BookOpen, Layers, CheckCircle2 } from "lucide-react";
import sukuPenyuMascotImg from "@/assets/suku_penyu_mascot.jpg";
import { getStaticFallbackImage } from "@/services/aiImageEngine";
import StoryHookMedia from "@/components/lesson/StoryHookMedia";

/**
 * AdventurePreview Component
 * 
 * Visually renders an AI-generated or draft AdventurePackage (9-Step Macro Journey) for Admin/Teacher review.
 * 
 * @param {Object} props
 * @param {Object} props.adventurePackage - The AdventurePackage JSON object
 */
export function AdventurePreview({ adventurePackage }) {
  if (!adventurePackage) {
    return (
      <div className="p-6 text-center text-[#586D65] border border-dashed border-[#DEE3D8] bg-[#F7F8F4] rounded-2xl">
        Tiada AdventurePackage untuk dipaparkan.
      </div>
    );
  }

  const {
    spCode = "1.1.1",
    skCode = "1.1",
    grade = "Tahun 1",
    mode = "JUNIOR",
    pbdTarget = "TP3",
    world = {},
    adventure_story = {},
    otan_companion = {},
    steps = [],
    mission_journey = [],
    completion_report = {}
  } = adventurePackage;

  const displaySteps = (Array.isArray(steps) && steps.length > 0) ? steps : (Array.isArray(mission_journey) ? mission_journey : []);

  return (
    <div className="space-y-6 text-[#10261F] text-left font-sans">
      {/* 1. World Banner */}
      <div className="bg-[#133E30] border border-[#1E5845] p-5 rounded-2xl text-white shadow-[0_1px_2px_rgba(16,38,31,0.06)] space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
            <Compass className="w-4 h-4" />
            <span>{world.world_icon || "🌎"} {world.world_name || "Dunia Pembelajaran KSSR"}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#D6E5DD]">
            <span>Mod {mode} ({grade})</span>
            <span aria-hidden="true">·</span>
            <span className="text-amber-300 font-semibold">PBD {pbdTarget}</span>
          </div>
        </div>
        <h2 className="text-xl sm:text-2xl font-heading font-bold text-white">
          {adventure_story.title || world.theme || `Misi Pembelajaran SP ${spCode}`}
        </h2>
        <p className="text-xs sm:text-sm text-[#D6E5DD]">
          {world.description || `Pengembaraan berpandu bagi Standard Pembelajaran ${spCode}.`}
        </p>
      </div>

      {/* 2. Adventure Story Context */}
      <div className="bg-[#EDF4F0] border border-[#D4E2DA] rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2 text-[#133E30] font-heading font-bold text-sm">
          <BookOpen className="w-4 h-4" />
          <span>Kisah Pengembaraan: {adventure_story.title || "Kisah Misi KSSR"}</span>
        </div>
        <div className="grid sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 bg-white rounded-xl border border-[#DEE3D8] space-y-1">
            <span className="font-semibold text-[#586D65] block">Pengenalan</span>
            <p className="text-[#10261F]">{adventure_story.introduction || "Pelajaran bermula..."}</p>
          </div>
          <div className="p-3 bg-white rounded-xl border border-[#DEE3D8] space-y-1">
            <span className="font-semibold text-amber-800 block">Cabaran Utama</span>
            <p className="text-[#10261F]">{adventure_story.problem || "Selesaikan soalan untuk maju!"}</p>
          </div>
          <div className="p-3 bg-white rounded-xl border border-[#DEE3D8] space-y-1">
            <span className="font-semibold text-[#133E30] block">Matlamat Misi</span>
            <p className="text-[#10261F]">{adventure_story.mission_goal || "Kuasai kemahiran DSKP."}</p>
          </div>
        </div>
      </div>

      {/* 3. Mascot Companion Layer */}
      <div className="bg-white p-4 rounded-2xl border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[#EDF4F0] border border-[#D4E2DA] flex items-center justify-center shrink-0 overflow-hidden">
            <img
              src={sukuPenyuMascotImg}
              alt="Suku Penyu"
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = sukuPenyuMascotImg;
              }}
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-[#133E30]">
              {mode === "SENIOR" ? "Maskot Ejen Suku" : "Maskot Suku Penyu"}
            </h4>
            <p className="text-xs text-[#3C544B] font-medium mt-0.5">"{otan_companion.greeting || "Hai! Mari kita belajar bersama!"}"</p>
          </div>
        </div>
      </div>

      {/* 4. 9-Step Macro Journey Display */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-2">
          <h3 className="font-heading font-bold text-sm text-[#10261F] flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#133E30]" /> Pakej Misi 9-Langkah KSSR ({displaySteps.length} Langkah)
          </h3>
          <span className="text-xs text-[#133E30] font-semibold flex items-center gap-1 whitespace-nowrap">
            <CheckCircle2 className="w-3.5 h-3.5" /> Berjaya Dijana
          </span>
        </div>

        <div className="space-y-3">
          {displaySteps.map((st, idx) => {
            const stepNum = st.step_number || st.order_number || idx + 1;
            const stepType = st.step_type || st.stage || "STEP";

            return (
              <div key={idx} className="p-4 rounded-2xl border border-[#DEE3D8] bg-white space-y-3 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
                <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-2 gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-[#133E30] text-white font-bold text-xs flex items-center justify-center tabular-metric">
                      {stepNum}
                    </span>
                    <span className="text-xs font-semibold text-[#133E30]">
                      Langkah {stepNum}: {stepType}
                    </span>
                  </div>
                  <span className="text-xs text-[#586D65] font-medium truncate">{st.title || st.name}</span>
                </div>

                {/* Step 1: Briefing */}
                {stepType === "BRIEFING" && (
                  <div className="space-y-3 text-xs text-[#3C544B]">
                    <div className="overflow-hidden rounded-xl border border-[#DEE3D8] relative h-36 bg-[#F7F8F4]">
                      <StoryHookMedia
                        content={st.payload || {}}
                        storyVisual={st.payload?.image_url || st.payload?.visual?.image_url}
                        fallbackSceneImg={getStaticFallbackImage(st.title, st.payload?.story_hook)}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#10261F]/90 via-[#10261F]/40 to-transparent p-3 flex flex-col justify-end pointer-events-none">
                        <span className="text-xs font-semibold text-amber-300">Kisah Hook</span>
                        <p className="text-white font-medium line-clamp-2">{st.payload?.story_hook || st.description}</p>
                      </div>
                    </div>
                    {st.payload?.mascot_dialogue && (
                      <div className="text-[#10261F] font-medium bg-[#F7F8F4] p-2.5 rounded-xl border border-[#DEE3D8] flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-[#EDF4F0] border border-[#D4E2DA] overflow-hidden shrink-0">
                          <img
                            src={sukuPenyuMascotImg}
                            alt="Suku"
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = sukuPenyuMascotImg;
                            }}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <p className="flex-1">"{st.payload.mascot_dialogue}"</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Step 2: Engagement Micro-CPA Blocks */}
                {stepType === "ENGAGEMENT" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                    {(st.cpa_blocks || [
                      { block_type: "VISUAL_STORY", title: "Visual Story", content: { text: "Visual story" } },
                      { block_type: "COMPARISON_SPLIT", title: "Comparison", content: { left: "A", right: "B" } },
                      { block_type: "STEP_BY_STEP", title: "Steps", content: { steps: ["1"] } },
                      { block_type: "MYTH_BUSTER", title: "Myth Buster", content: { myth: "M", fact: "F" } }
                    ]).map((cpa, cIdx) => (
                      <div key={cIdx} className="p-3 bg-[#F7F8F4] rounded-xl border border-[#DEE3D8] space-y-1">
                        <span className="text-xs font-semibold text-[#133E30]">
                          {cpa.block_type}
                        </span>
                        <h5 className="font-semibold text-[#10261F] text-xs mt-1">{cpa.title}</h5>
                        {cpa.block_type === "VISUAL_STORY" && <p className="text-[#3C544B] text-xs">{cpa.content?.text}</p>}
                        {cpa.block_type === "COMPARISON_SPLIT" && (
                          <div className="grid grid-cols-2 gap-1.5 text-xs pt-1">
                            <span className="p-1.5 bg-white border border-[#DEE3D8] rounded-lg text-[#3C544B]">A: {cpa.content?.left}</span>
                            <span className="p-1.5 bg-white border border-[#DEE3D8] rounded-lg text-[#3C544B]">B: {cpa.content?.right}</span>
                          </div>
                        )}
                        {cpa.block_type === "STEP_BY_STEP" && (
                          <ol className="list-decimal list-inside text-[#3C544B] text-xs space-y-0.5">
                            {Array.isArray(cpa.content?.steps) ? cpa.content.steps.map((sItem, sI) => <li key={sI}>{sItem}</li>) : <li>{cpa.content?.text}</li>}
                          </ol>
                        )}
                        {cpa.block_type === "MYTH_BUSTER" && (
                          <div className="text-xs space-y-0.5">
                            <p className="text-rose-700 font-medium">Mitos: {cpa.content?.myth}</p>
                            <p className="text-[#133E30] font-medium">Fakta: {cpa.content?.fact}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Step 3: Lesson Breakdown */}
                {stepType === "LESSON" && (
                  <div className="space-y-2 text-xs">
                    <p className="text-[#10261F] font-semibold">{st.payload?.concept_summary || st.objective || "Penerangan konsep utama KSSR."}</p>
                    {Array.isArray(st.payload?.key_points) && (
                      <ul className="list-disc list-inside text-[#3C544B] space-y-0.5">
                        {st.payload.key_points.map((kp, kI) => <li key={kI}>{kp}</li>)}
                      </ul>
                    )}
                  </div>
                )}

                {/* Step 4: Practice Interactive Widget */}
                {stepType === "PRACTICE" && (
                  <div className="text-xs space-y-1">
                    <p className="text-[#133E30] font-semibold">Widget Interaktif: <span className="underline">{st.payload?.widget_type || "base_ten_blocks"}</span></p>
                    <p className="text-[#3C544B]">Objektif Aktiviti: {st.payload?.interactive_data?.topic || "Latihan Pengukuhan KSSR"}</p>
                  </div>
                )}

                {/* Step 5: Flashcards */}
                {stepType === "FLASHCARDS" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {(st.cards || [{ term: "Terma KSSR", definition: "Definisi asas" }]).map((card, cI) => (
                      <div key={cI} className="p-2.5 bg-[#F7F8F4] rounded-xl border border-[#DEE3D8]">
                        <span className="font-semibold text-[#133E30] block">{card.term}</span>
                        <span className="text-xs text-[#3C544B]">{card.definition}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Step 6: Mini Game */}
                {stepType === "MINI_GAME" && (
                  <div className="text-xs space-y-1">
                    <p className="text-[#133E30] font-semibold">Permainan Mini: {st.payload?.game_type || "SortingGame"}</p>
                    <p className="text-[#586D65]">Sasaran: {st.payload?.game_config?.targetCategory || "Utama"}</p>
                  </div>
                )}

                {/* Step 7: Quiz Questions */}
                {stepType === "QUIZ" && (
                  <div className="space-y-2 text-xs">
                    {(st.questions || [{ question: "Soalan Kuiz PBD KSSR?", options: ["A", "B", "C"], explanation: "Penerangan jawapan tepat." }]).map((q, qI) => (
                      <div key={qI} className="p-3 bg-[#F7F8F4] rounded-xl border border-[#DEE3D8] space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-semibold text-[#10261F]">{q.question}</p>
                          <span className="text-xs font-semibold text-amber-800 whitespace-nowrap">
                            {q.pbd_level || "TP3"}
                          </span>
                        </div>
                        <p className="text-xs text-[#586D65]">Pilihan: {Array.isArray(q.options) ? q.options.join(" · ") : q.options}</p>
                        <p className="text-xs text-[#133E30] font-medium">Penerangan: {q.explanation}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Step 8: Complete */}
                {stepType === "COMPLETE" && (
                  <div className="text-xs space-y-1">
                    <p className="text-[#133E30] font-semibold">{st.payload?.mastery_summary || "Penguasaan SP KSSR Selesai."}</p>
                    <p className="text-amber-800 font-semibold tabular-metric">Ganjaran: +{st.payload?.xp_earned || 100} XP · +{st.payload?.coins_earned || 25} Syiling</p>
                  </div>
                )}

                {/* Step 9: Reward */}
                {stepType === "REWARD" && (
                  <div className="text-xs flex items-center justify-between bg-[#F7F8F4] p-3 rounded-xl border border-[#DEE3D8]">
                    <div>
                      <p className="font-semibold text-[#10261F]">Lencana: {st.payload?.badge || "Wira KSSR"}</p>
                      <p className="text-[#586D65] text-xs">Item Drop: {st.payload?.item_drop || "Pingat Kembara"}</p>
                    </div>
                    <span className="text-2xl">{st.payload?.item_icon || "👑"}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Completion Summary */}
      {completion_report.skills_mastered && (
        <div className="p-4 bg-[#EDF4F0] border border-[#D4E2DA] rounded-xl text-xs space-y-1">
          <span className="font-semibold text-[#133E30] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Kemahiran Dikuasai
          </span>
          <p className="text-[#10261F] font-medium">
            {completion_report.skills_mastered.join(", ")}
          </p>
        </div>
      )}
    </div>
  );
}

export default AdventurePreview;
