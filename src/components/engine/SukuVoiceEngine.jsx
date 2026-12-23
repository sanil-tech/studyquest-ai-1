// src/components/engine/SukuVoiceEngine.jsx
// Unified S309/S315 audio & measured cue-highlight provider for Learning Engine v1.
import React, { createContext, useContext, useEffect, useRef } from "react";
import {
  CompareVoiceProvider,
  useCompareVoice,
  useComparePrompt,
  spoken,
} from "@/components/lesson/CompareReviewVoice";

const EngineVoicePolicyContext = createContext({ allowMissingClips: false });

export const ENGINE_BUTTON_PRIMARY =
  "min-h-12 rounded-xl bg-teal-900 px-4 py-2 font-bold text-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-500 disabled:opacity-55";
export const ENGINE_BUTTON_SOFT =
  "min-h-12 rounded-xl border border-teal-800 bg-white px-3 py-2 font-bold text-teal-950 focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-500 disabled:opacity-55";
export const ENGINE_CHOICE_TILE =
  "min-h-12 min-w-12 rounded-xl border-2 border-emerald-700 bg-white px-3 text-xl font-bold text-teal-950 focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-500 disabled:opacity-55";

export { spoken };

/**
 * Provides S309-compliant audio playback (strict Base44 host allowlist, measured
 * timeline cues, segment trimming, pause/resume/replay, silent mode, autoplay fallback).
 * `allowMissingClips` must remain `false` for approved audio releases; set `true`
 * only for audio-pending drafts so reviewers/QA are not trapped on unrecorded scripts
 * while verified reused Leda clips still play normally.
 */
export function SukuVoiceProvider({ recorded, allowMissingClips = false, children }) {
  return (
    <EngineVoicePolicyContext.Provider value={{ allowMissingClips }}>
      <CompareVoiceProvider recorded={recorded}>{children}</CompareVoiceProvider>
    </EngineVoicePolicyContext.Provider>
  );
}

export function useSukuVoice() {
  return useCompareVoice();
}

export function cueItemFor(recorded, text) {
  return { text, timeline: recorded?.[text]?.timeline };
}

export function useSukuPrompt(recorded, items) {
  const { allowMissingClips } = useContext(EngineVoicePolicyContext);
  const raw = (items || []).map((item) =>
    typeof item === "string" ? cueItemFor(recorded, item) : item
  );
  const filtered = allowMissingClips
    ? raw.filter((item) => Boolean(item?.clip?.url || (item?.text && recorded?.[item.text]?.url)))
    : raw;
  return useComparePrompt(filtered);
}

/**
 * Standardized Suku narration controls (Mute/Unmute, Replay, Pause/Resume, and
 * graceful failure notice).
 */
export function SukuVoiceControls() {
  const voice = useSukuVoice();
  return (
    <div className="flex flex-wrap justify-center gap-2" data-engine-voice-controls>
      <button type="button" className={ENGINE_BUTTON_SOFT} onClick={voice.toggle}>
        {voice.enabled ? "Senyapkan Suku" : "Hidupkan suara Suku"}
      </button>
      {voice.enabled && (
        <>
          <button type="button" className={voice.errorKind === "autoplay" ? ENGINE_BUTTON_PRIMARY : ENGINE_BUTTON_SOFT} onClick={voice.replay}>
            {voice.errorKind === "autoplay" ? "Dengar Suku" : "Dengar semula"}
          </button>
          {voice.busy && (
            <>
              <button type="button" className={ENGINE_BUTTON_SOFT} onClick={voice.pause}>
                Jeda
              </button>
              <button type="button" className={ENGINE_BUTTON_SOFT} onClick={voice.resume}>
                Sambung
              </button>
            </>
          )}
        </>
      )}
      {voice.failed && (
        <p role="status" className="w-full text-center text-sm text-amber-900">
          {voice.errorKind === "autoplay"
            ? "Ketik Dengar Suku untuk mula. Pelayar memerlukan satu ketikan sebelum suara boleh dimainkan."
            : "Audio tidak dapat dimainkan. Dengar semula atau pilih mod senyap."}
        </p>
      )}
    </div>
  );
}

/**
 * Primary action button locked during mandatory audio (S309), with gentle phone
 * auto-scroll when the unlocked button lies outside viewport (respects reduced-motion
 * and silent mode per S315).
 */
export function SukuActionButton({ children, onClick, locked = false }) {
  const voice = useSukuVoice();
  const buttonRef = useRef(null);

  useEffect(() => {
    if (!voice.enabled || !voice.ready || locked || voice.busy || !buttonRef.current) return;
    if (
      !window.matchMedia("(max-width: 480px)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const rect = buttonRef.current.getBoundingClientRect();
    if (rect.bottom > window.innerHeight - 8 && rect.top >= 0) {
      buttonRef.current.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [voice.enabled, voice.ready, voice.busy, locked]);

  return (
    <div className="flex flex-wrap justify-center gap-2">
      <button
        ref={buttonRef}
        type="button"
        className={ENGINE_BUTTON_PRIMARY}
        disabled={locked || voice.busy}
        data-suku-next={!voice.enabled ? "quiet" : voice.ready ? "ready" : undefined}
        onClick={onClick}
      >
        {children}
      </button>
    </div>
  );
}
