import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Compass, Lightbulb, MessageCircle, Square, Volume2, VolumeX } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { getTeacherVoiceState, subscribeTeacherVoice } from "@/lib/teacherVoice";
import { claimSkylerDailyGreeting, SKYLER_GUIDE, SKYLER_MESSAGES } from "@/lib/skylerPilot.mjs";
import skylerPortrait from "@/assets/images/rpg_mascot_skyler_eagle_1796126330859.jpg";
import welcome from "@/assets/audio/skyler/welcome.mp3";
import hint from "@/assets/audio/skyler/hint.mp3";
import story from "@/assets/audio/skyler/story.mp3";
import round from "@/assets/audio/skyler/round.mp3";
import lesson from "@/assets/audio/skyler/lesson.mp3";
import wallet from "@/assets/audio/skyler/wallet.mp3";
import badges from "@/assets/audio/skyler/badges.mp3";

const AUDIO = Object.freeze({ welcome, hint, story, round, lesson, wallet, badges });
const MUTE_KEY = "studyquest:skyler-muted";
const buttonStyle = "inline-flex min-h-11 min-w-0 items-center gap-2 rounded-xl border border-[#BBD9D0] bg-white px-3 py-2 text-left text-sm font-bold text-[#174F43] hover:bg-[#E8F5EF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#205C50]";

function isOtherAudioBusy(player) {
  return ["loading", "playing"].includes(getTeacherVoiceState().status) ||
    Array.from(document.querySelectorAll("audio")).some((el) => el !== player && !el.paused && !el.ended && !el.muted && el.volume > 0);
}

export default function SkylerStoryCard({
  completed = false, storyKey = "story", onStudy, studentId, portrait, children, audioEnabled = true,
}) {
  const audio = useRef(null);
  const seq = useRef(0);
  const hasInteracted = useRef(false);
  const [open, setOpen] = useState(false);
  const [greeting, setGreeting] = useState(false);
  const [voiceMuted, setVoiceMuted] = useState(() => {
    try { return localStorage.getItem(MUTE_KEY) === "yes"; } catch { return false; }
  });
  const [line, setLine] = useState(completed ? "round" : "welcome");
  const [guide, setGuide] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [audioNote, setAudioNote] = useState("");
  const muted = voiceMuted || !audioEnabled;

  const halt = useCallback(() => { seq.current += 1; audio.current?.pause(); }, []);
  const play = useCallback((next, quiet = false) => {
    const token = ++seq.current;
    const player = audio.current;
    player?.pause();
    if (!quiet) setAudioNote("");
    if (!player || muted || document.hidden) return;
    if (isOtherAudioBusy(player)) {
      if (!quiet) setAudioNote("Dengar semula selepas audio lain selesai.");
      return;
    }
    player.src = AUDIO[next];
    player.volume = 0.68;
    void player.play().catch(() => {
      if (!quiet && seq.current === token) setAudioNote("Audio belum dapat dimainkan. Kamu masih boleh baca.");
    });
  }, [muted]);

  useEffect(() => {
    const player = audio.current;
    const onVisibility = () => { if (document.hidden) halt(); };
    const onOtherAudio = e => { if (e.target instanceof HTMLAudioElement && e.target !== player && !e.target.muted) halt(); };
    const unsubscribe = subscribeTeacherVoice(({ status }) => { if (status === "loading" || status === "playing") halt(); });
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("play", onOtherAudio, true);
    return () => {
      halt(); unsubscribe();
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("play", onOtherAudio, true);
    };
  }, [halt]);

  useEffect(() => { if (muted) halt(); }, [halt, muted]);

  // One passive greeting on the first visible dashboard visit of each Malaysian day.
  // No retry loop if the browser blocks autoplay or another clip is already playing.
  useEffect(() => {
    if (completed || !studentId) return;
    let timer;
    function greetOnce() {
      if (document.hidden || hasInteracted.current || timer) return;
      timer = window.setTimeout(() => {
        timer = undefined;
        if (document.hidden || hasInteracted.current) return;
        let storage;
        try { storage = window.localStorage; } catch { /* use in-memory guard */ }
        if (!claimSkylerDailyGreeting(studentId, Date.now(), storage)) return;
        setGreeting(true);
        play("welcome", true);
      }, 450);
    }
    greetOnce();
    document.addEventListener("visibilitychange", greetOnce);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", greetOnce);
    };
  }, [completed, studentId, play]);

  function changeOpen(next) {
    hasInteracted.current = true;
    setOpen(next);
    if (!next) { halt(); setAudioNote(""); }
  }
  function show(next) {
    setGuide(null);
    setLine(next);
    play(next);
  }
  function showGuide(key) {
    halt();
    setAudioNote("");
    setGuide(key);
    play(key);
  }
  function toggleSound() {
    const next = !voiceMuted;
    setVoiceMuted(next);
    try { localStorage.setItem(MUTE_KEY, next ? "yes" : "no"); } catch {}
    setAudioNote("");
  }

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <audio ref={audio} preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 sm:gap-4">
        <DialogTrigger asChild>
          <button type="button" aria-label={completed ? "Buka cerita Skyler" : "Berbual dengan Skyler"}
            className="relative grid w-fit shrink-0 place-items-center rounded-2xl border border-[#AFCFC2] bg-[#EDF5F0] p-1.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#205C50]">
            {portrait || <img src={skylerPortrait} alt="" width="56" height="56" className="size-14 rounded-xl object-cover" />}
            <span aria-hidden="true" className="absolute -bottom-1 -right-1 grid size-6 place-items-center rounded-full border-2 border-white bg-[#23664F] text-white">
              <MessageCircle className="size-3" />
            </span>
          </button>
        </DialogTrigger>
        <div className="min-w-0">
          {children || <><p className="font-extrabold">Cerita Skyler</p><p className="mt-0.5 text-sm">Tekan ikon untuk cerita selepas misi.</p></>}
          {!completed && <p className="mt-1.5 text-xs font-semibold text-[#1B5B48]">Tekan Skyler untuk berbual.</p>}
        </div>
      </div>
      {!completed && greeting && (
        <p role="status" className="mt-2 rounded-lg bg-[#F0F7F3] px-3 py-2 text-sm text-[#214F3E]">{SKYLER_MESSAGES.welcome}</p>
      )}
      <DialogContent className="max-h-[85dvh] w-[calc(100%-1.5rem)] max-w-md gap-3 overflow-y-auto rounded-2xl border-[#B9D7C9] bg-[#F5FAF7] p-4 text-[#173F33] motion-reduce:animate-none sm:p-5">
        <div className="flex items-center gap-3 pr-6">
          <img src={skylerPortrait} alt="" width="46" height="46" className="size-12 shrink-0 rounded-xl object-cover" />
          <div>
            <DialogTitle className="font-heading text-lg font-extrabold">{completed ? "Cerita Skyler" : "Skyler"}</DialogTitle>
            <DialogDescription className="mt-0.5 text-sm text-[#365D4F]">Peneman kamu · teman dan tunjuk jalan</DialogDescription>
          </div>
        </div>
        <p className="rounded-xl border border-[#C5DCD1] bg-white p-3 text-sm leading-relaxed" aria-live="polite">
          {guide ? SKYLER_GUIDE[guide].text : SKYLER_MESSAGES[line]}
        </p>
        {audioNote && <p role="status" className="text-xs text-[#425D54]">{audioNote}</p>}
        {!completed && <div className="grid grid-cols-2 gap-2">
          <button type="button" className={buttonStyle} onClick={() => show("hint")}><Lightbulb aria-hidden="true" className="size-4 shrink-0" /> Petunjuk</button>
          <button type="button" className={buttonStyle} onClick={() => show(storyKey)}><BookOpen aria-hidden="true" className="size-4 shrink-0" /> Cerita</button>
        </div>}
        {completed && <button type="button" className={buttonStyle} onClick={() => show("round")}>
          <BookOpen aria-hidden="true" className="size-4 shrink-0" /> {muted ? "Baca cerita" : "Dengar cerita"}
        </button>}
        {!completed && onStudy && (
          <div className="space-y-2 border-t border-[#DAE7DF] pt-2.5">
            <p className="flex items-center gap-1.5 text-sm font-bold"><Compass aria-hidden="true" className="size-4" /> Nak ke mana?</p>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(SKYLER_GUIDE).map(([id, item]) => (
                <button key={id} type="button" aria-pressed={guide === id} className={buttonStyle} onClick={() => showGuide(id)}>{item.button}</button>
              ))}
            </div>
            {guide && <Link to={SKYLER_GUIDE[guide].path} onClick={() => changeOpen(false)} className={buttonStyle}>
              {SKYLER_GUIDE[guide].action} <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
            </Link>}
          </div>
        )}
        <div className="flex flex-wrap gap-2 border-t border-[#DAE7DF] pt-2.5">
          {!muted && (playing || !completed) && (
            <button type="button" className={buttonStyle} onClick={() => playing ? halt() : play(guide || line)}>
              {playing ? <Square aria-hidden="true" className="size-4" /> : <Volume2 aria-hidden="true" className="size-4" />}
              {playing ? "Berhenti" : "Dengar"}
            </button>
          )}
          {audioEnabled && <button type="button" aria-label="Senyapkan suara Skyler" aria-pressed={voiceMuted} onClick={toggleSound} className={buttonStyle}>
            {voiceMuted ? <VolumeX aria-hidden="true" className="size-4" /> : <Volume2 aria-hidden="true" className="size-4" />}
            {voiceMuted ? "Suara dimatikan" : "Suara dihidupkan"}
          </button>}
        </div>
      </DialogContent>
    </Dialog>
  );
}
