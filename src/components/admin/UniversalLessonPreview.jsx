import React, { useState, useMemo } from "react";
import sukuPenyuMascotImg from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";
import { generateDynamicImagePrompt, getPromptSeed } from "@/utils/generateDynamicImagePrompt";
import { getStaticFallbackImage } from "@/services/aiImageEngine";
import StoryHookMedia from "@/components/lesson/StoryHookMedia";
import {
  Heart,
  Star,
  ChevronLeft,
  RotateCcw,
  Smartphone,
  Tablet,
  Code,
  Eye,
  CheckCircle2,
  Sparkles,
  ScanSearch
} from "lucide-react";
import { getWidgetComponent } from "@/lib/widgetRegistry";
import BlockRenderer from "@/components/lesson/BlockRenderer";
import LessonShellRenderer from "@/components/lesson/LessonShellRenderer";
import Flashcards from "@/components/lesson/Flashcards";
import VisualDiagnosticsOverlay from "@/components/lesson/VisualDiagnosticsOverlay";
import { extractLegacySceneDiagnostics } from "@/utils/visualDiagnosticsExtractor";
import confetti from "canvas-confetti";
import { sanitizeStudentText } from "@/lib/sanitizeStudentText";
import { formatMalaySpeechText } from "@/lib/malaySpeechFormatter";

/**
 * StoryScene Component (Step 1: Briefing)
 */
function StoryScene({ data, mascotName = "Suku Penyu 🐢", studentName = "Kawan", devView = false }) {
  const payload = data?.payload || {};
  const rawHook = (payload.story_hook || data.description || "Mari mulakan pengembaraan pembelajaran hari ini!").replace(/\{student_name\}/g, studentName);
  const cleanHook = devView ? rawHook : sanitizeStudentText(rawHook);

  const rawDialogue = (payload.mascot_dialogue || payload.dialogue_template || "Hai {student_name}! Jom kita kembara bersama-sama!").replace(/\{student_name\}/g, studentName);
  const cleanDialogue = devView ? rawDialogue : sanitizeStudentText(rawDialogue);

  const speakDialogue = (text) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(formatMalaySpeechText(text));
    utt.lang = "ms-MY";
    utt.rate = 0.9;
    window.speechSynthesis.speak(utt);
  };

  const storyText = payload.story_text || data.title || "";
  const fallbackStorySceneImg = getStaticFallbackImage(payload.topic, storyText);
  const storyImagePrompt = payload.image_prompt || payload.visual_prompt || storyText || payload.topic || "";
  const dynamicStoryPrompt = generateDynamicImagePrompt({
    subject: payload.subject || "Matematik",
    grade: payload.grade || "Tahun 1",
    topic: payload.topic || "Nombor hingga 100",
    sceneType: "STORY",
    visualDescription: payload.visual_description || "",
    storyText: storyImagePrompt
  });
  const storySeed = getPromptSeed(dynamicStoryPrompt);
  const storyBannerUrl = (payload.image_url && !payload.image_url.includes("suku_penyu_mascot"))
    ? payload.image_url
    : `https://image.pollinations.ai/prompt/${encodeURIComponent(dynamicStoryPrompt)}?width=800&height=450&nologo=true&seed=${storySeed}`;

  return (
    <div className="space-y-4 text-left font-sans">
      {/* Story Banner with Suku Penyu Visual & Text */}
      <div className="overflow-hidden bg-white border border-[#DEE3D8] rounded-2xl space-y-3 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
        <div className="relative w-full h-44 sm:h-52 bg-[#EDF4F0] flex items-center justify-center overflow-hidden">
          <StoryHookMedia content={payload} storyVisual={storyBannerUrl} fallbackSceneImg={fallbackStorySceneImg} />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent pointer-events-none" />
          <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-200">
              Kisah Misi Kembara
            </span>
            <span className="text-xs">🐢</span>
          </div>
        </div>

        <div className="p-4 space-y-2">
          <span className="text-xs font-semibold text-[#133E30] block">
            Pengenalan Misi Kembara
          </span>
          <h3 className="text-base font-heading font-bold text-[#10261F]">
            {devView ? (data.title || "Kisah Misi KSSR") : sanitizeStudentText(data.title || "Kisah Misi Kembara")}
          </h3>
          <p className="text-xs text-[#3C544B] leading-relaxed font-medium">
            {cleanHook}
          </p>
        </div>
      </div>

      {/* Suggestive Story Continuation: How to Help Suku Penyu */}
      <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-200 flex items-start gap-3">
        <div className="w-8 h-8 rounded-xl bg-white border border-amber-200 flex items-center justify-center shrink-0 text-amber-700 font-bold text-sm">
          💡
        </div>
        <div className="space-y-0.5 text-left">
          <span className="text-xs font-semibold text-amber-800 block">
            Cara Membantu {mascotName}
          </span>
          <p className="text-xs sm:text-sm text-[#10261F] font-medium leading-relaxed">
            {devView
              ? payload.help_continuation || payload.help_guide || "Mari kita bantu Suku Penyu menyelesaikan cabaran ini dengan menguasai kemahiran subtopik ini bersama-sama!"
              : sanitizeStudentText(
                  payload.help_continuation || payload.help_guide || "Mari kita bantu Suku Penyu menyelesaikan cabaran ini dengan menguasai kemahiran subtopik ini bersama-sama!"
                )}
          </p>
        </div>
      </div>

      {/* Mascot Dialogue Bubble with Profile Picture */}
      <div className="p-4 bg-[#EDF4F0] border border-[#D4E2DA] rounded-2xl flex items-start gap-3">
        <div className="w-12 h-12 rounded-2xl bg-white border border-[#D4E2DA] flex items-center justify-center shrink-0 overflow-hidden">
          <img
            src={sukuPenyuMascotImg}
            alt={mascotName}
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = sukuPenyuMascotImg;
            }}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="space-y-2 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-bold text-[#133E30]">{mascotName}</h4>
            <button
              onClick={() => speakDialogue(cleanDialogue)}
              className="px-3 py-1.5 bg-[#133E30] hover:bg-[#1A5240] text-white rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors whitespace-nowrap"
            >
              🔊 Dengar Suku
            </button>
          </div>
          <p className="text-xs text-[#10261F] font-medium leading-relaxed">
            "{cleanDialogue}"
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * TeachingScene Component (Step 2 & 3: Engagement & Lesson)
 */
function TeachingScene({ data, devView = false }) {
  const payload = data?.payload || {};
  const cpaBlocks = data?.cpa_blocks || payload?.cpa_blocks;

  return (
    <div className="space-y-4 text-left font-sans">
      {/* Visual Learning Blocks */}
      {Array.isArray(cpaBlocks) && cpaBlocks.length > 0 && (
        <div className="space-y-3">
          <span className="text-xs font-semibold text-[#133E30] block">
            {devView ? "Pembelajaran CPA (Konkrit-Bergambar-Abstrak)" : "Panduan Pembelajaran Visual"}
          </span>
          <div className="grid grid-cols-1 gap-2.5">
            {cpaBlocks.map((cpa, idx) => (
              <div key={idx} className="p-3.5 bg-white border border-[#DEE3D8] rounded-xl space-y-1">
                {devView && (
                  <span className="text-[11px] font-mono font-semibold text-[#586D65]">
                    {cpa.block_type}
                  </span>
                )}
                <h5 className="text-xs font-bold text-[#10261F] mt-1">
                  {devView ? cpa.title : sanitizeStudentText(cpa.title)}
                </h5>
                {cpa.block_type === "VISUAL_STORY" && (
                  <p className="text-xs text-[#3C544B]">
                    {devView ? cpa.content?.text : sanitizeStudentText(cpa.content?.text)}
                  </p>
                )}
                {cpa.block_type === "COMPARISON_SPLIT" && (
                  <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                    <div className="p-2 bg-[#F7F8F4] rounded-lg border border-[#DEE3D8] text-[#3C544B]">
                      ⬅️ {devView ? cpa.content?.left : sanitizeStudentText(cpa.content?.left)}
                    </div>
                    <div className="p-2 bg-[#F7F8F4] rounded-lg border border-[#DEE3D8] text-[#3C544B]">
                      ➡️ {devView ? cpa.content?.right : sanitizeStudentText(cpa.content?.right)}
                    </div>
                  </div>
                )}
                {cpa.block_type === "STEP_BY_STEP" && (
                  <ol className="list-decimal list-inside text-xs text-[#3C544B] space-y-1 pt-1 font-medium">
                    {Array.isArray(cpa.content?.steps)
                      ? cpa.content.steps.map((st, sI) => <li key={sI}>{devView ? st : sanitizeStudentText(st)}</li>)
                      : <li>{devView ? cpa.content?.text : sanitizeStudentText(cpa.content?.text)}</li>}
                  </ol>
                )}
                {cpa.block_type === "MYTH_BUSTER" && (
                  <div className="text-xs space-y-1 pt-1 font-semibold">
                    <p className="text-rose-700">❌ Mitos: {devView ? cpa.content?.myth : sanitizeStudentText(cpa.content?.myth)}</p>
                    <p className="text-[#133E30]">✅ Fakta: {devView ? cpa.content?.fact : sanitizeStudentText(cpa.content?.fact)}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Lesson Concept Breakdown */}
      {payload.concept_summary && (
        <div className="p-4 bg-[#EDF4F0] border border-[#D4E2DA] rounded-2xl space-y-2">
          <span className="text-xs font-semibold text-[#133E30] block">
            {devView ? "Rumusan Konsep DSKP" : "Rumusan Konsep Pembelajaran"}
          </span>
          <p className="text-xs text-[#10261F] font-semibold leading-relaxed">
            {devView ? payload.concept_summary : sanitizeStudentText(payload.concept_summary)}
          </p>
          {Array.isArray(payload.key_points) && (
            <ul className="list-disc list-inside text-xs text-[#3C544B] space-y-1 pt-1">
              {payload.key_points.map((kp, kI) => <li key={kI}>{devView ? kp : sanitizeStudentText(kp)}</li>)}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * ActivityScene Component (Step 4: Practice Interactive Widget)
 */
function ActivityScene({ data, devView = false }) {
  const payload = data?.payload || {};
  const widgetType = payload.widget_type || data.widget_type || "base_ten_blocks";
  const WidgetComponent = getWidgetComponent(widgetType);

  return (
    <div className="space-y-4 text-left font-sans">
      <div className="p-3 bg-[#EDF4F0] border border-[#D4E2DA] rounded-xl flex items-center justify-between text-xs">
        <span className="font-bold text-[#133E30]">Aktiviti Interaktif</span>
        {devView && (
          <span className="font-mono text-xs text-[#586D65]">Widget: {widgetType}</span>
        )}
      </div>

      <div className="bg-white border border-[#DEE3D8] rounded-2xl p-4 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
        <WidgetComponent
          widgetType={widgetType}
          data={payload.interactive_data || payload}
          targetNumber={payload.targetNumber || payload.target_number || 34}
          targetSentence={payload.targetSentence || payload.target_sentence || "Ahmad membaca buku di perpustakaan"}
          wordBank={payload.wordBank || payload.word_bank || null}
          targetFraction={payload.targetFraction || payload.target_fraction || "1/2"}
          shapeType={payload.shapeType || payload.shape_type || "circle"}
          leftVal={payload.leftVal ?? payload.left_val ?? 42}
          rightVal={payload.rightVal ?? payload.right_val ?? 68}
          correctRelation={payload.correctRelation || payload.correct_relation || "LESS_THAN"}
        />
      </div>
    </div>
  );
}

/**
 * QuizScene Component (Step 7: Assessment)
 */
function QuizScene({ data, devView = false }) {
  const questions = data?.questions || data?.payload?.questions || [
    {
      question: "Apakah nilai tempat bagi digit 4 dalam nombor 45?",
      options: ["Puluh", "Sa", "Ratus"],
      correct_index: 0,
      explanation: "Digit 4 berada di kedudukan puluh.",
      pbd_level: "TP3"
    }
  ];

  const [selectedIdx, setSelectedIdx] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const currentQ = questions[0] || {};
  const cleanQText = devView ? currentQ.question : sanitizeStudentText(currentQ.question);

  return (
    <div className="space-y-4 text-left font-sans">
      <div className="p-4 bg-white border border-[#DEE3D8] rounded-2xl space-y-3 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[#133E30]">
            {devView ? `Pentaksiran PBD (${currentQ.pbd_level || "TP3"})` : "Soalan Latihan"}
          </span>
          <span className="font-semibold text-[#586D65] tabular-metric">Soalan 1 daripada {questions.length}</span>
        </div>

        <h4 className="text-sm font-heading font-bold text-[#10261F] leading-relaxed">{cleanQText}</h4>

        <div className="space-y-2 pt-1">
          {Array.isArray(currentQ.options) && currentQ.options.map((opt, oI) => {
            const isSelected = selectedIdx === oI;
            const isCorrect = oI === (currentQ.correct_index ?? 0);
            const cleanOpt = devView ? opt : sanitizeStudentText(opt);

            let btnStyle = "bg-[#F7F8F4] border-[#DEE3D8] text-[#10261F] hover:border-[#133E30]/50";
            if (submitted) {
              if (isCorrect) btnStyle = "bg-[#EDF4F0] border-[#133E30] text-[#133E30]";
              else if (isSelected) btnStyle = "bg-rose-50 border-rose-300 text-rose-800";
            } else if (isSelected) {
              btnStyle = "bg-[#EDF4F0] border-[#133E30] text-[#133E30]";
            }

            return (
              <button
                key={oI}
                onClick={() => {
                  if (!submitted) setSelectedIdx(oI);
                }}
                className={`w-full p-3 rounded-xl border text-xs font-semibold text-left transition-colors flex items-center justify-between ${btnStyle}`}
              >
                <span>{cleanOpt}</span>
                {submitted && isCorrect && <CheckCircle2 className="w-4 h-4 text-[#133E30]" />}
              </button>
            );
          })}
        </div>

        {!submitted && (
          <button
            onClick={() => {
              if (selectedIdx !== null) setSubmitted(true);
            }}
            disabled={selectedIdx === null}
            className="w-full h-10 bg-[#133E30] hover:bg-[#1A5240] disabled:opacity-50 text-white font-semibold text-xs rounded-xl transition-colors mt-2 whitespace-nowrap"
          >
            Hantar Jawapan
          </button>
        )}

        {submitted && (
          <div className="p-3 bg-[#F7F8F4] rounded-xl border border-[#DEE3D8] text-xs space-y-1">
            <span className="font-bold text-[#133E30] block">Penerangan Jawapan:</span>
            <p className="text-[#3C544B]">{devView ? currentQ.explanation : sanitizeStudentText(currentQ.explanation)}</p>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * RewardScene Component (Step 9: Rewards)
 */
function RewardScene({ data, lessonPackage, onReviewSubtopic, devView = false }) {
  const payload = data?.payload || {};
  const metadata = lessonPackage?.admin_metadata || {};
  const spCode = metadata.sp_code || "SP Utama";
  const topicTitle = metadata.topic || lessonPackage?.subject || "Tajuk Pembelajaran";

  return (
    <div className="p-6 bg-[#133E30] border border-[#1E5845] text-white rounded-2xl text-center space-y-4">
      <div className="w-16 h-16 rounded-full bg-amber-500/20 border border-amber-400 mx-auto flex items-center justify-center text-3xl">
        {payload.item_icon || "👑"}
      </div>
      <div>
        <span className="text-xs font-semibold text-amber-300 block">
          Tahniah · Misi Selesai
        </span>
        <h3 className="text-xl font-heading font-bold text-white mt-1">
          {devView ? (payload.badge || "Wira KSSR Pembelajaran") : sanitizeStudentText(payload.badge || "Wira Pembelajaran")}
        </h3>
        <p className="text-xs text-[#D6E5DD] mt-1">
          Item Drop: {devView ? payload.item_drop : sanitizeStudentText(payload.item_drop || "Pingat Kembara Kecemerlangan")}
        </p>
      </div>

      {/* PETA KEPUTUSAN PENGEMBARAAN */}
      <div className="p-4 bg-white text-[#10261F] rounded-2xl border border-[#DEE3D8] text-left space-y-3">
        <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-2">
          <span className="text-xs font-bold text-[#10261F]">
            Peta Keputusan Pengembaraan
          </span>
          <span className="text-xs font-semibold text-[#133E30] tabular-metric">
            Dikuasai (100%)
          </span>
        </div>

        <div className="p-3 bg-[#F7F8F4] rounded-xl border border-[#DEE3D8] space-y-1 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-[#10261F]">Subtopik SP {spCode}: {topicTitle}</span>
            <span className="font-bold text-[#133E30] shrink-0">LULUS</span>
          </div>
          <p className="text-xs text-[#586D65]">
            Kemahiran bagi {topicTitle} telah dikuasai dengan cemerlang mengikut piawaian PBD.
          </p>
        </div>

        {onReviewSubtopic && (
          <button
            onClick={onReviewSubtopic}
            className="w-full py-2.5 px-4 bg-[#EDF4F0] hover:bg-[#D4E2DA] text-[#133E30] font-semibold text-xs rounded-xl border border-[#D4E2DA] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            Ulangkaji Subtopik (Semak Infografik)
          </button>
        )}
      </div>

      <div className="flex justify-center gap-4 bg-[#0E2E24] p-3 rounded-2xl border border-[#1E5845] text-xs font-bold tabular-metric">
        <span className="text-amber-300 flex items-center gap-1">
          <Star className="w-4 h-4 fill-amber-300" /> +{payload.xp_earned || 100} XP
        </span>
        <span className="text-[#D6E5DD]">+{payload.coins_earned || 25} Syiling</span>
      </div>
    </div>
  );
}

/**
 * Universal Lesson Preview Component
 * Mobile-first Student Experience Simulator for Admin Content Studio
 */
export default function UniversalLessonPreview({ lessonPackage, previewMode = true }) {
  const [deviceFrame, setDeviceFrame] = useState("mobile"); // "mobile" | "tablet"
  const [devView, setDevView] = useState(false);
  const [visualDiagnostics, setVisualDiagnostics] = useState(false);
  const [sceneIndex, setSceneIndex] = useState(0);

  const stepsList = useMemo(() => {
    if (!lessonPackage) return [];
    if (Array.isArray(lessonPackage.steps) && lessonPackage.steps.length > 0) return lessonPackage.steps;
    if (Array.isArray(lessonPackage.mission_journey) && lessonPackage.mission_journey.length > 0) return lessonPackage.mission_journey;
    return [];
  }, [lessonPackage]);

  const isV2 = Boolean(
    lessonPackage?.version === "2.0" || 
    lessonPackage?.lesson?.version === "2.0" ||
    lessonPackage?.lesson?.blocks ||
    lessonPackage?.blocks
  );

  if (!lessonPackage || (!isV2 && stepsList.length === 0)) {
    return (
      <div className="p-8 text-center bg-white border border-[#DEE3D8] rounded-2xl space-y-3 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
        <Sparkles className="w-8 h-8 text-[#133E30] mx-auto" />
        <h4 className="text-sm font-heading font-bold text-[#10261F]">Tiada Kandungan Untuk Dipratonton</h4>
        <p className="text-xs text-[#586D65]">Sila jana Pakej Misi AI terlebih dahulu.</p>
      </div>
    );
  }

  const currentScene = stepsList[sceneIndex] || stepsList[0];
  const stepType = (currentScene?.step_type || currentScene?.stage || "BRIEFING").toUpperCase();

  const handleNext = () => {
    if (sceneIndex < stepsList.length - 1) {
      setSceneIndex(prev => prev + 1);
    } else {
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
    }
  };

  const handlePrev = () => {
    if (sceneIndex > 0) {
      setSceneIndex(prev => prev - 1);
    }
  };

  return (
    <div className="space-y-4 max-w-4xl mx-auto text-left font-sans">
      {/* SIMULATOR TOOLBAR */}
      <div className="p-3 bg-white border border-[#DEE3D8] rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
        <div className="flex items-center gap-2">
          <span className="font-heading font-bold text-[#10261F] flex items-center gap-1.5">
            <Eye className="w-4 h-4 text-[#133E30]" /> Pratinjau Simulator Pelajar
          </span>
          <span aria-hidden="true" className="text-[#8C9E96]">·</span>
          <span className="text-xs font-semibold text-[#586D65]">
            {lessonPackage.subject || lessonPackage.lesson?.metadata?.subject || lessonPackage.admin_metadata?.subject || "Matematik"} ({lessonPackage.grade || lessonPackage.lesson?.metadata?.grade || lessonPackage.admin_metadata?.year || "Tahun 1"})
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Device Toggle */}
          <div className="flex bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl p-1">
            <button
              onClick={() => setDeviceFrame("mobile")}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors whitespace-nowrap ${
                deviceFrame === "mobile" ? "bg-[#133E30] text-white" : "text-[#586D65] hover:text-[#10261F]"
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" /> Mobile
            </button>
            <button
              onClick={() => setDeviceFrame("tablet")}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors whitespace-nowrap ${
                deviceFrame === "tablet" ? "bg-[#133E30] text-white" : "text-[#586D65] hover:text-[#10261F]"
              }`}
            >
              <Tablet className="w-3.5 h-3.5" /> Tablet
            </button>
          </div>

          {/* Visual Diagnostics Toggle */}
          <button
            type="button"
            onClick={() => setVisualDiagnostics((prev) => !prev)}
            aria-pressed={visualDiagnostics}
            className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
              visualDiagnostics
                ? "bg-[#133E30] text-white border-[#133E30]"
                : "bg-[#F7F8F4] text-[#3C544B] border-[#DEE3D8] hover:bg-[#EFF4F0]"
            }`}
          >
            <ScanSearch className="w-3.5 h-3.5 shrink-0" />
            <span>Visual Diagnostics</span>
          </button>

          {/* Dev View Toggle */}
          <button
            onClick={() => setDevView(!devView)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors ${
              devView ? "bg-[#133E30] text-white border-[#133E30]" : "bg-[#F7F8F4] text-[#3C544B] border-[#DEE3D8] hover:bg-[#EFF4F0]"
            }`}
          >
            <Code className="w-3.5 h-3.5" /> {devView ? "Mod Pembangun" : "Mod Pelajar"}
          </button>

          {/* Restart */}
          <button
            onClick={() => setSceneIndex(0)}
            className="p-2 bg-[#F7F8F4] border border-[#DEE3D8] hover:bg-[#EFF4F0] text-[#3C544B] rounded-xl transition-colors"
            title="Mula Semula"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* DEVELOPER DEBUG PANEL (ADMIN METADATA INSPECTOR) */}
      {devView && (
        <div className="p-3 bg-white border border-[#DEE3D8] rounded-2xl text-xs font-mono text-[#3C544B] space-y-2">
          <div className="flex justify-between border-b border-[#DEE3D8] pb-1.5">
            <span>SCENE TYPE: <strong className="text-[#10261F]">{stepType}</strong></span>
            <span>WIDGET: <strong className="text-[#10261F]">{currentScene?.payload?.widget_type || "default"}</strong></span>
            <span className="tabular-metric">SCENE INDEX: <strong className="text-[#10261F]">{sceneIndex + 1}/{stepsList.length}</strong></span>
          </div>
          {lessonPackage.admin_metadata && (
            <div className="text-xs space-y-0.5 text-[#586D65] bg-[#F7F8F4] p-2.5 rounded-xl border border-[#DEE3D8]">
              <span className="font-bold text-[#133E30] block mb-1">Admin Metadata (Teacher/Admin Layer Only):</span>
              <div className="grid grid-cols-2 gap-x-2 gap-y-0.5">
                <span>Subjek: {lessonPackage.admin_metadata.subject}</span>
                <span>Tahun: {lessonPackage.admin_metadata.year} ({lessonPackage.admin_metadata.grade})</span>
                <span>Kod SK: {lessonPackage.admin_metadata.sk_code}</span>
                <span>Kod SP: {lessonPackage.admin_metadata.sp_code}</span>
                <span>Pedagogi: {lessonPackage.admin_metadata.pedagogy_block}</span>
                <span>PBD Target: {lessonPackage.admin_metadata.target_tp}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SIMULATED DEVICE FRAME CONTAINER */}
      <div className="flex justify-center">
        {(lessonPackage.version === "2.0" || lessonPackage.lesson?.version === "2.0") ? (
          <div className={`w-full transition-all duration-300 bg-[#F7F8F4] border-4 border-[#133E30] rounded-[32px] shadow-lg overflow-hidden overflow-y-auto relative ${
            deviceFrame === "mobile" ? "max-w-[400px] h-[720px]" : "max-w-[720px] h-[640px]"
          }`}>
            <LessonShellRenderer 
              lesson={lessonPackage.lesson || lessonPackage} 
              studentName="Murid Contoh" 
              enableVisualDiagnostics={true}
              visualDiagnostics={visualDiagnostics}
              onToggleVisualDiagnostics={setVisualDiagnostics}
              onLessonComplete={() => {
                confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
              }}
            />
          </div>
        ) : (
          <div className={`w-full transition-all duration-300 bg-[#F7F8F4] border-4 border-[#133E30] rounded-[32px] shadow-lg overflow-hidden flex flex-col ${
            deviceFrame === "mobile" ? "max-w-[400px] min-h-[640px]" : "max-w-[720px] min-h-[580px]"
          }`}>
            {/* SIMULATED TOP BAR */}
          <div className="p-4 bg-white border-b border-[#DEE3D8] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-lg">🌎</span>
              <span className="text-xs font-heading font-bold text-[#10261F] truncate max-w-[140px]">
                {lessonPackage.student_ui?.world_title || lessonPackage.world?.world_name || `Dunia ${lessonPackage.subject || "StudyQuest"}`}
              </span>
            </div>

            <div className="flex items-center gap-3 tabular-metric">
              <span className="text-xs font-bold text-rose-700 flex items-center gap-1">
                <Heart className="w-3.5 h-3.5 fill-rose-600 text-rose-600" /> 5
              </span>
              <span className="text-xs font-bold text-amber-700 flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" /> +100 XP
              </span>
            </div>
          </div>

          {/* SIMULATED SCENE PROGRESS BAR */}
          <div className="w-full bg-[#EAEFE7] h-1.5">
            <div
              className="bg-[#133E30] h-1.5 transition-all duration-300"
              style={{ width: `${((sceneIndex + 1) / stepsList.length) * 100}%` }}
            />
          </div>

          {/* MAIN SCENE CONTENT AREA */}
          <div className="p-5 flex-1 overflow-y-auto bg-[#F7F8F4] space-y-4">
            {stepType === "BRIEFING" && <StoryScene data={currentScene} devView={devView} />}
            {(stepType === "ENGAGEMENT" || stepType === "LESSON") && <TeachingScene data={currentScene} devView={devView} />}
            {stepType === "PRACTICE" && <ActivityScene data={currentScene} devView={devView} />}
            {stepType === "FLASHCARDS" && (
              <Flashcards cards={currentScene.cards || [{ term: "Terma Pembelajaran", definition: "Definisi asas" }]} />
            )}
            {stepType === "QUIZ" && <QuizScene data={currentScene} devView={devView} />}
            {stepType === "REWARD" && (
              <RewardScene
                data={currentScene}
                lessonPackage={lessonPackage}
                onReviewSubtopic={() => setSceneIndex(1)}
                devView={devView}
              />
            )}

            {/* Fallback for other step types */}
            {!["BRIEFING", "ENGAGEMENT", "LESSON", "PRACTICE", "FLASHCARDS", "QUIZ", "REWARD"].includes(stepType) && (
              <BlockRenderer block={currentScene} studentName="Pelajar Cemerlang" />
            )}

            {visualDiagnostics && (
              <VisualDiagnosticsOverlay
                variant="card"
                diagnostics={extractLegacySceneDiagnostics(stepType, currentScene, lessonPackage)}
              />
            )}
          </div>

          {/* BOTTOM ACTION BAR */}
          <div className="p-4 bg-white border-t border-[#DEE3D8] flex items-center justify-between shrink-0">
            <button
              onClick={handlePrev}
              disabled={sceneIndex === 0}
              className="h-10 px-4 bg-[#F7F8F4] hover:bg-[#EFF4F0] border border-[#DEE3D8] disabled:opacity-40 text-[#3C544B] font-semibold text-xs rounded-xl flex items-center gap-1 transition-colors whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4" /> Kembali
            </button>

            <span className="text-xs font-semibold text-[#586D65] tabular-metric">
              {sceneIndex + 1} / {stepsList.length}
            </span>

            <button
              onClick={handleNext}
              className="h-10 px-5 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-xs rounded-xl flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <span>{sceneIndex < stepsList.length - 1 ? "Teruskan" : "Selesai"}</span>
            </button>
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
