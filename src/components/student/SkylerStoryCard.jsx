import React, { useEffect, useRef, useState } from "react";
import { Compass, BookOpen, Lightbulb, Volume2, VolumeX, Square, ArrowRight } from "lucide-react";
import { getTeacherVoiceState, subscribeTeacherVoice } from "@/lib/teacherVoice";
import { SKYLER_MESSAGES } from "@/lib/skylerPilot.mjs";
import welcome from "@/assets/audio/skyler/welcome.mp3";
import hint from "@/assets/audio/skyler/hint.mp3";
import story from "@/assets/audio/skyler/story.mp3";
import round from "@/assets/audio/skyler/round.mp3";

const AUDIO = Object.freeze({ welcome, hint, story, round });
const MUTE_KEY = "studyquest:skyler-muted";
const btn = "inline-flex min-h-11 max-w-full items-center justify-center gap-1.5 rounded-lg border border-[#BBD9D0] bg-white px-2.5 py-1.5 text-sm font-bold text-[#174F43] hover:bg-[#E8F5EF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#205C50]";

function isOtherAudioBusy(player) {
  return ["loading", "playing"].includes(getTeacherVoiceState().status) ||
    Array.from(document.querySelectorAll("audio")).some((el) => el !== player && !el.paused && !el.ended && !el.muted && el.volume > 0);
}

export default function SkylerStoryCard({ completed = false, storyKey = "story", onStudy, audioEnabled = true }) {
  const audio = useRef(null);
  const seq = useRef(0);
  const [voiceMuted, setVoiceMuted] = useState(() => {
    try { return localStorage.getItem(MUTE_KEY) === "yes"; } catch { return false; }
  });
  const [line, setLine] = useState(completed ? "round" : "welcome");
  const [playing, setPlaying] = useState(false);
  const [audioNote, setAudioNote] = useState("");

  useEffect(() => {
    const player = audio.current;
    const stop = () => { seq.current += 1; player?.pause(); };
    const onVisibility = () => { if (document.hidden) stop(); };
    const onOtherAudio = e => { if (e.target instanceof HTMLAudioElement && e.target !== player && !e.target.muted) stop(); };
    const unsubscribe = subscribeTeacherVoice(({ status }) => { if (status === "loading" || status === "playing") stop(); });
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("play", onOtherAudio, true);
    return () => {
      stop(); unsubscribe();
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("play", onOtherAudio, true);
    };
  }, []);

  const muted = voiceMuted || !audioEnabled;
  useEffect(() => {
    if (muted) { seq.current += 1; audio.current?.pause(); }
  }, [muted]);

  function show(next) {
    const token = ++seq.current;
    const player = audio.current;
    player?.pause();
    setAudioNote("");
    setLine(next);
    if (!player || muted || document.hidden) return;
    if (isOtherAudioBusy(player)) {
      setAudioNote("Dengar semula selepas audio lain selesai.");
      return;
    }
    player.src = AUDIO[next];
    player.volume = 0.72;
    void player.play().catch(() => {
      if (seq.current === token) setAudioNote("Audio belum dapat dimainkan. Cerita masih boleh dibaca.");
    });
  }

  function toggleSound() {
    const next = !voiceMuted;
    setVoiceMuted(next);
    try { localStorage.setItem(MUTE_KEY, next ? "yes" : "no"); } catch {}
    setAudioNote("");
  }

  return (
    <section aria-label={completed ? "Cerita Skyler selepas misi" : "Sapa Skyler"} className="min-w-0 rounded-xl border border-[#C4DED6] bg-[#F1F8F4] p-3 text-[#183F34] sm:p-4">
      <audio ref={audio} preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="flex items-center gap-2 text-sm font-extrabold"><Compass aria-hidden="true" className="size-4" /> {completed ? "Cerita Skyler" : "Sapa Skyler"}</p>
        {audioEnabled && <button type="button" aria-label="Senyapkan suara Skyler" aria-pressed={voiceMuted}
          onClick={toggleSound} className={btn}>
          {voiceMuted ? <VolumeX aria-hidden="true" className="size-4" /> : <Volume2 aria-hidden="true" className="size-4" />}
          <span>{voiceMuted ? "Senyap" : "Suara"}</span>
        </button>}
      </div>
      <p className="mt-2 text-sm leading-relaxed" aria-live="polite">{SKYLER_MESSAGES[line]}</p>
      {audioNote && <p role="status" className="mt-1 text-xs text-[#425D54]">{audioNote}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        {!completed && <>
          <button type="button" className={btn} onClick={() => show("welcome")}><Volume2 aria-hidden="true" className="size-4" /> {muted ? "Baca sapaan" : "Dengar sapaan"}</button>
          <button type="button" className={btn} onClick={() => show("hint")}><Lightbulb aria-hidden="true" className="size-4" /> Minta petunjuk</button>
        </>}
        <button type="button" className={btn} onClick={() => show(completed ? "round" : storyKey)}>
          <BookOpen aria-hidden="true" className="size-4" /> {muted ? "Baca cerita" : "Dengar cerita"}
        </button>
        {onStudy && <button type="button" className={btn} onClick={onStudy}>Jom belajar <ArrowRight aria-hidden="true" className="size-4" /></button>}
        {playing && <button type="button" className={btn} onClick={() => { seq.current += 1; audio.current?.pause(); }}>
          <Square aria-hidden="true" className="size-3" /> Berhenti
        </button>}
      </div>
    </section>
  );
}
