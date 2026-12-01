// src/components/lesson/blocks/StoryHookBlock.jsx
// Blok 1: Kisah Permulaan & Konteks Harian
// Memaparkan ilustrasi buku cerita kanak-kanak Malaysia (watercolor storybook) yang menarik minat murid
// + paparan kiraan objek tepat (jika cerita menyebut bilangan khusus) + suara guru semula jadi.

import React from "react";
import { BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { personalize } from "@/lib/personalize";
import TeacherVoiceButton from "../TeacherVoiceButton";
import { resolveStoryBanner, analyzeStoryScene } from "@/utils/storyBannerResolver";
import sukuPenyuMascotImg from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";
import VisualDiagnosticsOverlay from "../VisualDiagnosticsOverlay";
import { extractStoryHookDiagnostics } from "@/utils/visualDiagnosticsExtractor";
import { useBlockVisualActions } from "../useBlockVisualActions";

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

  const storyText = personalize(content.story_text || "", studentName);
  const challengeText = personalize(content.help_continuation || "", studentName);
  const dialogue = personalize(content.mascot_dialogue || "", studentName);
  const mascotName = mascot?.includes("Ejen") ? "Ejen Suku" : "Suku Penyu";

  const bannerImg = resolveStoryBanner(content);
  const sceneInfo = analyzeStoryScene(content);

  const bodyTextClass = ageTier?.bodyTextClass || "text-base leading-relaxed";
  const ageTierId = ageTier?.id || "early_primary";

  const fullNarration = [
    storyText,
    challengeText ? `Cabaran hari ini: ${challengeText}` : "",
    content.tts_script || dialogue
  ]
    .filter(Boolean)
    .join(". ");

  const diagnostics = showVisualDiagnostics
    ? extractStoryHookDiagnostics(content, lessonMeta)
    : null;

  return (
    <div className="bg-white border border-[#E2DED2] rounded-2xl overflow-hidden text-left">
      {/* Ilustrasi Buku Cerita Bergambar (Watercolor Storybook) Mengikut Kandungan Cerita */}
      <div className="relative h-60 sm:h-72 bg-[#EEF3EE] overflow-hidden">
        <img
          src={bannerImg}
          alt={content.topic || "Ilustrasi situasi cerita"}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#10241A]/80 via-[#10241A]/15 to-transparent pointer-events-none" />

        {/* Lencana Bilangan Objek Cerita (jika cerita menyebut kuantiti khusus seperti 8 guli merah & 5 guli kuning) */}
        {sceneInfo.groups.length > 0 && (
          <div className="absolute top-3.5 left-4 right-4 flex flex-wrap items-center gap-2 pointer-events-none">
            {sceneInfo.groups.map((grp, idx) => (
              <span
                key={idx}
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

      {showVisualDiagnostics && (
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
