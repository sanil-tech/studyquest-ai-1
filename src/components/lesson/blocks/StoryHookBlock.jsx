// src/components/lesson/blocks/StoryHookBlock.jsx
// Blok 1: Kisah Permulaan & Konteks Harian
// Memaparkan ilustrasi buku cerita kanak-kanak Malaysia (watercolor storybook) yang menarik minat murid
// + paparan kiraan objek tepat (jika cerita menyebut bilangan khusus) + suara guru semula jadi.

import React, { useState } from "react";
import { BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { personalize } from "@/lib/personalize";
import TeacherVoiceButton from "../TeacherVoiceButton";
import { resolveStoryBanner, analyzeStoryScene } from "@/utils/storyBannerResolver";
import sukuPenyuMascotImg from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";
import VisualDiagnosticsOverlay from "../VisualDiagnosticsOverlay";
import { extractStoryHookDiagnostics } from "@/utils/visualDiagnosticsExtractor";
import { useBlockVisualActions } from "../useBlockVisualActions";

const ZERO_BASKETS = [{ owner: "Aina", count: 5 }, { owner: "Adam", count: 0 }];

function isYearOneZeroLesson(meta, content) {
  const normalize = (value) => String(value || "").trim().toLowerCase();
  const names = [meta.subtopic, meta.subtopic_name, meta.title, content.subtopic];
  return /^(tahun\s+1|1)$/.test(normalize(meta.grade || meta.year_level || content.grade)) &&
    normalize(meta.subject || content.subject) === "matematik" &&
    normalize(meta.sp_code || content.sp_code) === "1.2.1" &&
    names.some((name) => /^(?:nombor\s+hingga\s+100\s*[:–—-]\s*)?kenali\s+sifar(?:\s*[:–—-].*)?$/.test(normalize(name)));
}

function ZeroBasketDiagram() {
  const [showAnswer, setShowAnswer] = useState(false);
  return (
    <div className="bg-[#EEF3EE] p-4 sm:p-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-5">
        {ZERO_BASKETS.map(({ owner, count }) => (
          <figure key={owner} className="min-w-0 rounded-xl bg-white p-2 sm:p-3 text-center">
            <figcaption className="font-bold text-[#0F5132]">{owner}</figcaption>
            <svg viewBox="0 0 250 125" className="mx-auto w-full max-w-[250px]"
              role="img" aria-label={count === 0 ? "Bakul tanpa epal" : "Lima biji epal merah di dalam bakul"}>
              <path d="M22 27 H228 L207 102 Q204 110 196 110 H54 Q46 110 43 102 Z"
                fill="#F8E4BD" stroke="#835222" strokeWidth="4" strokeLinejoin="round" />
              {Array.from({ length: count }, (_, i) => (
                <g key={i} data-countable-apple="true" transform={"translate(" + (53 + i * 36) + " 66)"}>
                  <path d="M0 -12 C-9 -18 -17 -12 -16 -2 C-15 8 -8 14 -2 12 Q0 11 2 12 C8 14 15 8 16 -2 C17 -12 9 -18 0 -12 Z"
                    fill="#D82932" stroke="#942128" strokeWidth="1.5" />
                  <path d="M0 -12 Q-2 -19 2 -22" fill="none" stroke="#603819" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M1 -16 Q8 -24 13 -20 Q8 -14 1 -16" fill="#3A793C" />
                </g>
              ))}
            </svg>
            {showAnswer && <p className="font-bold text-[#0F5132]">{count} epal</p>}
          </figure>
        ))}
      </div>
      <Button type="button" variant="outline" className="mt-3" aria-expanded={showAnswer}
        onClick={() => setShowAnswer((value) => !value)}>
        {showAnswer ? "Sembunyikan jawapan" : "Semak jawapan"}
      </Button>
    </div>
  );
}

export default function StoryHookBlock({
  content,
  mascot,
  studentName,
  ageTier,
  onComplete,
  isCompleted,
  onUpdateContent,
  showVisualDiagnostics = false,
  lessonMeta = {}
}) {
  const { generatingKey, notices, regenerate, reset } = useBlockVisualActions({
    lessonMeta,
    onUpdateContent
  });

  const useZeroDiagram = isYearOneZeroLesson(lessonMeta, content);
  const storyText = useZeroDiagram
    ? "Aina dan Adam membawa bakul. Lihat epal di dalam setiap bakul."
    : personalize(content.story_text || "", studentName);
  const challengeText = useZeroDiagram
    ? "Berapakah bilangan epal di dalam bakul Adam?"
    : personalize(content.help_continuation || "", studentName);
  const dialogue = useZeroDiagram
    ? personalize("Mari kita perhatikan kedua-dua bakul, {student_name}!", studentName)
    : personalize(content.mascot_dialogue || "", studentName);
  const mascotName = mascot?.includes("Ejen") ? "Ejen Suku" : "Suku Penyu";

  const bannerImg = useZeroDiagram ? null : resolveStoryBanner(content);
  const sceneInfo = useZeroDiagram ? null : analyzeStoryScene(content);
  const seenBadges = new Set();
  const groups = (sceneInfo?.groups ?? []).filter((group) => {
    const key = (group.owner + ":" + group.summaryBadge).trim().toLowerCase();
    if (seenBadges.has(key)) return false;
    seenBadges.add(key);
    return true;
  });

  const bodyTextClass = ageTier?.bodyTextClass || "text-base leading-relaxed";
  const ageTierId = ageTier?.id || "early_primary";

  const fullNarration = [
    storyText,
    challengeText ? `Cabaran hari ini: ${challengeText}` : "",
    useZeroDiagram ? "" : content.tts_script || dialogue
  ]
    .filter(Boolean)
    .join(". ");

  const diagnostics = showVisualDiagnostics
    ? extractStoryHookDiagnostics(content, lessonMeta)
    : null;

  return (
    <div className="bg-white border border-[#E2DED2] rounded-2xl overflow-hidden text-left">
      {/* Ilustrasi Buku Cerita Bergambar (Watercolor Storybook) Mengikut Kandungan Cerita */}
      {useZeroDiagram ? <ZeroBasketDiagram /> : (
      <div className="relative h-60 sm:h-72 bg-[#EEF3EE] overflow-hidden">
        <img
          src={bannerImg}
          alt={content.topic || "Ilustrasi situasi cerita"}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#10241A]/80 via-[#10241A]/15 to-transparent pointer-events-none" />

        {/* Lencana Bilangan Objek Cerita (jika cerita menyebut kuantiti khusus seperti 8 guli merah & 5 guli kuning) */}
        {groups.length > 0 && (
          <div className="absolute top-3.5 left-4 right-4 flex flex-wrap items-center gap-2 pointer-events-none">
            {groups.map((grp) => (
              <span
                key={grp.owner + ":" + grp.summaryBadge}
                className="px-3 py-1 rounded-lg bg-[#10241A]/80 backdrop-blur-sm border border-white/20 text-white text-xs font-bold flex items-center gap-2 shadow-sm"
              >
                {grp.colorLabel && (
                  <span
                    className="w-3 h-3 rounded-full shrink-0 border border-white"
                    style={{ backgroundColor: grp.colorHex }}
                  />
                )}
                {grp.owner}: {grp.summaryBadge}
              </span>
            ))}
          </div>
        )}

        <div className="absolute bottom-3.5 left-5 right-5 flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-[#EAF4EE] flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5" /> Kisah Permulaan
          </span>
          <TeacherVoiceButton
            clipId="story-hook"
            text={fullNarration}
            studentName={studentName}
            ageTierId={ageTierId}
            mode="story"
            label="Dengar Cerita"
            variant="overlay"
          />
        </div>
      </div>

      )}
      {useZeroDiagram && (
        <div className="px-5 pt-4">
          <TeacherVoiceButton clipId="story-hook-zero-baskets" text={fullNarration} studentName={studentName}
            ageTierId={ageTierId} mode="story" label="Dengar Cerita" />
        </div>
      )}

      {showVisualDiagnostics && !useZeroDiagram && (
        <VisualDiagnosticsOverlay
          variant="banner"
          diagnostics={diagnostics}
          lessonMeta={lessonMeta}
          storyHook={content}
          isGenerating={generatingKey === "story_hook"}
          generationNotice={notices.story_hook}
          onRegenerateImage={({ visualStyleId, customInstruction, prompt }) =>
            regenerate({
              targetKey: "story_hook",
              cardType: "STORY_HOOK",
              cardLabel: diagnostics?.cardLabel,
              diagnostics,
              sourceText: `${content.story_text || ""} ${content.help_continuation || ""}`,
              visualStyleId,
              customInstruction,
              prompt,
              storyHook: content,
              applyPatch: (prev, res) => ({
                ...prev,
                image_url: res.url,
                visual_style: res.visualStyleId,
                custom_style_note: customInstruction,
                image_prompt_enriched: res.prompt
              })
            })
          }
          onResetImage={() =>
            reset({
              targetKey: "story_hook",
              clearPatch: (prev) => ({
                ...prev,
                image_url: "",
                visual_url: "",
                visual_style: "watercolor_storybook",
                custom_style_note: "",
                image_prompt_enriched: ""
              })
            })
          }
        />
      )}

      <div className="p-5 sm:p-6 space-y-4">
        {storyText && (
          <p className={`${bodyTextClass} text-[#1E3128] font-medium`}>
            {storyText}
          </p>
        )}

        {challengeText && (
          <div className="p-4 bg-[#F7F5EE] border border-[#E6E1D3] rounded-xl space-y-1">
            <span className="text-xs font-bold text-[#9A5518] block">
              Cabaran Hari Ini
            </span>
            <p className={`${bodyTextClass} text-[#2D4036]`}>
              {challengeText}
            </p>
          </div>
        )}

        {dialogue && (
          <div className="flex items-start gap-3.5 pt-1">
            <img
              src={sukuPenyuMascotImg}
              alt={mascotName}
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-xl object-cover border border-[#E2DED2] shrink-0"
            />
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-[#0F5132] block">{mascotName}</span>
              <p className={`${bodyTextClass} text-[#2D4036] italic`}>
                &ldquo;{dialogue}&rdquo;
              </p>
            </div>
          </div>
        )}

        <Button
          type="button"
          onClick={onComplete}
          className="w-full h-12 bg-[#0F5132] hover:bg-[#0B3F27] text-white font-semibold text-sm sm:text-base rounded-xl transition-colors"
        >
          {isCompleted ? "Kisah Selesai Dibaca" : "Mula Belajar"}
        </Button>
      </div>
    </div>
  );
}
