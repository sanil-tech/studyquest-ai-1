// src/components/lesson/BlockRenderer.jsx
// Reusable Polymorphic Block Renderer for StudyQuest DSKP Learning Packages
// Enhancements for Phase 1-4: Pedagogical badges, Suku Mascot Induction Card 🐢, Worked Examples, PBD Assessments, Reflection Journal, and "Teruskan Misi ➡️" buttons.

import React, { useMemo, useState } from "react";
import sukuPenyuMascotImg from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";
import { personalize, replaceStudentVariables } from "@/lib/personalize";
import { generateDynamicImagePrompt, getPromptSeed } from "@/utils/generateDynamicImagePrompt";
import { getStaticFallbackImage } from "@/services/aiImageEngine";
import { formatMalaySpeechText } from "@/lib/malaySpeechFormatter";
import StoryHookMedia from "@/components/lesson/StoryHookMedia";
import {
  Tv,
  BookOpen,
  Brain,
  Sparkles,
  Gamepad2,
  Volume2,
  VolumeX,
  HelpCircle,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Target,
  PenTool,
  Award,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";

import Flashcards from "@/components/lesson/Flashcards";
import MindMap from "@/components/lesson/MindMap";
import InfographicBlock from "@/components/lesson/InfographicBlock";
import InteractiveActivity from "@/components/lesson/InteractiveActivity";
import BaseTenBlocksWidget from "@/components/widgets/BaseTenBlocksWidget";
import SentenceBuilderWidget from "@/components/widgets/SentenceBuilderWidget";
import FractionSlicerWidget from "@/components/widgets/FractionSlicerWidget";
import NumberScaleWidget from "@/components/widgets/NumberScaleWidget";
import DragAndDropWidget from "@/components/widgets/DragAndDropWidget";
import MatchingCardsWidget from "@/components/widgets/MatchingCardsWidget";
import QuizWheelWidget from "@/components/widgets/QuizWheelWidget";
import { getWidgetComponent } from "@/lib/widgetRegistry";

// ==========================================
// TEXT FORMATTING UTILITIES & STUDENT CONTENT SANITIZER
// ==========================================
export const sanitizeStudentText = (text) => {
  if (!text) return "";
  return String(text)
    .replace(/\bSP\s*\d+(\.\d+)*/gi, "")
    .replace(/\bSK\s*\d+(\.\d+)*/gi, "")
    .replace(/\bTP[1-6]\b/gi, "")
    .replace(/\bMicro\s*CPA\b/gi, "")
    .replace(/\bComparison_Split\b/gi, "")
    .replace(/\bMyth_Buster\b/gi, "")
    .replace(/\bStep\s*#?\d+\b/gi, "")
    .replace(/Pelajaran SP\s*\d+(\.\d+)*/gi, "")
    .replace(/\(SP\s*\d+(\.\d+)*\)/gi, "")
    .replace(/\(SK\s*\d+(\.\d+)*\)/gi, "")
    .replace(/\s+/g, " ")
    .trim();
};

export const bersihkanTeksUntukSuara = (text) => {
  if (!text) return "";
  const cleaned = sanitizeStudentText(text);
  const withoutMarkdown = String(cleaned)
    .replace(/\\n/g, "\n")
    .replace(/[#*_`🔸]/g, " ");
  return formatMalaySpeechText(withoutMarkdown);
};

const escapeHtml = (raw) =>
  String(raw)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export const parseMarkdownToHTML = (text) => {
  if (!text) return "";
  const cleanText = escapeHtml(String(text).replace(/\\n/g, "\n"));
  const lines = cleanText.split("\n");
  let htmlOutput = [];

  lines.forEach((line) => {
    let trimmed = line.trim();
    if (trimmed === "") return;
    if (trimmed.startsWith("# ")) {
      htmlOutput.push(`<h1 class="text-base sm:text-lg font-bold font-heading text-[#133E30] my-3">${trimmed.slice(2)}</h1>`);
      return;
    }
    if (trimmed.startsWith("## ")) {
      htmlOutput.push(`<h2 class="text-sm sm:text-base font-bold font-heading text-[#10261F] my-2">${trimmed.slice(3)}</h2>`);
      return;
    }
    if (trimmed.startsWith("### ")) {
      htmlOutput.push(`<h3 class="text-sm font-semibold text-[#133E30] my-1">${trimmed.slice(4)}</h3>`);
      return;
    }
    htmlOutput.push(`<p class="text-xs sm:text-sm text-[#3C544B] font-medium mb-2 leading-relaxed">${trimmed}</p>`);
  });

  return htmlOutput.join("\n").replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-[#10261F]">$1</strong>');
};

// Pedagogical Badge Resolution Helper
const getPedagogicalBadge = (phase, blockType) => {
  const p = (phase || "").toUpperCase();
  const t = (blockType || "").toUpperCase();
  if (p === "INDUCTION" || t === "INDUCTION") return { label: "Set Induksi", tone: "text-[#133E30]" };
  if (p === "CONCEPT" || t === "CONCEPT" || t === "TEXT_MARKDOWN" || t === "NOTE") return { label: "Kenali Konsep", tone: "text-amber-800" };
  if (p === "WORKED_EXAMPLE" || t === "WORKED_EXAMPLE") return { label: "Contoh Terbimbing", tone: "text-[#133E30]" };
  if (p === "PBD_ASSESSMENT" || t === "PBD_ASSESSMENT" || t === "QUIZ" || t === "ASSESSMENT") return { label: "Pentaksiran PBD", tone: "text-amber-800" };
  if (p === "REFLECTION" || t === "REFLECTION") return { label: "Refleksi", tone: "text-[#133E30]" };
  return { label: "Modul Pembelajaran", tone: "text-[#586D65]" };
};

// ==========================================
// YOUTUBE VIDEO EMBED SUB-COMPONENT
// ==========================================
function YouTubeLesson({ videoUrl, onCompleted, isCompleted, scriptText, searchQuery, studentName }) {
  const [showScript, setShowScript] = useState(false);

  const videoId = useMemo(() => {
    if (!videoUrl) return null;
    const str = String(videoUrl).trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(str)) return str;
    const match = str.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=|shorts\/)|youtu\.be\/)([^"&?\/\s]{11})/i);
    return (match && match[1] && match[1].length === 11) ? match[1] : null;
  }, [videoUrl]);

  if (!videoId) {
    return (
      <div className="p-5 bg-white border border-[#DEE3D8] rounded-2xl space-y-4 text-left shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
        {scriptText ? (
          <div className="p-4 bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl space-y-2">
            <span className="text-xs font-semibold text-[#133E30] block">
              Skrip & Taklimat Video
            </span>
            <div
              className="text-xs sm:text-sm text-[#3C544B] leading-relaxed font-medium space-y-2"
              dangerouslySetInnerHTML={{ __html: parseMarkdownToHTML(personalize(scriptText, studentName)) }}
            />
          </div>
        ) : (
          <p className="text-[#586D65] font-semibold text-xs text-center">
            Video taklimat belum disediakan.
          </p>
        )}

        {searchQuery && (
          <a
            href={`https://www.youtube.com/results?search_query=${encodeURIComponent(searchQuery)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-white hover:bg-[#EFF4F0] border border-[#DEE3D8] text-[#133E30] font-semibold text-xs rounded-xl transition-colors whitespace-nowrap"
          >
            <ExternalLink className="w-4 h-4" /> Cari Video di YouTube ({searchQuery})
          </a>
        )}

        <Button
          className="w-full bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-xs rounded-xl h-11 transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
          onClick={onCompleted}
        >
          {isCompleted ? "Selesai Taklimat Video ✓" : "Teruskan Misi"}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4 w-full text-left">
      <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-[#DEE3D8] bg-[#10261F] shadow-sm">
        <iframe
          src={`https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1&playsinline=1`}
          className="w-full h-full border-0 absolute inset-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          title="Video Taklimat"
        />
      </div>

      {scriptText && (
        <div className="bg-white border border-[#DEE3D8] rounded-2xl overflow-hidden">
          <button
            type="button"
            onClick={() => setShowScript((prev) => !prev)}
            className="w-full p-3.5 bg-[#F7F8F4] hover:bg-[#EFF4F0] text-[#133E30] font-semibold text-xs flex items-center justify-between transition-colors"
          >
            <span className="flex items-center gap-2">
              {showScript ? "Sembunyikan Skrip Video" : "Lihat Skrip & Nota Video"}
            </span>
            <span className="text-[#586D65] text-xs">{showScript ? "▲" : "▼"}</span>
          </button>
          {showScript && (
            <div className="p-4 bg-white border-t border-[#DEE3D8] space-y-2">
              <div
                className="text-xs sm:text-sm text-[#3C544B] leading-relaxed font-medium space-y-2"
                dangerouslySetInnerHTML={{ __html: parseMarkdownToHTML(personalize(scriptText, studentName)) }}
              />
            </div>
          )}
        </div>
      )}

      <Button
        className="w-full bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-xs rounded-xl h-11 transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
        onClick={onCompleted}
      >
        {isCompleted ? "Selesai Video ✓" : "Teruskan Misi"}
      </Button>
    </div>
  );
}

// ==========================================
// INTERACTIVE GAME / ACTIVITY SUB-COMPONENT
// ==========================================
function InteractiveGameBlock({ blockType, blockTitle, payload, studentName, onCompleted, isCompleted }) {
  let activityData = payload.activity_data || payload.activity_data_json || {};
  if (typeof activityData === "string") {
    try { activityData = JSON.parse(activityData); } catch { activityData = {}; }
  }

  const items = Array.isArray(activityData.items)
    ? activityData.items
    : (Array.isArray(activityData.pairs)
      ? activityData.pairs.map((p) => ({ left: p.left || p.pair_a || p.item, right: p.right || p.pair_b || p.match }))
      : (Array.isArray(payload.items)
        ? payload.items
        : (Array.isArray(payload.options) ? payload.options : [])));

  const activityType = (payload.activity_type || activityData.type || activityData.activity_type || blockType || "matching").toLowerCase();

  return (
    <InteractiveActivity
      activity={{
        type: activityType,
        title: blockTitle || "Aktiviti Pembelajaran Interaktif",
        instructions: payload.instructions || activityData.instructions || payload.prompt,
        items: items,
      }}
      studentName={studentName}
      onComplete={onCompleted}
      isCompleted={isCompleted}
    />
  );
}

// ==========================================
// INLINE QUIZ COMPONENT FOR QUIZ BLOCKS
// ==========================================
function InlineQuizBlock({ questions = [], onCompleted, isCompleted, studentName }) {
  const [userAnswers, setUserAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const normalizedQuestions = useMemo(() => {
    return questions.map((q, idx) => {
      let optionsList = [];
      if (Array.isArray(q.options)) {
        optionsList = q.options;
      } else if (q.options && typeof q.options === "object") {
        optionsList = Object.values(q.options);
      } else if (q.choices && Array.isArray(q.choices)) {
        optionsList = q.choices;
      }

      const correctIdx = q.correct_index ?? q.correctIndex ?? q.answer_index ?? q.correct_answer ?? 0;
      
      let resolvedCorrectIndex = 0;
      if (typeof correctIdx === "number") {
        resolvedCorrectIndex = correctIdx;
      } else if (!isNaN(Number(correctIdx))) {
        resolvedCorrectIndex = Number(correctIdx);
      } else if (typeof correctIdx === "string") {
        const foundIdx = optionsList.findIndex(o => String(o).trim().toLowerCase() === String(correctIdx).trim().toLowerCase());
        if (foundIdx !== -1) {
          resolvedCorrectIndex = foundIdx;
        }
      }

      return {
        id: idx,
        question: personalize(q.question || q.stem || `Soalan ${idx + 1}`, studentName),
        options: optionsList.map((opt) => personalize(String(opt), studentName)),
        correctIndex: resolvedCorrectIndex,
        explanation: personalize(q.explanation || q.reason || "", studentName),
        visual_a: q.visual_a,
        visual_b: q.visual_b
      };
    });
  }, [questions, studentName]);

  const handleSelectOption = (questionIdx, optionIdx) => {
    if (submitted) return;
    setUserAnswers((prev) => ({ ...prev, [questionIdx]: optionIdx }));
  };

  const calculateScore = () => {
    let correctCount = 0;
    normalizedQuestions.forEach((q, idx) => {
      if (userAnswers[idx] === q.correctIndex) {
        correctCount++;
      }
    });
    return Math.round((correctCount / (normalizedQuestions.length || 1)) * 100);
  };

  if (normalizedQuestions.length === 0) {
    return (
      <div className="p-6 bg-white rounded-2xl border border-[#DEE3D8] text-center space-y-4 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
        <HelpCircle className="w-10 h-10 text-[#133E30] mx-auto" />
        <p className="text-xs font-semibold text-[#3C544B]">
          Ujian bersedia! Klik butang di bawah untuk melengkapkan cabaran kuiz ini.
        </p>
        <Button
          onClick={onCompleted}
          className="w-full h-11 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-sm rounded-xl flex items-center justify-center gap-1.5 whitespace-nowrap"
        >
          {isCompleted ? "Kuiz Selesai ✓" : "Teruskan Misi"}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5 text-left">
      {normalizedQuestions.map((q, qIdx) => {
        const selectedOpt = userAnswers[qIdx];

        return (
          <div key={qIdx} className="p-4 sm:p-5 bg-white border border-[#DEE3D8] rounded-2xl space-y-3 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
            <p className="text-xs sm:text-sm font-bold text-[#10261F]">
              {qIdx + 1}. {q.question}
            </p>

            {(q.visual_a || q.visual_b) && (
              <div className="flex gap-6 my-3 text-3xl sm:text-4xl justify-center bg-[#F7F8F4] p-3 rounded-xl border border-[#DEE3D8]">
                {q.visual_a && <div className="text-center"><span className="text-[11px] font-semibold text-[#586D65] block mb-1">Pilihan A</span>{q.visual_a}</div>}
                {q.visual_b && <div className="text-center"><span className="text-[11px] font-semibold text-[#586D65] block mb-1">Pilihan B</span>{q.visual_b}</div>}
              </div>
            )}

            <div className="grid grid-cols-1 gap-2">
              {q.options.map((option, optIdx) => {
                const isSelected = selectedOpt === optIdx;
                const isCorrect = optIdx === q.correctIndex;

                let btnStyle = "bg-[#F7F8F4] hover:bg-[#EFF4F0] text-[#10261F] border-[#DEE3D8]";
                if (submitted) {
                  if (isCorrect) {
                    btnStyle = "bg-[#EDF4F0] border-[#133E30] text-[#133E30] font-bold";
                  } else if (isSelected && !isCorrect) {
                    btnStyle = "bg-rose-50 border-rose-300 text-rose-800 font-bold";
                  }
                } else if (isSelected) {
                  btnStyle = "bg-[#133E30] text-white font-semibold border-[#133E30]";
                }

                return (
                  <button
                    key={optIdx}
                    onClick={() => handleSelectOption(qIdx, optIdx)}
                    className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm transition-colors flex items-center justify-between ${btnStyle}`}
                  >
                    <span>{option}</span>
                    {submitted && isCorrect && <CheckCircle2 className="w-4 h-4 text-[#133E30] shrink-0" />}
                    {submitted && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-rose-700 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {submitted && q.explanation && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 font-medium space-y-1">
                <span className="font-bold text-amber-800">Penerangan:</span>
                <p>{q.explanation}</p>
              </div>
            )}
          </div>
        );
      })}

      {submitted ? (
        <div className="p-4 bg-[#EDF4F0] border border-[#D4E2DA] rounded-2xl text-center space-y-3">
          <p className="text-sm font-bold text-[#133E30] tabular-metric">
            Tahniah {studentName}! Skor Anda: {calculateScore()}%
          </p>
          <Button
            onClick={onCompleted}
            className="w-full h-11 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-sm rounded-xl transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            {isCompleted ? "Kuiz Selesai ✓" : "Teruskan Misi"}
          </Button>
        </div>
      ) : (
        <Button
          onClick={() => setSubmitted(true)}
          disabled={Object.keys(userAnswers).length < normalizedQuestions.length}
          className="w-full h-11 bg-[#133E30] hover:bg-[#1A5240] disabled:opacity-50 text-white font-semibold text-sm rounded-xl transition-colors whitespace-nowrap"
        >
          Hantar Jawapan Kuiz
        </Button>
      )}
    </div>
  );
}

// ==========================================
// NEW: AUDIO HOOK (Fasa 1)
// ==========================================
function AudioHookBlock({ payload, studentName, onCompleted, isCompleted }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const text = payload.audio_script || payload.markdown || "Audio sedia dimainkan...";

  const handlePlay = () => {
    setIsPlaying(true);
    setTimeout(() => setIsPlaying(false), 3000);
  };

  return (
    <div className="p-5 bg-white border border-[#DEE3D8] rounded-2xl space-y-4 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-[#EDF4F0] border border-[#D4E2DA] flex items-center justify-center shrink-0">
          <Volume2 className="w-6 h-6 text-[#133E30]" />
        </div>
        <div className="flex-1 space-y-2">
          <h4 className="text-xs font-bold text-[#133E30]">Mesej Suara Misteri</h4>
          <div className="p-4 bg-[#F7F8F4] rounded-xl border border-[#DEE3D8]">
            <p className="text-sm font-medium text-[#10261F] leading-relaxed italic">
              "{personalize(text, studentName)}"
            </p>
          </div>
        </div>
      </div>
      <div className="flex gap-2 pt-2">
        <Button onClick={handlePlay} className="flex-1 bg-white hover:bg-[#EFF4F0] border border-[#DEE3D8] text-[#133E30] font-semibold h-11 rounded-xl whitespace-nowrap">
          {isPlaying ? <span className="flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Sedang Memainkan...</span> : "Mainkan Audio"}
        </Button>
        <Button onClick={onCompleted} className="flex-1 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold h-11 rounded-xl whitespace-nowrap">
          {isCompleted ? "Selesai ✓" : "Teruskan"}
        </Button>
      </div>
    </div>
  );
}

// ==========================================
// NEW: CONCEPT CARD (Fasa 2)
// ==========================================
function ConceptCardBlock({ payload, studentName, onCompleted, isCompleted }) {
  return (
    <div className="p-6 bg-white border border-[#DEE3D8] rounded-2xl space-y-4 shadow-[0_1px_2px_rgba(16,38,31,0.04)] text-left">
      <div className="flex items-center gap-2.5 border-b border-[#DEE3D8] pb-3">
        <Sparkles className="w-5 h-5 text-amber-600" />
        <h4 className="text-sm font-bold font-heading text-[#10261F]">Kad Fakta Pintar</h4>
      </div>
      <div
        className="text-sm text-[#3C544B] leading-relaxed font-medium space-y-3 max-w-none"
        dangerouslySetInnerHTML={{ __html: parseMarkdownToHTML(personalize(payload.markdown || payload.text || "", studentName)) }}
      />
      <Button onClick={onCompleted} className="w-full mt-4 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold h-11 rounded-xl transition-colors whitespace-nowrap">
        {isCompleted ? "Faham ✓" : "Saya Faham Konsep Ini"}
      </Button>
    </div>
  );
}

// ==========================================
// NEW: MATCHING GAME (Fasa 3)
// ==========================================
function MatchingGameBlock({ payload, studentName, onCompleted, isCompleted }) {
  const pairs = payload.pairs || [];
  const [selectedLeft, setSelectedLeft] = useState(null);
  const [matchedIds, setMatchedIds] = useState([]);

  const handleLeftClick = (idx) => {
    if (!matchedIds.includes(idx)) setSelectedLeft(idx);
  };

  const handleRightClick = (idx) => {
    if (selectedLeft === idx) {
      const newMatched = [...matchedIds, idx];
      setMatchedIds(newMatched);
      setSelectedLeft(null);
      if (newMatched.length === pairs.length) {
        setTimeout(onCompleted, 1000);
      }
    } else {
      setSelectedLeft(null);
    }
  };

  if (pairs.length === 0) return <p className="text-[#586D65] text-xs">Tiada data padanan.</p>;

  return (
    <div className="p-5 bg-white border border-[#DEE3D8] rounded-2xl space-y-4 text-center shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <p className="text-xs font-medium text-[#586D65] mb-4">Padankan item di sebelah kiri dengan rakan pasangannya di sebelah kanan.</p>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          {pairs.map((p, idx) => (
            <button
              key={`L-${idx}`}
              onClick={() => handleLeftClick(idx)}
              disabled={matchedIds.includes(idx)}
              className={`w-full p-3 text-xs sm:text-sm font-semibold rounded-xl border transition-colors ${
                matchedIds.includes(idx)
                  ? "bg-[#EDF4F0] border-[#D4E2DA] text-[#133E30] opacity-70"
                  : selectedLeft === idx
                    ? "bg-[#133E30] border-[#133E30] text-white"
                    : "bg-[#F7F8F4] border-[#DEE3D8] text-[#10261F] hover:bg-[#EFF4F0]"
              }`}
            >
              {personalize(p.left || p.question, studentName)}
            </button>
          ))}
        </div>
        <div className="space-y-2">
          {pairs.map((p, idx) => (
            <button
              key={`R-${idx}`}
              onClick={() => handleRightClick(idx)}
              disabled={matchedIds.includes(idx)}
              className={`w-full p-3 text-xs sm:text-sm font-semibold rounded-xl border transition-colors ${
                matchedIds.includes(idx)
                  ? "bg-[#EDF4F0] border-[#D4E2DA] text-[#133E30] opacity-70"
                  : "bg-[#F7F8F4] border-[#DEE3D8] text-[#10261F] hover:bg-[#EFF4F0]"
              }`}
            >
              {personalize(p.right || p.answer, studentName)}
            </button>
          ))}
        </div>
      </div>

      {matchedIds.length === pairs.length && (
        <div className="mt-4 p-3 bg-[#EDF4F0] text-[#133E30] font-bold rounded-xl border border-[#D4E2DA] text-xs">
          Tahniah {studentName}! Semua padanan tepat.
        </div>
      )}

      <Button onClick={onCompleted} className="w-full mt-4 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold h-11 rounded-xl whitespace-nowrap">
        {isCompleted ? "Selesai ✓" : "Teruskan"}
      </Button>
    </div>
  );
}

// ==========================================
// INFOGRAPHIC & PICTORIAL CPA CARD BLOCK
// ==========================================
function InfographicCardBlock({ payload, studentName, onCompleted, isCompleted, blockTitle }) {
  const infoData = payload.infographic || payload;
  const title = infoData.title || blockTitle || "Infografik Pembelajaran Visual";
  const imgUrl = payload.image_url || payload.svg_url || infoData.image_url;
  const labels = infoData.visual_labels || [
    { icon: "💡", label: "Konsep Utama", text: payload.concept_summary || "Pemahaman asas secara visual" },
    { icon: "⚡", label: "Aplikasi Harian", text: "Penggunaan dalam kehidupan harian" }
  ];
  const takeaway = infoData.key_takeaway || payload.concept_summary || "Ingat langkah asas bagi tajuk ini!";

  return (
    <div className="p-5 bg-white border border-[#DEE3D8] rounded-2xl space-y-4 text-left shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-3">
        <span className="text-xs font-semibold text-[#133E30] flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-600" /> Infografik Visual & Carta Bergambar
        </span>
        <span className="text-xs font-medium text-[#586D65]">
          CPA Bergambar
        </span>
      </div>

      <h4 className="text-base font-bold font-heading text-[#10261F]">{personalize(title, studentName)}</h4>

      {imgUrl ? (
        <div className="p-2 bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl text-center overflow-hidden">
          <img src={imgUrl} alt={title} className="max-h-[300px] w-full object-cover rounded-lg" referrerPolicy="no-referrer" />
        </div>
      ) : (
        <div className="p-4 bg-[#EDF4F0] border border-[#D4E2DA] rounded-xl text-center space-y-1">
          <p className="text-xs font-semibold text-[#133E30]">Diagram Bergambar & Perwakilan Visual</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
        {labels.map((lb, idx) => (
          <div key={idx} className="p-3 bg-[#F7F8F4] rounded-xl border border-[#DEE3D8] space-y-1">
            <span className="text-xs font-bold text-[#133E30] flex items-center gap-1">
              <span>{lb.icon || "•"}</span> {personalize(lb.label || `Langkah ${idx + 1}`, studentName)}
            </span>
            <p className="text-xs text-[#3C544B] leading-relaxed font-medium">
              {personalize(lb.text || lb.description || "", studentName)}
            </p>
          </div>
        ))}
      </div>

      <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center text-base shrink-0 border border-amber-200">
          🐢
        </div>
        <div className="space-y-0.5">
          <span className="text-xs font-bold text-amber-900 block">Pesanan Suku Penyu</span>
          <p className="text-xs font-medium text-amber-800 leading-relaxed">
            "{personalize(takeaway, studentName)}"
          </p>
        </div>
      </div>

      <Button
        onClick={onCompleted}
        className="w-full mt-2 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold h-11 rounded-xl transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
      >
        {isCompleted ? "Infografik Selesai ✓" : "Teruskan ke Aktiviti"}
      </Button>
    </div>
  );
}

// ==========================================
// NEW: GUIDED PRACTICE (Fasa 4)
// ==========================================
function GuidedPracticeBlock({ payload, studentName, onCompleted, isCompleted }) {
  const [showHint, setShowHint] = useState(false);
  const hints = payload.hints || (payload.hint ? [payload.hint] : []);

  return (
    <div className="p-5 bg-white border border-[#DEE3D8] rounded-2xl space-y-4 text-left shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <div className="flex items-center gap-2 mb-2">
        <Target className="w-5 h-5 text-[#133E30]" />
        <h4 className="text-sm font-bold font-heading text-[#10261F]">Latihan Terbimbing</h4>
      </div>

      {payload.markdown && (
        <div
          className="text-sm text-[#3C544B] font-medium space-y-2"
          dangerouslySetInnerHTML={{ __html: parseMarkdownToHTML(personalize(payload.markdown, studentName)) }}
        />
      )}

      {hints.length > 0 && (
        <div className="mt-4">
          <Button onClick={() => setShowHint(!showHint)} variant="outline" className="text-xs font-semibold h-9 border-[#DEE3D8] text-[#133E30] hover:bg-[#EFF4F0] rounded-xl">
            {showHint ? "Sembunyikan Pembayang" : "Tunjuk Pembayang (Hint)"}
          </Button>

          {showHint && (
            <div className="mt-2 p-3 bg-[#EDF4F0] border border-[#D4E2DA] rounded-xl space-y-2">
              {hints.map((hint, idx) => (
                <p key={idx} className="text-xs font-medium text-[#10261F] flex items-start gap-2">
                  <span className="font-bold text-[#133E30] tabular-metric">{idx + 1}.</span> {personalize(hint, studentName)}
                </p>
              ))}
            </div>
          )}
        </div>
      )}

      <Button onClick={onCompleted} className="w-full mt-4 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold h-11 rounded-xl whitespace-nowrap">
        {isCompleted ? "Latihan Selesai ✓" : "Saya Dah Selesai Cuba"}
      </Button>
    </div>
  );
}

// ==========================================
// 1. INTRO BLOCK (Suku Penyu Dialogue + TTS)
// ==========================================
function IntroBlock({ payload, studentName, onCompleted, isCompleted }) {
  const storyText = personalize(payload.story_text || payload.story_hook || "", studentName);
  const dialogue = (payload.suku_dialogue || payload.mascot_dialogue || payload.audio_tts_text || payload.dialogue_template || "Hai Kawan! Saya Suku Penyu. Jom kita kembara bersama-sama!").replace(/\{student_name\}/g, studentName);

  const handleSpeak = () => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(dialogue);
    utt.lang = "ms-MY";
    utt.rate = 0.9;
    window.speechSynthesis.speak(utt);
  };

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
    <div className="p-5 bg-white border border-[#DEE3D8] rounded-2xl space-y-4 text-left shadow-[0_1px_2px_rgba(16,38,31,0.04)] font-body">
      <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-3">
        <span className="text-xs font-semibold text-[#133E30] flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-amber-600" /> Misi Kembara Suku
        </span>
        <button
          onClick={handleSpeak}
          className="px-3 py-1.5 bg-[#EDF4F0] hover:bg-[#D4E2DA] border border-[#D4E2DA] text-[#133E30] rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
        >
          <Volume2 className="w-3.5 h-3.5" /> Dengar Suku
        </button>
      </div>

      <div className="overflow-hidden bg-[#F7F8F4] rounded-2xl border border-[#DEE3D8] space-y-3">
        <div className="relative w-full h-44 sm:h-52 bg-[#133E30] flex items-center justify-center overflow-hidden">
          <StoryHookMedia content={payload} storyVisual={storyBannerUrl} fallbackSceneImg={fallbackStorySceneImg} />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent pointer-events-none" />
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
            <span className="px-2.5 py-1 bg-amber-400 text-[#10261F] text-[11px] font-bold rounded-lg">
              Kisah Misi Suku Penyu
            </span>
          </div>
        </div>

        {storyText && (
          <p className="text-xs sm:text-sm text-[#10261F] font-medium leading-relaxed px-4 pb-3 pt-1">
            {storyText}
          </p>
        )}
      </div>

      <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-200 flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-amber-100 border border-amber-200 flex items-center justify-center shrink-0 text-sm">
          💡
        </div>
        <div className="space-y-0.5 text-left">
          <span className="text-xs font-bold text-amber-900 block">
            Cara Membantu Suku Penyu
          </span>
          <p className="text-xs sm:text-sm text-amber-800 font-medium leading-relaxed">
            {personalize(
              payload.help_continuation ||
                payload.help_guide ||
                "Mari kita bantu Suku Penyu menyelesaikan cabaran ini dengan menguasai kemahiran subtopik ini bersama-sama!",
              studentName
            )}
          </p>
        </div>
      </div>

      <div className="p-4 bg-[#EDF4F0] rounded-2xl border border-[#D4E2DA] flex items-start gap-3">
        <div className="w-12 h-12 rounded-xl bg-white border border-[#D4E2DA] flex items-center justify-center shrink-0 overflow-hidden">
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
        <div className="space-y-1 flex-1">
          <h4 className="text-xs font-bold text-[#133E30]">Suku Penyu</h4>
          <p className="text-sm font-medium text-[#10261F] leading-relaxed">
            "{personalize(dialogue, studentName)}"
          </p>
        </div>
      </div>

      <Button
        onClick={onCompleted}
        className="w-full h-11 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-sm rounded-xl transition-colors whitespace-nowrap"
      >
        {isCompleted ? "Misi Bermula ✓" : "Jom Mula Kembara!"}
      </Button>
    </div>
  );
}

// ==========================================
// 2. VISUAL GUIDE BLOCK (Concept + Petua Suku)
// ==========================================
function VisualGuideBlock({ payload, studentName, onCompleted, isCompleted }) {
  const conceptTitle = payload.concept_title || payload.title || "Mari Pelajari!";
  const description = payload.description || payload.content || "";
  const tip = payload.quick_tip || payload.tip || "Ingat nombor yang lebih besar adalah LEBIH BANYAK!";

  return (
    <div className="p-5 bg-white border border-[#DEE3D8] rounded-2xl space-y-4 text-left shadow-[0_1px_2px_rgba(16,38,31,0.04)] font-body">
      <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-3">
        <span className="text-xs font-semibold text-[#133E30] flex items-center gap-1.5">
          <BookOpen className="w-4 h-4 text-[#133E30]" /> Panduan Visual
        </span>
        <span className="text-xs font-medium text-[#586D65]">
          Konsep Bergambar
        </span>
      </div>

      <h4 className="text-base font-bold font-heading text-[#10261F]">{personalize(conceptTitle, studentName)}</h4>

      {description && (
        <p className="text-xs sm:text-sm text-[#3C544B] font-medium leading-relaxed p-3.5 bg-[#F7F8F4] rounded-xl border border-[#DEE3D8]">
          {personalize(description, studentName)}
        </p>
      )}

      <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center text-base shrink-0 border border-amber-200">
          🐢
        </div>
        <div className="space-y-0.5">
          <span className="text-xs font-bold text-amber-900 block">Petua Suku</span>
          <p className="text-xs font-medium text-amber-800 leading-relaxed">
            "{personalize(tip, studentName)}"
          </p>
        </div>
      </div>

      <Button
        onClick={onCompleted}
        className="w-full h-11 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-sm rounded-xl transition-colors whitespace-nowrap"
      >
        {isCompleted ? "Faham ✓" : "Saya Dah Faham!"}
      </Button>
    </div>
  );
}

// ==========================================
// 3. CONCEPT SUMMARY BLOCK (Numbered Bullet Points)
// ==========================================
function ConceptSummaryBlock({ payload, studentName, onCompleted, isCompleted }) {
  const points = payload.summary_points || payload.points || [
    "Banyak = Bilangan objek yang lebih besar",
    "Sedikit = Bilangan objek yang lebih kecil",
    "Sama Banyak = Bilangan objek yang sama nilai"
  ];

  return (
    <div className="p-5 bg-white border border-[#DEE3D8] rounded-2xl space-y-4 text-left shadow-[0_1px_2px_rgba(16,38,31,0.04)] font-body">
      <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-3">
        <span className="text-xs font-semibold text-[#133E30] flex items-center gap-1.5">
          <Brain className="w-4 h-4 text-[#133E30]" /> Nota Peringatan PBD
        </span>
        <span className="text-xs font-medium text-[#586D65]">
          Ringkasan
        </span>
      </div>

      <div className="space-y-2">
        {points.map((pt, idx) => (
          <div key={idx} className="p-3 bg-[#F7F8F4] rounded-xl border border-[#DEE3D8] flex items-start gap-3">
            <span className="w-6 h-6 rounded-lg bg-[#EDF4F0] text-[#133E30] font-bold text-xs flex items-center justify-center shrink-0 border border-[#D4E2DA] tabular-metric">
              {idx + 1}
            </span>
            <p className="text-xs sm:text-sm font-medium text-[#10261F] leading-relaxed pt-0.5">
              {personalize(pt, studentName)}
            </p>
          </div>
        ))}
      </div>

      <Button
        onClick={onCompleted}
        className="w-full h-11 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-sm rounded-xl transition-colors whitespace-nowrap"
      >
        {isCompleted ? "Nota Selesai ✓" : "Teruskan ke Aktiviti"}
      </Button>
    </div>
  );
}

// ==========================================
// 4. CHECKPOINT QUIZ BLOCK
// ==========================================
function CheckpointQuizBlock({ payload, studentName, onCompleted, isCompleted, onMistake }) {
  const questionText = payload.question || "Apakah jawapan yang betul?";
  const rawOptions = payload.options || [
    { text: "Pilihan A", is_correct: true, explanation: "Tepat sekali!" },
    { text: "Pilihan B", is_correct: false, explanation: "Kurang tepat." }
  ];

  const options = rawOptions.map(opt => typeof opt === "string" ? { text: opt, is_correct: false } : opt);
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSelect = (idx) => {
    if (submitted) return;
    setSelectedIdx(idx);
  };

  const handleSubmit = () => {
    if (selectedIdx === null) return;
    setSubmitted(true);
    const chosen = options[selectedIdx];
    if (chosen?.is_correct || selectedIdx === (payload.correct_index ?? 0)) {
      setTimeout(onCompleted, 1200);
    } else {
      if (onMistake) onMistake();
    }
  };

  return (
    <div className="p-5 bg-white border border-[#DEE3D8] rounded-2xl space-y-4 text-left shadow-[0_1px_2px_rgba(16,38,31,0.04)] font-body">
      <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-3">
        <span className="text-xs font-semibold text-[#133E30] flex items-center gap-1.5">
          <Award className="w-4 h-4 text-amber-600" /> Ujian Misi Diagnostik
        </span>
        <span className="text-xs font-medium text-[#586D65]">
          Ujian PBD
        </span>
      </div>

      <h4 className="text-sm font-bold text-[#10261F] leading-relaxed">
        {personalize(questionText, studentName)}
      </h4>

      <div className="space-y-2">
        {options.map((opt, idx) => {
          const isSelected = selectedIdx === idx;
          const isCorrect = opt.is_correct || idx === (payload.correct_index ?? 0);

          let style = "bg-[#F7F8F4] border-[#DEE3D8] text-[#10261F] hover:bg-[#EFF4F0]";
          if (submitted) {
            if (isCorrect) style = "bg-[#EDF4F0] border-[#133E30] text-[#133E30] font-bold";
            else if (isSelected) style = "bg-rose-50 border-rose-300 text-rose-800";
          } else if (isSelected) {
            style = "bg-[#133E30] border-[#133E30] text-white font-semibold";
          }

          return (
            <button
              key={idx}
              onClick={() => handleSelect(idx)}
              className={`w-full p-3.5 rounded-xl border text-xs sm:text-sm font-medium text-left transition-colors flex items-center justify-between ${style}`}
            >
              <span>{personalize(opt.text || opt.label || String(opt), studentName)}</span>
              {submitted && isCorrect && <CheckCircle2 className="w-4 h-4 text-[#133E30] shrink-0" />}
            </button>
          );
        })}
      </div>

      {!submitted ? (
        <Button
          onClick={handleSubmit}
          disabled={selectedIdx === null}
          className="w-full h-11 bg-[#133E30] hover:bg-[#1A5240] disabled:opacity-50 text-white font-semibold text-sm rounded-xl transition-colors whitespace-nowrap"
        >
          Hantar Jawapan
        </Button>
      ) : (
        <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs space-y-1">
          <span className="font-bold text-amber-900 block">Penerangan Suku</span>
          <p className="text-amber-800 font-medium">
            {options[selectedIdx]?.explanation || payload.explanation || "Jawapan yang dipilih telah disemak oleh Suku!"}
          </p>
        </div>
      )}
    </div>
  );
}

// ==========================================
// 5. COMPLETE SUMMARY REWARD BLOCK
// ==========================================
function CompleteSummaryBlock({ payload, studentName, onCompleted, isCompleted }) {
  const summaryMsg = payload.mastery_summary || payload.summary || "Tahniah! Anda telah berjaya menguasai modul pembelajaran ini!";

  return (
    <div className="p-6 bg-[#133E30] border border-[#1E5845] rounded-2xl text-center space-y-4 shadow-sm font-body text-white">
      <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/20 mx-auto flex items-center justify-center text-2xl">
        🏆
      </div>
      <div className="space-y-1">
        <span className="text-xs font-semibold text-amber-300 block">
          Tahniah {studentName}, misi selesai
        </span>
        <h3 className="text-lg font-bold font-heading text-white">
          Wira Pembelajaran KSSR
        </h3>
        <p className="text-xs text-[#D6E5DD] max-w-md mx-auto leading-relaxed pt-1">
          {personalize(summaryMsg, studentName)}
        </p>
      </div>

      <div className="flex justify-center gap-4 bg-white/10 p-3 rounded-xl border border-white/15 text-xs font-semibold tabular-metric">
        <span className="text-amber-300 flex items-center gap-1">
          <Sparkles className="w-4 h-4 fill-amber-300" /> +100 XP
        </span>
        <span className="text-amber-200">+25 Syiling</span>
      </div>

      <Button
        onClick={onCompleted}
        className="w-full h-11 bg-amber-500 hover:bg-amber-400 text-[#10261F] font-bold text-sm rounded-xl transition-colors whitespace-nowrap"
      >
        {isCompleted ? "Misi Selesai ✓" : "Selesai Misi!"}
      </Button>
    </div>
  );
}

// ==========================================
// MAIN BLOCK RENDERER COMPONENT
// ==========================================
export default function BlockRenderer({
  block,
  studentName = "Pengembara",
  isSpeaking = false,
  isCompleted = false,
  onSpeak = () => {},
  onComplete = () => {},
  onMistake = () => {}
}) {
  if (!block) return null;

  const blockType = (block.block_type || block.step_type || block.type || "").toUpperCase();
  const pedagogicalPhase = (block.pedagogical_phase || "").toUpperCase();
  const badgeInfo = getPedagogicalBadge(pedagogicalPhase, blockType);

  const payload = typeof block.payload === "string"
    ? (() => { try { return JSON.parse(block.payload); } catch { return { markdown: block.payload }; } })()
    : (block.payload || block || {});

  if (!payload || Object.keys(payload).length === 0) {
    return (
      <div className="p-6 bg-rose-50 border border-rose-200 rounded-2xl text-center space-y-3">
        <XCircle className="w-10 h-10 text-rose-700 mx-auto" />
        <h3 className="text-rose-900 font-bold">Ralat Kandungan Blok</h3>
        <p className="text-rose-700 text-xs">Tiada soalan atau kandungan ditemui dalam blok ini.</p>
        <Button onClick={onComplete} className="mt-4 bg-white hover:bg-[#EFF4F0] border border-[#DEE3D8] text-[#133E30] font-semibold">Abai & Teruskan</Button>
      </div>
    );
  }

  // Extract block title safely
  const rawTitle = replaceStudentVariables(block.title || "", studentName);
  const blockTitle = (!rawTitle || rawTitle === "Skrip Video (AI)" || rawTitle === "Skrip Video") ? "Taklimat Video" : rawTitle;

  switch (blockType) {
    case "VIDEO_LESSON": {
      let videoUrl = payload.video_url || "";
      let videoId = null;
      if (videoUrl) {
        const str = String(videoUrl).trim();
        if (/^[a-zA-Z0-9_-]{11}$/.test(str)) {
          videoId = str;
        } else {
          const match = str.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=|shorts\/)|youtu\.be\/)([^"&?\/\s]{11})/i);
          if (match && match[1] && match[1].length === 11) videoId = match[1];
        }
      }

      return (
        <div className="space-y-4 text-left">
          <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-3 gap-3">
            <h3 className="text-base font-bold font-heading text-[#10261F] flex items-center gap-2">
              <Tv className="w-5 h-5 text-[#133E30]" /> {blockTitle || payload.video_title || "Video Pembelajaran"}
            </h3>
            <span className={`text-xs font-semibold whitespace-nowrap shrink-0 ${badgeInfo.tone}`}>
              {badgeInfo.label}
            </span>
          </div>

          {!videoId ? (
            <div className="p-5 bg-amber-50 border border-amber-200 rounded-2xl text-center space-y-2">
              <Tv className="w-8 h-8 text-amber-700 mx-auto" />
              <p className="text-xs font-semibold text-amber-900">
                Pautan video belum dimasukkan. Sila masukkan pautan YouTube di Langkah 4.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="aspect-video rounded-2xl overflow-hidden border border-[#DEE3D8] shadow-sm bg-[#10261F]">
                <iframe
                  src={`https://www.youtube.com/embed/${videoId}`}
                  title={payload.video_title || "Video Lesson"}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>

              {payload.description && (
                <div className="p-4 bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl space-y-2">
                  <p className="text-sm font-medium text-[#3C544B]">{payload.description}</p>
                </div>
              )}

              {payload.key_points && Array.isArray(payload.key_points) && payload.key_points.length > 0 && (
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-3">
                  <span className="text-xs font-bold text-amber-900 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-700" /> Perkara Penting
                  </span>
                  <ul className="list-disc pl-5 space-y-1">
                    {payload.key_points.map((pt, idx) => (
                      <li key={idx} className="text-sm font-medium text-amber-900">
                        {pt}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <Button
                onClick={onComplete}
                className="w-full h-11 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
              >
                {isCompleted ? "Video Selesai ✓" : "Selesai Menonton"}
              </Button>
            </div>
          )}
        </div>
      );
    }
    // 1. INDUCTION / SUKU MYSTERY HOOK
    case "INDUCTION":
      return (
        <div className="space-y-4 text-left">
          <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-3 gap-3">
            <h3 className="text-base font-bold font-heading text-[#10261F] flex items-center gap-2">
              <span className="text-xl">🐢</span> {blockTitle || "Set Induksi Bersama Suku"}
            </h3>
            <span className={`text-xs font-semibold whitespace-nowrap shrink-0 ${badgeInfo.tone}`}>
              {badgeInfo.label}
            </span>
          </div>

          <div className="p-5 bg-white border border-[#DEE3D8] rounded-2xl space-y-3 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
            <div className="flex items-center gap-3 border-b border-[#DEE3D8] pb-3">
              <div className="w-11 h-11 rounded-xl bg-[#EDF4F0] border border-[#D4E2DA] flex items-center justify-center text-2xl shrink-0">
                🐢
              </div>
              <div>
                <span className="text-xs font-semibold text-[#133E30] block">Misteri & Cabaran Suku</span>
                <h4 className="text-sm font-bold text-[#10261F]">Suku Perlukan Bantuan Kamu!</h4>
              </div>
            </div>

            <div
              className="text-xs sm:text-sm text-[#3C544B] leading-relaxed font-medium space-y-2"
              dangerouslySetInnerHTML={{ __html: parseMarkdownToHTML(personalize(payload.markdown || payload.text || "", studentName)) }}
            />
          </div>

          <Button
            onClick={onComplete}
            className="w-full h-11 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
          >
            {isCompleted ? "Set Induksi Selesai ✓" : "Bantu Suku & Teruskan Misi"}
          </Button>
        </div>
      );

    // 2. WORKED EXAMPLE (Step-by-Step Solutions)
    case "WORKED_EXAMPLE":
      {
        const steps = Array.isArray(payload.step_by_step_solution) ? payload.step_by_step_solution : (Array.isArray(payload.steps) ? payload.steps : []);
        return (
          <div className="space-y-4 text-left">
            <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-3 gap-3">
              <h3 className="text-base font-bold font-heading text-[#10261F] flex items-center gap-2">
                <PenTool className="w-5 h-5 text-[#133E30]" /> {blockTitle || "Contoh Terbimbing"}
              </h3>
              <span className={`text-xs font-semibold whitespace-nowrap shrink-0 ${badgeInfo.tone}`}>
                {badgeInfo.label}
              </span>
            </div>

            <div className="p-5 bg-white border border-[#DEE3D8] rounded-2xl space-y-4 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
              {payload.problem && (
                <div className="p-3.5 bg-[#EDF4F0] border border-[#D4E2DA] rounded-xl text-xs sm:text-sm font-bold text-[#10261F]">
                  Soalan: {personalize(payload.problem, studentName)}
                </div>
              )}

              {steps.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-[#133E30] block">Penyelesaian Langkah demi Langkah</span>
                  {steps.map((step, idx) => (
                    <div key={idx} className="p-3 bg-[#F7F8F4] rounded-xl border border-[#DEE3D8] text-xs sm:text-sm font-medium text-[#10261F] flex items-start gap-2.5">
                      <span className="text-xs font-bold text-[#133E30] shrink-0 tabular-metric">
                        Langkah {idx + 1}:
                      </span>
                      <span>{personalize(step, studentName)}</span>
                    </div>
                  ))}
                </div>
              )}

              {payload.common_student_mistake && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-900 font-medium space-y-1">
                  <span className="text-rose-800 font-bold block">Kesilapan Lazim Murid</span>
                  <p>{personalize(payload.common_student_mistake, studentName)}</p>
                </div>
              )}

              {payload.correct_reasoning && (
                <div className="p-3 bg-[#EDF4F0] border border-[#D4E2DA] rounded-xl text-xs text-[#10261F] font-medium space-y-1">
                  <span className="text-[#133E30] font-bold block">Penalaran Betul</span>
                  <p>{personalize(payload.correct_reasoning, studentName)}</p>
                </div>
              )}
            </div>

            <Button
              onClick={onComplete}
              className="w-full h-11 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
            >
              {isCompleted ? "Contoh Selesai ✓" : "Teruskan Misi"}
            </Button>
          </div>
        );
      }

    // 3. CONCEPT EXPLANATION & MARKDOWN NOTES
    case "TEXT_MARKDOWN":
    case "NOTE":
    case "TEXT":
      return (
        <div className="space-y-4 text-left">
          <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-3 gap-3">
            <h3 className="text-base font-bold font-heading text-[#10261F] flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#133E30]" /> {blockTitle || "Nota Pengembaraan"}
            </h3>
            <div className="flex items-center gap-3 shrink-0">
              <span className={`text-xs font-semibold whitespace-nowrap ${badgeInfo.tone}`}>
                {badgeInfo.label}
              </span>
              {(payload.markdown || payload.text) && (
                <Button
                  onClick={() => onSpeak(payload.markdown || payload.text)}
                  className={`h-8 px-3 rounded-xl font-semibold text-xs whitespace-nowrap ${
                    isSpeaking ? "bg-rose-600 hover:bg-rose-700 text-white" : "bg-[#EDF4F0] hover:bg-[#D4E2DA] border border-[#D4E2DA] text-[#133E30]"
                  }`}
                >
                  {isSpeaking ? <VolumeX className="w-3.5 h-3.5 mr-1" /> : <Volume2 className="w-3.5 h-3.5 mr-1" />}
                  {isSpeaking ? "Berhenti" : "Dengar"}
                </Button>
              )}
            </div>
          </div>

          <div className="max-h-[50vh] overflow-y-auto p-4 bg-white rounded-2xl border border-[#DEE3D8] text-xs sm:text-sm leading-relaxed font-medium space-y-3">
            {payload.image_url && (
              <img src={payload.image_url} alt="Illustration" referrerPolicy="no-referrer" className="w-full max-w-md mx-auto rounded-xl mb-4 border border-[#DEE3D8]" />
            )}
            <div dangerouslySetInnerHTML={{ __html: parseMarkdownToHTML(personalize(payload.markdown || payload.text || "", studentName)) }} />
          </div>

          <Button
            onClick={onComplete}
            className="w-full h-11 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
          >
            {isCompleted ? "Nota Selesai ✓" : "Teruskan Misi"}
          </Button>
        </div>
      );

    // 4. REFLECTION JOURNAL
    case "REFLECTION":
      return (
        <div className="space-y-4 text-left">
          <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-3 gap-3">
            <h3 className="text-base font-bold font-heading text-[#10261F] flex items-center gap-2">
              <Brain className="w-5 h-5 text-[#133E30]" /> {blockTitle || "Refleksi Kendiri"}
            </h3>
            <span className={`text-xs font-semibold whitespace-nowrap shrink-0 ${badgeInfo.tone}`}>
              {badgeInfo.label}
            </span>
          </div>

          <div className="p-5 bg-white rounded-2xl border border-[#DEE3D8] text-xs sm:text-sm font-medium space-y-3 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
            <div className="flex items-center gap-2 text-[#133E30] font-bold text-xs">
              <span>Jurnal Refleksi DSKP</span>
            </div>
            <div dangerouslySetInnerHTML={{ __html: parseMarkdownToHTML(personalize(payload.prompt || payload.markdown || payload.text || "Apakah perkara utama yang anda pelajari dalam sesi ini?", studentName)) }} />
          </div>

          <Button
            onClick={onComplete}
            className="w-full h-11 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
          >
            {isCompleted ? "Refleksi Selesai ✓" : "Selesai Refleksi! Teruskan Misi"}
          </Button>
        </div>
      );

    // 5. PBD ASSESSMENT & INLINE QUIZ
    case "PBD_ASSESSMENT":
    case "QUIZ":
    case "ASSESSMENT":
      {
        const quizItems = Array.isArray(payload)
          ? payload
          : (Array.isArray(payload.questions)
            ? payload.questions
            : (Array.isArray(payload.quiz) ? payload.quiz : (Array.isArray(payload.items) ? payload.items : (payload.question ? [payload] : []))));

        return (
          <div className="space-y-4 text-left">
            <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-3 gap-3">
              <h3 className="text-base font-bold font-heading text-[#10261F] flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-600" /> {blockTitle || "Pentaksiran Bilik Darjah (PBD)"}
              </h3>
              <span className={`text-xs font-semibold whitespace-nowrap shrink-0 ${badgeInfo.tone}`}>
                {badgeInfo.label}
              </span>
            </div>

            <InlineQuizBlock
              questions={quizItems}
              onCompleted={onComplete}
              isCompleted={isCompleted}
              studentName={studentName}
            />
          </div>
        );
      }

    // 6. VIDEO EMBED
    case "VIDEO_EMBED":
    case "VIDEO":
    case "VIDEO_SCRIPT":
      {
        const directVideoUrl =
          block.video_url ||
          block.youtube_url ||
          block.url ||
          payload.youtube_url ||
          payload.video_url ||
          payload.media_url ||
          payload.embed_url ||
          payload.url ||
          (payload.youtube_id ? `https://www.youtube.com/watch?v=${payload.youtube_id}` : null) ||
          (payload.video_id ? `https://www.youtube.com/watch?v=${payload.video_id}` : null) ||
          (typeof block.payload === "string" && block.payload.trim().startsWith("http") ? block.payload.trim() : null);

        const videoScript = payload.video_script || payload.script || payload.voice_script || payload.description || payload.summary || payload.markdown || payload.text || block.content_markdown;

        return (
          <div className="space-y-4 text-left">
            <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-3 gap-3">
              <h3 className="text-base font-bold font-heading text-[#10261F] flex items-center gap-2">
                <Tv className="w-5 h-5 text-[#133E30]" /> {blockTitle || "Taklimat Video"}
              </h3>
              <span className={`text-xs font-semibold whitespace-nowrap shrink-0 ${badgeInfo.tone}`}>
                {badgeInfo.label}
              </span>
            </div>
            <YouTubeLesson
              videoUrl={directVideoUrl}
              scriptText={videoScript}
              searchQuery={payload.search_query}
              studentName={studentName}
              onCompleted={onComplete}
              isCompleted={isCompleted}
            />
          </div>
        );
      }

    // 7. MIND MAP
    case "MIND_MAP":
    case "MINDMAP":
      {
        const imgUrl = payload.image_url || payload.svg_url || payload.img;
        let centralTopic = personalize(blockTitle || payload.central_topic || payload.topic || payload.title || "Peta Minda Utama", studentName);
        let branchesList = [];

        const rawMap = payload.mind_map || payload.mindmap || payload.branches || payload.data || payload;

        if (rawMap && typeof rawMap === "object") {
          if (rawMap.central_topic) centralTopic = personalize(rawMap.central_topic, studentName);
          const rawBranches = Array.isArray(rawMap)
            ? rawMap
            : (Array.isArray(rawMap.branches) ? rawMap.branches : (Array.isArray(payload.branches) ? payload.branches : (Array.isArray(payload.nodes) ? payload.nodes : [])));

          branchesList = rawBranches.map((b) => {
            if (typeof b === "string") return { label: personalize(b, studentName), children: [] };
            return {
              label: personalize(b.label || b.topic || b.title || b.name || "Dahan", studentName),
              children: Array.isArray(b.children)
                ? b.children.map(c => personalize(typeof c === "string" ? c : (c.label || c.title || String(c)), studentName))
                : (Array.isArray(b.subtopics) ? b.subtopics.map(s => personalize(typeof s === "string" ? s : (s.label || s.title || String(s)), studentName)) : [])
            };
          });
        }

        return (
          <div className="space-y-4 text-left">
            <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-3 gap-3">
              <h3 className="text-base font-bold font-heading text-[#10261F] flex items-center gap-2">
                <Brain className="w-5 h-5 text-[#133E30]" /> {blockTitle || "Peta Minda Visual"}
              </h3>
              <span className={`text-xs font-semibold whitespace-nowrap shrink-0 ${badgeInfo.tone}`}>
                {badgeInfo.label}
              </span>
            </div>
            {imgUrl && (
              <div className="p-3 bg-[#F7F8F4] border border-[#DEE3D8] rounded-2xl overflow-hidden text-center">
                <img src={imgUrl} alt="Peta Minda Visual" referrerPolicy="no-referrer" className="max-h-[45vh] mx-auto rounded-xl object-contain" />
              </div>
            )}
            <div className="p-4 bg-white rounded-2xl border border-[#DEE3D8]">
              <MindMap mindMap={{ central_topic: centralTopic, branches: branchesList }} />
            </div>
            <Button
              onClick={onComplete}
              className="w-full h-11 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-sm rounded-xl transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              {isCompleted ? "Peta Minda Selesai ✓" : "Teruskan Misi"}
            </Button>
          </div>
        );
      }

    // 8. FLASHCARDS
    case "FLASHCARD_DECK":
    case "FLASHCARD":
    case "FLASHCARDS":
      {
        const cardsList = (Array.isArray(payload.cards) ? payload.cards : (Array.isArray(payload.flashcards) ? payload.flashcards : (Array.isArray(payload) ? payload : [])))
          .map((card) => ({
            front: personalize(card.front || card.question || card.term || "", studentName),
            back: personalize(card.back || card.answer || card.definition || "", studentName)
          }));

        return (
          <div className="space-y-4 text-left">
            <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-3 gap-3">
              <h3 className="text-base font-bold font-heading text-[#10261F] flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-600" /> {blockTitle || "Kad Kilat DBP"}
              </h3>
              <span className={`text-xs font-semibold whitespace-nowrap shrink-0 ${badgeInfo.tone}`}>
                {badgeInfo.label}
              </span>
            </div>
            <Flashcards flashcards={cardsList} />
            <Button
              onClick={onComplete}
              className="w-full h-11 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-sm rounded-xl transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              {isCompleted ? "Kad Kilat Selesai ✓" : "Teruskan Misi"}
            </Button>
          </div>
        );
      }

    // 9. INTERACTIVE GAMES & ACTIVITIES
    case "INTERACTIVE_GAME":
    case "GAME":
    case "ACTIVITY":
    case "ACTIVITIES":
    case "INTERACTIVE":
    case "DRAG_DROP":
      if (payload.questions && Array.isArray(payload.questions)) {
        return (
          <div className="space-y-4 text-left">
            <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-3 gap-3">
              <h3 className="text-base font-bold font-heading text-[#10261F] flex items-center gap-2">
                <Gamepad2 className="w-5 h-5 text-[#133E30]" /> {blockTitle || "Permainan Interaktif"}
              </h3>
              <span className={`text-xs font-semibold whitespace-nowrap shrink-0 ${badgeInfo.tone}`}>
                {badgeInfo.label}
              </span>
            </div>
            <InlineQuizBlock
              questions={payload.questions}
              onCompleted={onComplete}
              isCompleted={isCompleted}
              studentName={studentName}
            />
          </div>
        );
      }

      if (payload.widget_type === "base_ten_blocks") {
        return (
          <div className="space-y-4 text-left">
            <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-3 gap-3">
              <h3 className="text-base font-bold font-heading text-[#10261F] flex items-center gap-2">
                <Gamepad2 className="w-5 h-5 text-[#133E30]" /> {blockTitle || "Aktiviti Interaktif"}
              </h3>
              <span className={`text-xs font-semibold whitespace-nowrap shrink-0 ${badgeInfo.tone}`}>
                {badgeInfo.label}
              </span>
            </div>
            <BaseTenBlocksWidget
              targetNumber={payload.targetNumber || payload.target_number || 34}
              onComplete={onComplete}
              isCompleted={isCompleted}
              onMistake={onMistake}
            />
          </div>
        );
      }

      if (payload.widget_type === "sentence_builder") {
        return (
          <div className="space-y-4 text-left">
            <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-3 gap-3">
              <h3 className="text-base font-bold font-heading text-[#10261F] flex items-center gap-2">
                <Gamepad2 className="w-5 h-5 text-[#133E30]" /> {blockTitle || "Bina Ayat"}
              </h3>
              <span className={`text-xs font-semibold whitespace-nowrap shrink-0 ${badgeInfo.tone}`}>
                {badgeInfo.label}
              </span>
            </div>
            <SentenceBuilderWidget
              targetSentence={payload.targetSentence || payload.target_sentence || "Ahmad membaca buku di perpustakaan"}
              wordBank={payload.wordBank || payload.word_bank || null}
              onComplete={onComplete}
              isCompleted={isCompleted}
              onMistake={onMistake}
            />
          </div>
        );
      }

      if (payload.widget_type === "fraction_slicer") {
        return (
          <div className="space-y-4 text-left">
            <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-3 gap-3">
              <h3 className="text-base font-bold font-heading text-[#10261F] flex items-center gap-2">
                <Gamepad2 className="w-5 h-5 text-[#133E30]" /> {blockTitle || "Pecahan Interaktif"}
              </h3>
              <span className={`text-xs font-semibold whitespace-nowrap shrink-0 ${badgeInfo.tone}`}>
                {badgeInfo.label}
              </span>
            </div>
            <FractionSlicerWidget
              targetFraction={payload.targetFraction || payload.target_fraction || "1/2"}
              shapeType={payload.shapeType || payload.shape_type || "circle"}
              onComplete={onComplete}
              isCompleted={isCompleted}
              onMistake={onMistake}
            />
          </div>
        );
      }

      if (payload.widget_type === "number_scale") {
        return (
          <div className="space-y-4 text-left">
            <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-3 gap-3">
              <h3 className="text-base font-bold font-heading text-[#10261F] flex items-center gap-2">
                <Gamepad2 className="w-5 h-5 text-[#133E30]" /> {blockTitle || "Timbangan Nombor"}
              </h3>
              <span className={`text-xs font-semibold whitespace-nowrap shrink-0 ${badgeInfo.tone}`}>
                {badgeInfo.label}
              </span>
            </div>
            <NumberScaleWidget
              leftVal={payload.leftVal ?? payload.left_val ?? 42}
              rightVal={payload.rightVal ?? payload.right_val ?? 68}
              correctRelation={payload.correctRelation || payload.correct_relation || "LESS_THAN"}
              onComplete={onComplete}
              isCompleted={isCompleted}
              onMistake={onMistake}
            />
          </div>
        );
      }

      if (payload.widget_type === "drag_and_drop") {
        return (
          <DragAndDropWidget
            payload={payload}
            instruction={payload.instruction}
            onComplete={onComplete}
            isCompleted={isCompleted}
            onMistake={onMistake}
          />
        );
      }

      if (payload.widget_type === "matching_cards") {
        return (
          <MatchingCardsWidget
            payload={payload}
            instruction={payload.instruction}
            onComplete={onComplete}
            isCompleted={isCompleted}
            onMistake={onMistake}
          />
        );
      }

      if (payload.widget_type === "quiz_wheel") {
        return (
          <QuizWheelWidget
            payload={payload}
            instruction={payload.instruction}
            onComplete={onComplete}
            isCompleted={isCompleted}
            onMistake={onMistake}
          />
        );
      }

      return (
        <div className="space-y-4 text-left">
          <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-3 gap-3">
            <h3 className="text-base font-bold font-heading text-[#10261F] flex items-center gap-2">
              <Gamepad2 className="w-5 h-5 text-[#133E30]" /> {blockTitle || "Aktiviti Pembelajaran PBD"}
            </h3>
            <span className={`text-xs font-semibold whitespace-nowrap shrink-0 ${badgeInfo.tone}`}>
              {badgeInfo.label}
            </span>
          </div>
          <InteractiveGameBlock
            blockType={blockType}
            blockTitle={blockTitle}
            payload={payload}
            studentName={studentName}
            onCompleted={onComplete}
            isCompleted={isCompleted}
          />
        </div>
      );

    // 10. INFOGRAPHIC
    case "INFOGRAPHIC":
    case "IMAGE":
      return (
        <div className="space-y-4 text-left">
          <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-3 gap-3">
            <h3 className="text-base font-bold font-heading text-[#10261F] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-600" /> {blockTitle || "Infografik Visual"}
            </h3>
            <span className={`text-xs font-semibold whitespace-nowrap shrink-0 ${badgeInfo.tone}`}>
              {badgeInfo.label}
            </span>
          </div>
          <InfographicBlock
            blockTitle={blockTitle}
            payload={payload}
            studentName={studentName}
            onCompleted={onComplete}
            isCompleted={isCompleted}
          />
        </div>
      );

    // NEW BLOCK TYPES (Fasa 1-4)
    case "AUDIO_HOOK":
      return (
        <div className="space-y-4 text-left">
          <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-3 gap-3">
            <h3 className="text-base font-bold font-heading text-[#10261F] flex items-center gap-2">
              <Volume2 className="w-5 h-5 text-[#133E30]" /> {blockTitle || "Audio Hook"}
            </h3>
            <span className={`text-xs font-semibold whitespace-nowrap shrink-0 ${badgeInfo.tone}`}>
              {badgeInfo.label}
            </span>
          </div>
          <AudioHookBlock payload={payload} studentName={studentName} onCompleted={onComplete} isCompleted={isCompleted} />
        </div>
      );

    case "CONCEPT_CARD":
      return (
        <div className="space-y-4 text-left">
          <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-3 gap-3">
            <h3 className="text-base font-bold font-heading text-[#10261F] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-600" /> {blockTitle || "Kad Konsep"}
            </h3>
            <span className={`text-xs font-semibold whitespace-nowrap shrink-0 ${badgeInfo.tone}`}>
              {badgeInfo.label}
            </span>
          </div>
          <ConceptCardBlock payload={payload} studentName={studentName} onCompleted={onComplete} isCompleted={isCompleted} />
        </div>
      );

    case "MATCHING_GAME":
      return (
        <div className="space-y-4 text-left">
          <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-3 gap-3">
            <h3 className="text-base font-bold font-heading text-[#10261F] flex items-center gap-2">
              <Gamepad2 className="w-5 h-5 text-[#133E30]" /> {blockTitle || "Permainan Padanan"}
            </h3>
            <span className={`text-xs font-semibold whitespace-nowrap shrink-0 ${badgeInfo.tone}`}>
              {badgeInfo.label}
            </span>
          </div>
          <MatchingGameBlock payload={payload} studentName={studentName} onCompleted={onComplete} isCompleted={isCompleted} />
        </div>
      );

    case "GUIDED_PRACTICE":
      return (
        <div className="space-y-4 text-left">
          <div className="flex items-center justify-between border-b border-[#DEE3D8] pb-3 gap-3">
            <h3 className="text-base font-bold font-heading text-[#10261F] flex items-center gap-2">
              <Target className="w-5 h-5 text-[#133E30]" /> {blockTitle || "Latihan Terbimbing"}
            </h3>
            <span className={`text-xs font-semibold whitespace-nowrap shrink-0 ${badgeInfo.tone}`}>
              {badgeInfo.label}
            </span>
          </div>
          <GuidedPracticeBlock payload={payload} studentName={studentName} onCompleted={onComplete} isCompleted={isCompleted} />
        </div>
      );

    // 5-STEP ADVENTURE BLOCK TYPES & EDUGAME INTEGRATIONS
    case "INTRO":
    case "HOOK":
      return <IntroBlock payload={payload} studentName={studentName} onCompleted={onComplete} isCompleted={isCompleted} />;

    case "VISUAL_GUIDE":
    case "VISUAL_CPA":
      return <VisualGuideBlock payload={payload} studentName={studentName} onCompleted={onComplete} isCompleted={isCompleted} />;

    case "CONCEPT_SUMMARY":
    case "NOTE_CARD":
      return <ConceptSummaryBlock payload={payload} studentName={studentName} onCompleted={onComplete} isCompleted={isCompleted} />;

    case "EDUGAME_WIDGET":
    case "EDUGAME":
    case "MINI_GAME": {
      const wType = payload.widget_type || payload.type || "drag_and_drop";
      const WidgetComp = getWidgetComponent(wType);
      if (WidgetComp) {
        return (
          <WidgetComp
            payload={payload.widget_config || payload}
            instruction={payload.widget_config?.instruction || payload.instruction}
            onComplete={onComplete}
            isCompleted={isCompleted}
            onMistake={onMistake}
          />
        );
      }
      return (
        <DragAndDropWidget
          payload={payload.widget_config || payload}
          instruction={payload.widget_config?.instruction || payload.instruction}
          onComplete={onComplete}
          isCompleted={isCompleted}
          onMistake={onMistake}
        />
      );
    }

    case "CHECKPOINT_QUIZ":
    case "QUIZ_CHECKPOINT":
      return (
        <CheckpointQuizBlock
          payload={payload}
          studentName={studentName}
          onCompleted={onComplete}
          isCompleted={isCompleted}
          onMistake={onMistake}
        />
      );

    case "COMPLETE":
    case "SUMMARY":
    case "REWARD":
      return <CompleteSummaryBlock payload={payload} studentName={studentName} onCompleted={onComplete} isCompleted={isCompleted} />;

    // DEFAULT FALLBACK (ZERO RAW JSON LEAKS)
    default:
      return (
        <div className="p-6 bg-white border border-[#DEE3D8] rounded-2xl space-y-4 text-left shadow-[0_1px_2px_rgba(16,38,31,0.04)] font-body">
          <div className="flex items-center gap-2 border-b border-[#DEE3D8] pb-3">
            <Sparkles className="w-5 h-5 text-amber-600" />
            <h3 className="text-sm font-bold font-heading text-[#10261F]">
              {blockTitle || "Misi Pembelajaran DSKP"}
            </h3>
          </div>

          <div className="p-4 bg-[#F7F8F4] rounded-xl border border-[#DEE3D8] space-y-2">
            <p className="text-xs sm:text-sm text-[#3C544B] font-medium leading-relaxed">
              {personalize(payload.description || payload.content || payload.text || payload.markdown || "Teruskan kembara untuk menguasai kemahiran ini!", studentName)}
            </p>
          </div>

          <Button
            onClick={onComplete}
            className="w-full h-11 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-sm rounded-xl transition-colors whitespace-nowrap"
          >
            {isCompleted ? "Misi Selesai ✓" : "Teruskan Misi"}
          </Button>
        </div>
      );
  }
}