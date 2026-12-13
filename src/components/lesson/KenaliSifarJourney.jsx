import SukuVoiceToggle from "./SukuVoiceToggle";
import zeroChoiceCues from "@/data/kssr/kenaliSifarChoiceCues.json";
import {matchZeroChoiceCue,zeroChoiceAt} from "@/lib/kenaliSifarChoiceCue.mjs";
import "./spokenChoiceButtons.css";
import {NumberTouchPrompt,numberTouchTile} from "./NumberTouchPrompt";
import {MissionPersonalGreeting} from "./SukuMissionPersonal";
import {missionInvitation} from "@/lib/sukuMissionCopy.mjs";
import SubtopicRewardNotice from "./SubtopicRewardNotice";
import SukuMissionSuccess from "./SukuMissionSuccess";
import {previewMissionAward} from "@/lib/missionClosingFlow.mjs";
import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import confetti from "canvas-confetti";
import { ArrowLeft, ArrowRight, CheckCircle2, Hand, RotateCcw, Sparkles, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import MathVisualDiagram from "./MathVisualDiagram";
import PencilBoxActivity from "./PencilBoxActivity";
import SukuTrail, { ZERO_NEXT_ACTIONS } from "./SukuTrail";
import { requestZeroJourney } from "@/lib/zeroJourneyPersistence";
import EmptyBowlCheck from "./EmptyBowlCheck";
import { OpenBoxFront, OpenBoxInterior } from "./OpenBoxArtwork";
import { isPencilBoxCard } from "@/lib/kenaliSifarPencilBox.mjs";
import { getSavedSukuPenyuUrl, getSavedSukuPenyuClock, subscribeTeacherVoice, getTeacherVoiceState, playSukuPenyuClip, preloadSukuPenyuClip, stopTeacherVoice, unlockSukuPenyuAudio, useTeacherVoice } from "@/lib/teacherVoice";

import { mayContinueZeroTeroka, zeroQuizHint } from "../../../base44/shared/kenaliSifarAccessibleReview.mjs";
import { KENALI_SIFAR_STORY } from "@/lib/kenaliSifarStory";
import { ZERO_STAGES, ZERO_PRACTICE, ZERO_FLASHCARDS, ZERO_CORE_QUESTIONS, ZERO_OPTIONAL_QUESTIONS, ZERO_ROUND_GUIDES, ZERO_PENCIL_GUIDE, buildZeroReinforcementResult, getKenaliSifarWorkedGuide, recordZeroFirstAnswer, scoreZeroRound, startKenaliSifarWorkedVoice, zeroQuizVoiceText } from "@/lib/kenaliSifarJourney";
import celebrationSound from "@/assets/audio/kenali-sifar-kids-yeah.mp3";
import { ZERO_BASKET_REVEAL_CLIP, ZERO_BASKET_REVEAL_TEXT, ZERO_CORE_INTRO_CLIP, ZERO_CORE_INTRO_TEXT, ZERO_PENCIL_COMPLETE_CLIP, ZERO_WELCOME_CLIP, ZERO_WELCOME_CUE, ZERO_WELCOME_TITLE } from "../../../base44/shared/kenaliSifarAudioPlan.mjs";
import storybook from "@/assets/images/kenali-sifar-storybook.webp";
import sukuPenyu from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";

const card = "rounded-2xl border border-[#DCE5DF] bg-white p-4 sm:p-5";
const largeButton = "min-h-12 whitespace-normal px-4 py-2 text-base";
const PRACTICE_ADVANCE_DELAY = 3500;
const QUIZ_FEEDBACK_DELAY = 1800;
const primary = largeButton + " bg-[#0F5132] text-white hover:bg-[#0B3F27]";
const audioControl = "h-auto min-h-11 max-w-full justify-start whitespace-normal text-left leading-snug";
const ink = "text-[#14261D]";
const figures = {
  bakul: {
    shell: "M16 35Q80 66 144 35L133 92Q80 111 27 92Z",
    rim: "M16 35Q80 5 144 35Q80 66 16 35Z",
    well: "M26 35Q80 16 134 35Q80 54 26 35Z",
    detail: "M30 65Q80 87 130 65M31 76Q80 98 129 76M35 87Q80 105 125 87M49 56L53 98M74 61L75 103M99 58L97 102M121 51L117 96",
    colors: ["#E6AA55", "#FFD58F", "#B76C35", "#794729"],
  },
  pinggan: {
    shell: "M12 43Q14 27 80 22Q146 27 148 43L141 72Q129 91 80 94Q31 91 19 72Z",
    rim: "M12 43C12 12 148 12 148 43C148 74 12 74 12 43Z",
    well: "M26 43C29 24 131 24 134 43C131 63 29 63 26 43Z",
    detail: "M24 73Q80 100 136 73",
    colors: ["#69BCC2", "#D7F7F1", "#9ADCDD", "#236679"],
  },
  mangkuk: {
    shell: "M15 33C20 80 43 100 80 101C117 100 140 80 145 33Z",
    rim: "M15 33C15 7 145 7 145 33C145 62 15 62 15 33Z",
    well: "M27 33C29 19 131 19 133 33C131 49 29 49 27 33Z",
    detail: "M26 65Q80 93 134 65M37 81Q80 101 123 81",
    colors: ["#F1A56C", "#FFDCC5", "#FBC79B", "#9A4E37"],
  },
};
const openingGuide = "Hari ini kita belajar cara menyebut bilangan apabila tiada apa-apa di dalam bekas.";
const reveal = "Bakul Adam masih ada, tetapi tiada epal di dalamnya. Kita tulis 0 dan sebut sifar.";
const spokenReveal = "Bakul Adam masih ada, tetapi tiada epal di dalamnya. Kita tulis angka sifar.";

function ObjectIcon({ item, x, inBox }) {
  if (item === "pensel") {
    return <g transform={"translate(" + x + " 53) rotate(-21)"}><rect x="-4" y="-17" width="8" height="27" rx="2" fill={inBox ? "#F39A3E" : "#2E6CB5"} /><path d="M-4 10H4L0 18Z" fill="#A76526" /></g>;
  }
  if (item === "buku") return <g transform={"translate(" + x + " 53)"} strokeLinejoin="round">
    <path d="M-9 -13H8Q11 -13 11 -10V10H-8Q-12 10 -12 7V-10Q-12 -13 -9 -13Z" fill="#F5B552" stroke="#773917" strokeWidth="1.7" />
    <path d="M-8 -12V9M-4 -6H6" fill="none" stroke="#9B5224" strokeWidth="1.6" />
    <path d="M-8 5H11V10H-8Q-12 10 -12 7.5Q-12 5 -8 5Z" fill="#FFFCF0" stroke="#773917" strokeWidth="1.5" />
    <path d="M-7 7.6H8" fill="none" stroke="#BB976F" strokeWidth="1" />
  </g>;
  if (item === "pemadam") return <g transform={"translate(" + x + " 53) rotate(-16)"}><rect x="-10" y="-7" width="20" height="14" rx="3" fill="#F2A0B9" stroke="#8A3956" strokeWidth="2"/><path d="M-2 -6V6" stroke="#FFF5F5" strokeWidth="3"/></g>;
  if (item === "guli") return <g transform={"translate(" + x + " 53)"}><circle r="9" fill="#57B9A7" stroke="#176453" strokeWidth="2" /><circle cx="-2" cy="-3" r="3" fill="#DDF6EA" /></g>;
  if (item === "biskut") {
    return <g transform={"translate(" + x + " 53)"}><circle r="10" fill="#D49A56" stroke="#885329" strokeWidth="2" /><path d="M-4 -4h2m4 2h2m-4 6h2" stroke="#754628" strokeWidth="2" strokeLinecap="round" /></g>;
  }
  return <g transform={"translate(" + x + " 52)"}><path d="M0 -6C-15 -18 -15 12 -1 11C13 16 17 -16 0 -6Z" fill="#D82932" stroke="#942128" strokeWidth="1.4" /><path d="M0 -7Q0 -14 5 -15" stroke="#603819" strokeWidth="2" fill="none" /><path d="M3 -12Q9 -17 12 -12Q8 -8 3 -12" fill="#397849" /></g>;
}

function ContainerFigure({ kind, count = 0, item = "epal", label, revealCount = false, embedded = false, spaced = false }) {
  const visualCount = Math.max(0, Math.min(count, 5));
  const shape = figures[kind] || figures.bakul;
  const [shell, rim, well, stroke] = shape.colors;
  const inBox = kind === "kotak";
  const y = inBox ? -12 : kind === "pinggan" ? -10 : -21;
  const Box = embedded ? "span" : "figure";
  const Caption = embedded ? "span" : "figcaption";
  return (
    <Box className="m-0 flex w-full flex-col items-center rounded-2xl border border-[#E2DED2] bg-gradient-to-br from-[#FFF5E7] via-[#FFFBF2] to-[#E6F6ED] px-3 py-3">
      {label && <Caption className="text-center text-sm font-bold text-[#14261D]">{label}</Caption>}
      <svg viewBox="0 0 160 118" className="w-full max-w-52" role="img"
        aria-label={visualCount ? kind + " berisi " + visualCount + " " + item : kind + " tanpa " + item}>
        {inBox ? <OpenBoxInterior /> : <>
        <ellipse cx="80" cy="108" rx="56" ry="7" fill="#805744" opacity=".15" />
        <path d={shape.shell} fill={shell} stroke={stroke} strokeWidth="2.6" strokeLinejoin="round" />
        <path d={shape.detail} fill="none" stroke={stroke} strokeWidth="1.3" opacity=".40" strokeLinecap="round" />
        <path d={shape.rim} fill={rim} stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" />
        <path d={shape.well} fill={well} stroke={stroke} strokeOpacity=".44" strokeWidth="1.4" />
        </>}
        {visualCount > 0 && <g transform={"translate(0 " + y + ")"}>
          {Array.from({ length: visualCount }, (_, index) =>
            <ObjectIcon key={index} item={item} inBox={inBox} x={80 + (index - (visualCount - 1) / 2) * (inBox ? (visualCount > 4 ? 21 : 27) : spaced ? 25 : 22)} />
          )}
        </g>}
        {inBox && <OpenBoxFront />}
      </svg>
      {revealCount && <span className="text-center text-base font-bold">{count} {item === "pensel" ? "batang" : "biji"} {item}</span>}
    </Box>
  );
}

const SukuSavedAudio = createContext(null);

function SukuAuto({ text, clip }) {
  const manifest = useContext(SukuSavedAudio);
  const manifestRef = useRef(manifest);
  useLayoutEffect(() => { manifestRef.current = manifest; }, [manifest]);
  const savedUrl = getSavedSukuPenyuUrl(clip, manifest);
  useEffect(() => {
    let started = false;
    const speakWhenVisible = () => {
      if (started || document.hidden) return;
      started = true;
      void playSukuPenyuClip(clip, text, undefined, manifestRef.current);
    };
    window.document.addEventListener("visibilitychange", speakWhenVisible);
    const timer = window.setTimeout(speakWhenVisible, 0);
    return () => {
      window.clearTimeout(timer);
      window.document.removeEventListener("visibilitychange", speakWhenVisible);
    };
  }, [clip, text, savedUrl]);
  return null;
}

function playCelebrationBeforeVoice(sound, startVoice) {
  if (!sound) { startVoice(); return null; }
  let timer;
  let settled = false;
  const cleanup = () => {
    if (settled) return false;
    settled = true;
    window.clearTimeout(timer);
    sound.removeEventListener("ended", finish);
    return true;
  };
  const finish = () => {
    if (!cleanup()) return;
    if (!sound.ended) sound.pause();
    startVoice();
  };
  sound.addEventListener("ended", finish, { once: true });
  timer = window.setTimeout(finish, 2400);
  try {
    sound.currentTime = 0;
    sound.volume = 0.7;
    void sound.play().catch(finish);
  } catch {
    finish();
  }
  return cleanup;
}
function Guide({ title, cue, clip, spoken = cue, autoSpeak = false, children }) {
  return (
    <section className={card + " space-y-3"}>
      <div className="flex flex-col gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <img src={sukuPenyu} width="44" height="44" alt="" className="size-11 shrink-0 rounded-xl object-cover" />
          <div className="min-w-0">
            <div className="text-sm font-semibold text-[#0F5132]">Suku Penyu</div>
            <h3 className="break-words text-xl font-bold leading-tight">{title}</h3>
          </div>
        </div>
        {autoSpeak && <SukuAuto key={clip} clip={clip} text={spoken} />}
      </div>
      <p className="text-base leading-relaxed">{cue}</p>
      {children}
    </section>
  );
}

function WorkedGuide({ guide, muted, versionId, inline = false }) {
  const manifest = useContext(SukuSavedAudio);
  const [open, setOpen] = useState(inline);
  const [activeStep, setActiveStep] = useState(null);
  const [voiceUnavailable, setVoiceUnavailable] = useState(false);
  const playableGuide = useMemo(() => {
    if (!guide) return null;
    if (guide.key) return guide;
    if (!versionId || !guide.steps?.length) return null;
    return { ...guide, clipPrefix: "published-" + versionId + "-worked-step-" };
  }, [guide, versionId]);
  useEffect(() => {
    if (!open || muted || !playableGuide) return;
    const stop = startKenaliSifarWorkedVoice(playableGuide, (clip, text, playback) =>
      playSukuPenyuClip(clip, text, playback, manifest), setActiveStep, () => setVoiceUnavailable(true));
    return () => {
      stop();
      if (getTeacherVoiceState().activeId?.startsWith("kenali-sifar-pilot-worked-") ||
          getTeacherVoiceState().activeId?.includes("-worked-step-")) stopTeacherVoice();
    };
  }, [open, muted, playableGuide, manifest]);

  const steps = (
    <>
      <ol aria-label="Langkah mengenal sifar" className="ml-5 list-decimal space-y-1 pt-2">
        {guide.steps.map((step, index) => {
          const current = !muted && activeStep === index;
          return <li key={index} aria-current={current ? "step" : undefined}
            className={"rounded-lg px-2 py-1 " + (current ? "bg-[#DCEFE3] font-bold text-[#0F5132]" : "")}>
            {step}
          </li>;
        })}
      </ol>
      {guide.reasoning && <p className="mt-2">{guide.reasoning}</p>}
      {voiceUnavailable && !muted && <p role="status" className="mt-2 text-sm text-[#405A4D]">
        Suara Suku belum tersedia. Kamu masih boleh ikut langkah di atas.
      </p>}
    </>
  );
  if (inline) return <section className="rounded-xl border border-emerald-100 p-3">
    <h4 className="font-semibold">Jom semak dengan Suku Penyu</h4>
    {steps}
  </section>;

  return (
    <details className="rounded-xl border border-[#DCE5DF] p-3" onToggle={event => {
      const isOpen = event.currentTarget.open;
      if (!isOpen) {
        setActiveStep(null);
        setVoiceUnavailable(false);
      }
      setOpen(isOpen);
    }}>
      <summary className="cursor-pointer font-semibold" onClick={event => {
        if (!muted && playableGuide && !event.currentTarget.parentElement.open) unlockSukuPenyuAudio();
      }}>{playableGuide ? "Jom kenal sifar dengan Suku Penyu" : "Panduan langkah demi langkah"}</summary>
      {steps}
    </details>
  );
}

function Option({ label, selected, onClick, disabled, speaking=false }) {
  return (
    <Button type="button" variant="outline" aria-pressed={selected} disabled={disabled} onClick={onClick} data-suku-option-speaking={speaking?"true":undefined}
      className={largeButton + " " + (selected ? "border-[#0F5132] bg-[#DCEFE3] text-[#0F5132]" : "bg-white")}>
      {label}
    </Button>
  );
}

function ZeroQuizChoices({question,clip,manifest,choice,correct,onChoose,sound}) {
  const [talking,setTalking]=useState(-1);
  const cue=sound&&choice===null?matchZeroChoiceCue(zeroChoiceCues,"quiz-"+question.sourceIndex,getSavedSukuPenyuUrl(clip,manifest),question):null;
  useEffect(()=>{
    if(!cue)return;
    const id="kenali-sifar-pilot-"+clip;
    let frame=0;
    function update(){
      frame=0;
      const voice=getTeacherVoiceState();
      if(voice.status!=="playing"||voice.activeId!==id){setTalking(-1);return;}
      setTalking(zeroChoiceAt(cue,getSavedSukuPenyuClock(clip)));
      frame=requestAnimationFrame(update);
    }
    const sync=()=>{cancelAnimationFrame(frame);update();};
    const unsub=subscribeTeacherVoice(sync);
    sync();
    return ()=>{cancelAnimationFrame(frame);unsub();};
  },[clip,cue]);
  return <div className="grid gap-2" role="group" aria-label="Pilihan jawapan">
    {question.choices.map((option,index)=><Option key={option} label={option} selected={choice===index} disabled={correct}
      speaking={Boolean(cue)&&talking===index} onClick={()=>onChoose(index)}/>)}
  </div>;
}

function QuizVisual({ kind }) {
  if (kind === "plates") return <div className="grid grid-cols-2 gap-3">
    <ContainerFigure kind="pinggan" count={3} item="biskut" label="Pinggan A" />
    <ContainerFigure kind="pinggan" count={0} item="biskut" label="Pinggan B" />
  </div>;
  if (!kind) return null;
  return <ContainerFigure kind={kind === "box" ? "kotak" : "mangkuk"} item={kind === "box" ? "pensel" : "buah"} />;
}

const ADAM_BASKET_CUE_START_MS = 2650;
const ADAM_BASKET_CUE_END_MS = 5250;

function StoryPortrait({ owner }) {
  // Use the approved opening illustration, spatially cropped just to each face.
  // Aina is left in teal; Adam is right in yellow. No fruit appears in either crop.
  const crop = owner === "Aina" ? "232 72 220 220" : "735 100 226 226";
  return <svg viewBox={crop} aria-hidden="true" focusable="false"
    className="size-12 shrink-0 overflow-hidden rounded-full border-2 border-white bg-[#F5EEDC] shadow-sm sm:size-14">
    <image href={storybook} width="1200" height="800" />
  </svg>;
}

function ReviewedBasketComparison({ introClip, introText, autoSpeak, muted, onReveal }) {
  const [revealed, setRevealed] = useState(false);
  const [guided, setGuided] = useState(false);
  const revealedRef = useRef(false);
  const manifest = useContext(SukuSavedAudio);
  const { activeId, status } = useTeacherVoice();
  const hasInstruction = Boolean(getSavedSukuPenyuUrl(introClip, manifest));
  const introPlaying = !muted && !revealed && activeId === "kenali-sifar-pilot-" + introClip && status === "playing";
  useEffect(() => {
    // The approved 7.76 s Leda clip pauses after the pencil sentence at 2.15–2.65 s.
    // Draw attention to the owner during the next sentence, not to the answer.
    setGuided(false);
    if (!introPlaying) return;
    const start = window.setTimeout(() => setGuided(true), ADAM_BASKET_CUE_START_MS);
    const finish = window.setTimeout(() => setGuided(false), ADAM_BASKET_CUE_END_MS);
    return () => { window.clearTimeout(start); window.clearTimeout(finish); };
  }, [introPlaying]);
  const reveal = () => {
    if (revealedRef.current) return;
    revealedRef.current = true;
    setRevealed(true);
    onReveal?.();
  };
  return (
    <div className="space-y-3">
      {autoSpeak && !muted && hasInstruction && <SukuAuto clip={introClip} text={introText} />}
      <div className="grid grid-cols-2 items-stretch gap-2 sm:gap-3">
        {KENALI_SIFAR_STORY.objects.map(obj => {
          const target = obj.owner === "Adam";
          const tile = "flex min-w-0 w-full flex-col items-center justify-start gap-2 rounded-2xl border-2 bg-[#FFFBF2] p-2 text-center sm:p-3";
          const label = <span className="text-sm font-bold text-[#14261D] sm:text-base">{obj.owner}</span>;
          const diagram = <ContainerFigure kind="bakul" count={obj.count} revealCount={revealed} spaced embedded />;
          if (!target) return <div key={obj.owner} className={tile + " border-[#E3D9C1]"}>
            <StoryPortrait owner={obj.owner} />{label}{diagram}
          </div>;
          return <button key={obj.owner} type="button" aria-label="Lihat bilangan epal dalam bakul Adam"
            aria-disabled={revealed || undefined} data-suku-cue={introPlaying && guided || undefined}
            onClick={reveal} className={tile +
              " border-[#408160] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5132]" +
              (!revealed ? " cursor-pointer hover:bg-[#EFF7E9]" : "") +
              (introPlaying && guided ? " ring-4 ring-[#F4BF45] ring-offset-2" : "")}>
            <StoryPortrait owner={obj.owner} />{label}{diagram}
            {!revealed && <span className="inline-flex items-center gap-1 rounded-full bg-[#E7F2E4] px-2 py-1 text-xs font-bold text-[#0F5132]">
              <Hand aria-hidden="true" className="size-3 shrink-0" /> Ketik bakul
            </span>}
          </button>;
        })}
      </div>
      {revealed && <p role="status" className="rounded-xl bg-[#E7F2E4] p-3 font-semibold text-[#14261D]">{ZERO_BASKET_REVEAL_TEXT}</p>}
      <Button type="button" variant="outline" className={audioControl} disabled={muted || !hasInstruction}
        onClick={() => {
          unlockSukuPenyuAudio();
          void playSukuPenyuClip(introClip, introText, undefined, manifest);
        }}>
        <Volume2 aria-hidden="true" className="size-4" /> Ulang arahan
      </Button>
    </div>
  );
}

function ReviewedZeroSymbol() {
  return (
    <div className="grid grid-cols-2 items-center gap-3">
      <ContainerFigure kind="bakul" item="epal" count={0} label="Bakul Adam" />
      <div className="rounded-xl bg-emerald-50 p-3 text-center text-emerald-950">
        <strong className="text-5xl leading-none">0</strong>
        <p className="mt-2 font-bold">sifar</p>
        <p className="text-sm">0 biji epal</p>
      </div>
    </div>
  );
}

function PublishedConceptVisual({ index, conceptCard }) {
  if (conceptCard?.visual) return <MathVisualDiagram visual={conceptCard.visual} />;
  const text = String(conceptCard?.text || "").toLowerCase();
  if (index === 0) {
    if (/(kotak|pensel)/.test(text)) {
      return (
        <div className="grid grid-cols-2 gap-3">
          <ContainerFigure kind="kotak" item="pensel" count={2} label="Bekas berisi" />
          <ContainerFigure kind="kotak" item="pensel" count={0} label="Bekas kosong" />
        </div>
      );
    }
    return <img className="h-auto w-full rounded-xl" src={storybook} width="1200" height="800" alt={KENALI_SIFAR_STORY.alt} />;
  }
  if (index === 1) {
    return (
      <div className="grid grid-cols-2 gap-3">
        {KENALI_SIFAR_STORY.objects.map(obj => (
          <ContainerFigure key={obj.owner} kind="bakul" label={obj.owner} count={obj.count} revealCount />
        ))}
      </div>
    );
  }
  if (index === 2) {
    return (
      <div className="rounded-xl bg-[#EEF6EE] p-4 text-center">
        <strong className="text-5xl leading-none text-[#0F5132]">0</strong>
        <p className="mt-2 font-semibold">Sifar: tiada objek</p>
      </div>
    );
  }
  const kind = /kotak/.test(text) ? "kotak" : /pinggan/.test(text) ? "pinggan" : /mangkuk|cawan/.test(text) ? "mangkuk" : "bakul";
  const item = /pensel/.test(text) ? "pensel" : /guli/.test(text) ? "guli" : /biskut/.test(text) ? "biskut" : "epal";
  return (
    <div className="grid grid-cols-2 gap-3">
      <ContainerFigure kind={kind} item={item} count={2} label="Bekas berisi" />
      <ContainerFigure kind={kind} item={item} count={0} label="Bekas kosong (0)" />
    </div>
  );
}

export default function KenaliSifarJourney({ studentName = "Adik", onLessonComplete, isAdminPreview = false, published = null, saveJourney = false, onMap }) {
  const [stage, setStage] = useState(0);
  const [started, setStarted] = useState(false);
  const startedRef = useRef(false);
  const [welcomePlaying, setWelcomePlaying] = useState(false);
  const welcomeControl = useRef(null);
  useEffect(() => () => welcomeControl.current?.cancel(), []);
  const [furthest, setFurthest] = useState(0);
  const [openingAnswer, setOpeningAnswer] = useState(null);
  const [checkedOpening, setCheckedOpening] = useState(false);
  const [clue, setClue] = useState(false);
  const [feedbackMuted, setFeedbackMuted] = useState(false);
  const [touchZero,setTouchZero]=useState(false),[zeroCard,setZeroCard]=useState(false),[zeroHint,setZeroHint]=useState("");
  const [autoNarration, setAutoNarration] = useState(false);
  const [autoPractice, setAutoPractice] = useState(true);
  const feedbackEpoch = useRef(0);
  const cancelCelebration = useRef(null);
  const [feedbackPending, setFeedbackPending] = useState(false);
  const { status: narrationStatus, activeId: narrationId } = useTeacherVoice();
  const answerSpeaking = narrationId?.startsWith("kenali-sifar-pilot-practice-feedback-") && ["playing", "loading"].includes(narrationStatus);
  const celebrationRef = useRef(null);
  const openingSolved = useRef(false);
  const practiceSolved = useRef(false);
  const [concept, setConcept] = useState(0);
  const [terokaDone, setTerokaDone] = useState({});
  const [practiceIndex, setPracticeIndex] = useState(0);
  const [practiceChoice, setPracticeChoice] = useState(null);
  const [practiceDone, setPracticeDone] = useState(false);
  const [flash, setFlash] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const flashAudioEpoch = useRef(0);
  const flashAudioTimer = useRef(null);
  const flashFace = useRef({ index: 0, side: "front" });
  const [round, setRound] = useState("core");
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizChoice, setQuizChoice] = useState(null);
  const [coreIntroDone, setCoreIntroDone] = useState(false);
  const coreIntroPlayed = useRef(false);
  const quizSolved = useRef(false);
  const quizHeadingRef = useRef(null);
  const cardConfetti = useRef(null);
  const [answers, setAnswers] = useState({});
  const solvedCore = useRef({});
  const stored = useRef({stage:0,round:"core",core:[],bonus:[]});
  const sendQueue = useRef(Promise.resolve());
  const active = useRef(true);
  const claimPending = useRef({});
  const [restoring,setRestoring]=useState(saveJourney);
  const [saveNotice,setSaveNotice]=useState("");
  const [settlements,setSettlements]=useState({});
  const [claimError,setClaimError]=useState("");
  useEffect(()=>{active.current=true;return()=>{active.current=false;};},[]);
  const persist=useCallback((next)=>{
    if(!saveJourney||!published?.versionId)return;
    stored.current=next;
    setSaveNotice("Menyimpan kemajuan…");
    const request=sendQueue.current.catch(()=>{}).then(()=>requestZeroJourney(published.versionId,"checkpoint",{checkpoint:next}));
    sendQueue.current=request;
    request.then(()=>{
      if(active.current&&stored.current===next)setSaveNotice("Kemajuan disimpan.");
    },()=>{
      if(active.current&&stored.current===next)setSaveNotice("Kemajuan belum disimpan.");
    });
  },[saveJourney,published?.versionId]);
  const [claimedReward, setClaimedReward] = useState(null);
  const [results, setResults] = useState({});
  const [finished, setFinished] = useState(false);
  const [finishError, setFinishError] = useState(false);
  const finishedRef = useRef(false);
  const headingRef = useRef(null);
  const practiceHeadingRef = useRef(null);
  const practiceFocusPending = useRef(false);
  const moved = useRef(false);
  const questions = round === "core" ? (published?.coreQuestions || ZERO_CORE_QUESTIONS) : (published?.optionalQuestions || ZERO_OPTIONAL_QUESTIONS);
  const practiceCards = published?.practiceCards || ZERO_PRACTICE;
  const flashcards = published?.flashcards || ZERO_FLASHCARDS;
  const conceptCard = published?.concepts?.[concept];
  const workedGuide = useMemo(() => getKenaliSifarWorkedGuide(conceptCard), [conceptCard]);
  const reviewedTeroka = Boolean(published?.terokaRevision);
  const openingText = published?.opening?.text || KENALI_SIFAR_STORY.text;
  const guidedMission = Boolean(published?.opening?.guided);
  const missionGuide = published?.opening?.guide || openingGuide;
  const openingQuestion = published?.opening?.question || KENALI_SIFAR_STORY.question;
  const question = questions[quizIndex];
  const score = results[round];
  const quizCorrect = quizChoice === question?.correct;
  const quizSpeaking = /(?:-quiz-feedback-|-[0-9]-feedback$)/.test(narrationId || "") && ["loading", "playing"].includes(narrationStatus);
  const manifest = published?.sukuAudio;
  useEffect(() => {
    if (feedbackMuted || !manifest || document.hidden) return;
    if (!started) {
      if (stage === 0) void preloadSukuPenyuClip(ZERO_WELCOME_CLIP, manifest);
      return;
    }
    if (stage === 0) void preloadSukuPenyuClip("concept-0", manifest);
    if (stage === 1 && concept < 3) void preloadSukuPenyuClip("concept-" + (concept + 1), manifest);
    if (stage === 1 && concept === 0) void preloadSukuPenyuClip(ZERO_PENCIL_COMPLETE_CLIP, manifest);
    if (stage === 1 && concept === 1) void preloadSukuPenyuClip(ZERO_BASKET_REVEAL_CLIP, manifest);
    if (stage === 3) void preloadSukuPenyuClip(ZERO_CORE_INTRO_CLIP, manifest);
  }, [started, feedbackMuted, stage, concept, manifest]);
  const savedVersionId = published?.versionId;
  useEffect(()=>{
    if(!saveJourney||!savedVersionId)return;
    let current=true;
    requestZeroJourney(savedVersionId,"read").then(data=>{
      if(!current)return;
      const cp=data.checkpoint;
      if(data.completed) setSettlements(p=>({...p,core:{status:"already_completed",xp:0,coins:0}}));
      if(data.bonus_state) setSettlements(p=>({...p,practice:{status:data.bonus_state==="settled"?"already_claimed":"pending_review",coins:0,xp:0}}));
      if(!cp||!Number.isInteger(cp.stage)||cp.stage<0||cp.stage>4)return;
      stored.current=cp;
      startedRef.current=true;
      setStarted(true);
      setStage(cp.stage);
      setFurthest(cp.stage);
      if(cp.stage>0){openingSolved.current=true;setCheckedOpening(true);}
      if(cp.stage>2)setPracticeDone(true);
      const groups={core:published.coreQuestions,practice:published.optionalQuestions};
      const restoredAnswers={}; const restoredScores={};
      for(const part of ["core","practice"]){
        const list=part==="core"?cp.core:cp.bonus;
        if(!Array.isArray(list))continue;
        list.forEach((item,index)=>{
          const q=groups[part]?.[index]; if(!q)return;
          restoredAnswers[q.id]=item.first;
          if(part==="core")solvedCore.current[q.id]=item.solved;
        });
        if(list.length===5)restoredScores[part]=list.filter(item=>item.first===item.solved).length;
      }
      setAnswers(restoredAnswers);
      setResults(restoredScores);
      const section=cp.round==="practice"?"practice":"core";
      setRound(section);
      setQuizIndex(Math.min(4,(section==="core"?cp.core:cp.bonus)?.length??0));
      setCoreIntroDone(cp.stage===4 && (cp.core?.length??0)>0);
      setSaveNotice("Disambung dari kemajuan yang disimpan.");
    },()=>{
      if(current)setSaveNotice("Kemajuan lepas tidak dapat dimuatkan.");
    }).finally(()=>{if(current)setRestoring(false);});
    return()=>{current=false;};
  },[saveJourney,savedVersionId,published]);
  const claim=useCallback(async(part)=>{
    if(!saveJourney||!savedVersionId||settlements[part]||claimPending.current[part])return;
    const records=part==="core"?stored.current.core:stored.current.bonus;
    if(records.length!==5||(part==="practice"&&!settlements.core))return;
    claimPending.current[part]=true;
    setClaimError("");
    try{
      const data=await requestZeroJourney(savedVersionId,part==="core"?"complete":"bonus",{answers:records.map(x=>x.solved)});
      if(!data.reward?.status)throw new Error("Status ganjaran belum disahkan.");
      if(active.current)setSettlements(p=>({...p,[part]:{...data.reward,celebration:data.celebration}}));
    }catch{
      if(active.current)setClaimError(part);
    }finally{claimPending.current[part]=false;}
  },[saveJourney,savedVersionId,settlements]);
  useEffect(()=>{
    if(restoring||!saveJourney)return;
    if(results.core!==undefined&&!settlements.core&&claimError!=="core")void claim("core");
    if(results.practice!==undefined&&settlements.core&&!settlements.practice&&claimError!=="practice")void claim("practice");
  },[claim,claimError,restoring,results,saveJourney,settlements]);
  const recapClip = savedVersionId ? "published-" + savedVersionId + "-recap" : "recap";
  const recapSpeech = published ? published.summary.join(" ") : spokenReveal;
  const quizVoiceClip = !published ? "quiz-fixed-" + question.id :
    "published-" + published.versionId + "-quiz-" + question.sourceIndex;
  const coreIntroUrl = getSavedSukuPenyuUrl(ZERO_CORE_INTRO_CLIP, manifest);
  const coreIntroPending = stage === 4 && round === "core" && quizIndex === 0 &&
    quizChoice === null && score === undefined && !finished && !coreIntroDone && Boolean(coreIntroUrl);
  useEffect(() => {
    if (!coreIntroPending) return;
    if (!autoNarration || feedbackMuted || coreIntroPlayed.current) {
      setCoreIntroDone(true);
      return;
    }
    let active = true;
    let requested = false;
    let timeout;
    const complete = () => {
      if (!active) return;
      active = false;
      window.clearTimeout(timeout);
      setCoreIntroDone(true);
    };
    const playIntro = () => {
      if (!active || requested || document.hidden) return;
      requested = true;
      void preloadSukuPenyuClip("quiz-" + question.sourceIndex, manifest);
      timeout = window.setTimeout(() => {
        if (getTeacherVoiceState().activeId === "kenali-sifar-pilot-" + ZERO_CORE_INTRO_CLIP) stopTeacherVoice();
        complete();
      }, 18000);
      void playSukuPenyuClip(ZERO_CORE_INTRO_CLIP, ZERO_CORE_INTRO_TEXT, {
        onPlaying: () => { if (active) coreIntroPlayed.current = true; },
        onEnded: complete,
        onError: complete,
      }, manifest).then(result => { if (result !== "playing") complete(); }, complete);
    };
    document.addEventListener("visibilitychange", playIntro);
    playIntro();
    return () => {
      active = false;
      window.clearTimeout(timeout);
      document.removeEventListener("visibilitychange", playIntro);
    };
  }, [coreIntroPending, autoNarration, feedbackMuted, manifest, question.sourceIndex]);
  const answeredScore = scoreZeroRound(questions, answers);
  const practice = practiceCards[practiceIndex];
  const quantitativePractice = practice.answerType === "quantity";
  const expectedPracticeAnswer = quantitativePractice ? String(practice.count) : practice.count === 0 ? "empty" : "full";
  const correctPractice = practiceChoice === expectedPracticeAnswer;
  const canMovePastConcept = mayContinueZeroTeroka(concept, terokaDone, published?.accessible);
  const markTeroka = (done = true) => setTerokaDone(previous =>
    previous[concept] === done ? previous : { ...previous, [concept]: done });
  const canContinue = [checkedOpening && !clue, concept === 3 && canMovePastConcept, practiceDone, true, false][stage];

  // Clear the old burst before the next card is painted, including a manual skip.
  useLayoutEffect(() => () => cardConfetti.current?.reset(), [
    stage, concept, practiceIndex, practiceDone, flash, round, quizIndex, score, finished,
  ]);

  useEffect(() => {
    if (moved.current) {
      headingRef.current?.focus({ preventScroll: true });
      headingRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
    }
    return () => {
      feedbackEpoch.current++;
      cancelCelebration.current?.();
      stopTeacherVoice();
    };
  }, [stage]);

  useEffect(() => {
    if (stage !== 3 || feedbackMuted || !autoNarration) return;
    const turn = ++flashAudioEpoch.current;
    const intro = window.setTimeout(async () => {
      if (document.hidden || turn !== flashAudioEpoch.current) return;
      let followed = false;
      const speakCurrentFace = () => {
        if (followed || document.hidden || turn !== flashAudioEpoch.current || !savedVersionId) return;
        followed = true;
        const { index, side } = flashFace.current;
        void playSukuPenyuClip("published-" + savedVersionId + "-flash-" + index + "-" + side, "", undefined, manifest);
      };
      const result = await playSukuPenyuClip(recapClip, recapSpeech, { onEnded: speakCurrentFace, onError: speakCurrentFace }, manifest);
      if (result === "unavailable") speakCurrentFace();
    }, 0);
    return () => {
      flashAudioEpoch.current++;
      window.clearTimeout(intro);
      window.clearTimeout(flashAudioTimer.current);
    };
  }, [stage, feedbackMuted, autoNarration, recapClip, recapSpeech, savedVersionId, manifest]);

  const showFlashFace = (index, side, afterFlip = false) => {
    flashFace.current = { index, side };
    setFlash(index);
    setFlipped(side === "back");
    const turn = ++flashAudioEpoch.current;
    window.clearTimeout(flashAudioTimer.current);
    if (feedbackMuted || !savedVersionId) return;
    stopTeacherVoice();
    unlockSukuPenyuAudio();
    const speak = () => {
      if (!document.hidden && turn === flashAudioEpoch.current) {
        void playSukuPenyuClip("published-" + savedVersionId + "-flash-" + index + "-" + side, "", undefined, manifest);
      }
    };
    // The back face first becomes visible halfway through the 500ms rotation.
    if (afterFlip && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      flashAudioTimer.current = window.setTimeout(speak, 250);
    } else speak();
  };

  useEffect(() => {
    if (stage !== 2 || !practiceFocusPending.current) return;
    practiceFocusPending.current = false;
    practiceHeadingRef.current?.focus({ preventScroll: true });
  }, [stage, practiceIndex, practiceDone]);

  useEffect(() => {
    if (stage !== 2 || !autoPractice || !correctPractice || practiceDone || feedbackPending || answerSpeaking) return;
    // Give the learner time to read the explanation and hear the celebration.
    const timer = window.setTimeout(() => {
      if (document.hidden) return;
      practiceFocusPending.current = true;
      if (practiceIndex === practiceCards.length - 1) setPracticeDone(true);
      else {
        practiceSolved.current = false;
        setPracticeChoice(null);
        setPracticeIndex(practiceIndex + 1);
      }
    }, PRACTICE_ADVANCE_DELAY);
    return () => window.clearTimeout(timer);
  }, [stage, autoPractice, correctPractice, practiceDone, practiceIndex, practiceCards.length, feedbackPending, answerSpeaking]);

  const signalAnswer = (correct, clip, text) => {
    if (correct) {
      // Same confetti engine and palette as StudyQuest's end-of-lesson celebration.
      // One short burst is enough for a single correct answer.
      try {
        cardConfetti.current ??= confetti.create(undefined, { resize: true, disableForReducedMotion: true });
        void cardConfetti.current({
          particleCount: 45,
          spread: 88,
          startVelocity: 36,
          ticks: 52,
          scalar: 0.92,
          origin: { x: 0.5, y: 0.7 },
          colors: ["#fbbf24", "#f97316", "#ec4899", "#8b5cf6", "#22c55e", "#3b82f6"],
          disableForReducedMotion: true,
          zIndex: 80,
        });
      } catch {
        // The written confirmation still appears.
      }
    }
    stopTeacherVoice();
    cancelCelebration.current?.();
    celebrationRef.current?.pause();
    const epoch = ++feedbackEpoch.current;
    if (feedbackMuted) return;
    unlockSukuPenyuAudio();
    setAutoNarration(true);
    setFeedbackPending(true);
    const startVoice = () => {
      if (epoch !== feedbackEpoch.current) return;
      void playSukuPenyuClip(clip, text, undefined, manifest).finally(() => {
        if (epoch === feedbackEpoch.current) setFeedbackPending(false);
      });
    };
    if (correct) cancelCelebration.current = playCelebrationBeforeVoice(celebrationRef.current, startVoice);
    else startVoice();
  };

  const goTo = (next) => {
    if (next < 0 || next >= ZERO_STAGES.length || next === stage) return;
    feedbackEpoch.current++;
    cancelCelebration.current?.();
    celebrationRef.current?.pause();
    setFeedbackPending(false);
    stopTeacherVoice();
    moved.current = true;
    setStage(next);
  };
  const advance = () => {
    if (!canContinue) return;
    setFurthest(prev => Math.max(prev, stage + 1));
    if(saveJourney&&stage+1>stored.current.stage)persist({...stored.current,stage:stage+1});
    goTo(stage + 1);
  };
  const speakOpening = () => {
    void playSukuPenyuClip(guidedMission ? "published-" + savedVersionId + "-mission-r2" : "mission", "Hai, adik! " + missionGuide + " " + openingText + " " + openingQuestion, undefined, manifest);
  };
  const startJourney = () => {
    if (startedRef.current) return;
    startedRef.current = true;
    const openMission = (withAudio) => {
      if (withAudio) {
        speakOpening();
        setAutoNarration(true);
      }
      setStarted(true);
      headingRef.current?.focus({ preventScroll: true });
    };
    if (feedbackMuted) { openMission(false); return; }
    unlockSukuPenyuAudio();
    if (!getSavedSukuPenyuUrl(ZERO_WELCOME_CLIP, manifest)) { openMission(true); return; }
    setWelcomePlaying(true);
    if (guidedMission) void preloadSukuPenyuClip("mission-r2", manifest);
    let active = true;
    let timer;
    const cancel = () => {
      if (!active) return false;
      active = false;
      window.clearTimeout(timer);
      welcomeControl.current = null;
      return true;
    };
    const finishWelcome = (withAudio) => {
      if (!cancel()) return;
      setWelcomePlaying(false);
      openMission(withAudio);
    };
    welcomeControl.current = { cancel, finish: finishWelcome };
    timer = window.setTimeout(() => finishWelcome(true), 12000);
    const next = () => finishWelcome(true);
    void playSukuPenyuClip(ZERO_WELCOME_CLIP, "", { onEnded: next, onError: next }, manifest)
      .then(result => { if (result !== "playing") next(); }, next);
  };
  const chooseOpening = (value) => {
    if (!startedRef.current || openingSolved.current) return;
    const correct = value === 0;
    setOpeningAnswer(value);
    setClue(!correct);
    if (correct) {
      openingSolved.current = true;
      setCheckedOpening(true);
    }
    signalAnswer(correct, correct ? "mission-result" : "mission-retry", correct ? spokenReveal : "Cuba lagi. Lihat bakul Adam di sebelah kanan.");
  };
  const choosePractice = (value) => {
    if (practiceSolved.current || practiceDone) return;
    const correct = value === expectedPracticeAnswer;
    if (correct) practiceSolved.current = true;
    setPracticeChoice(value);
    const clip = !correct ? "retry" : practice.count === 0 ? "empty" : "full";
    const feedback = !correct ? "Cuba lagi. Perhatikan sama ada bekas itu berisi atau kosong." : practice.count === 0 ? "Betul. Bekas masih ada, tetapi tiada isi. Bilangannya sifar." : "Betul. Bekas ini ada isi, jadi bilangannya bukan sifar.";
    signalAnswer(correct, "practice-feedback-" + clip, feedback);
  };
  const chooseQuiz = index => {
    if (quizSolved.current || score !== undefined || finishedRef.current) return;
    const correct = index === question.correct;
    if (coreIntroPending) setCoreIntroDone(true);
    if (correct) {
      quizSolved.current = true;
      if (round === "core") solvedCore.current[question.id] = index;
      if(saveJourney){
        const key=round==="core"?"core":"bonus";
        const entries=stored.current[key];
        if(quizIndex===entries.length)persist({...stored.current,stage:4,round,[key]:[...entries,{first:answers[question.id]??index,solved:index}]});
      }
    }
    setAnswers(prev => recordZeroFirstAnswer(prev, question.id, index));
    setQuizChoice(index);
    const savedFeedback = published && manifest?.["quiz-" + question.sourceIndex + "-feedback"]
      ? "published-" + published.versionId + "-quiz-" + question.sourceIndex + "-feedback" : "quiz-feedback-correct";
    const hint = published?.accessible ? quizVoiceClip + "-hint" : "quiz-feedback-retry";
    signalAnswer(correct, correct ? savedFeedback : hint, correct ? "Bagus! Jawapan kamu betul." : zeroQuizHint(question));
  };

  useEffect(() => {
    if (stage === 4 && score === undefined) quizHeadingRef.current?.focus({ preventScroll: true });
  }, [stage, quizIndex, round, score]);

  useEffect(() => {
    if (stage !== 4 || score !== undefined || !quizCorrect || feedbackPending || quizSpeaking || finished) return;
    let timer;
    const advanceAfterCue = () => {
      window.clearTimeout(timer);
      if (document.hidden) return;
      timer = window.setTimeout(() => {
        if (document.hidden) return;
        if (quizIndex + 1 < questions.length) {
          quizSolved.current = false;
          setQuizChoice(null);
          setQuizIndex(quizIndex + 1);
          return;
        }
        if (answeredScore === null) return;
        setResults(prev => ({ ...prev, [round]: answeredScore }));
        // This practice journey already teaches through Suku's hints and review.
        // Do not open the generic tutor on a first-attempt mistake: its contract
        // expects a misconception code, not a question payload.
      }, QUIZ_FEEDBACK_DELAY);
    };
    advanceAfterCue();
    document.addEventListener("visibilitychange", advanceAfterCue);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", advanceAfterCue);
    };
  }, [stage, score, quizCorrect, feedbackPending, quizSpeaking, finished, quizIndex,
    questions.length, answeredScore, round]);
  const finish = async () => {
    if(saveJourney){if(settlements.core)setFinished(true); return;}
    const coreAnswers = (published?.coreQuestions || ZERO_CORE_QUESTIONS).map((q, idx) => ({
      question_index: Number.isInteger(q.sourceIndex) ? q.sourceIndex : idx,
      option_index: answers[q.id],
    }));
    const result = buildZeroReinforcementResult(results.core, coreAnswers);
    if (!result || finishedRef.current) return;
    if (isAdminPreview) {
      finishedRef.current = true;
      setFinished(true);
      setFinishError(false);
      onLessonComplete?.({ ...result, isAdminPreview: true });
      return;
    }
    finishedRef.current = true;
    setFinishError(false);
    try {
      const verifiedCoreAnswers = (published?.coreQuestions || ZERO_CORE_QUESTIONS)
        .map(q => solvedCore.current[q.id]);
      const reward = await onLessonComplete?.({ ...result, verifiedCoreAnswers });
      setClaimedReward(reward ?? null);
      setFinished(true);
    } catch {
      finishedRef.current = false;
      setFinished(false);
      setFinishError(true);
    }
  };
  const showRound = (next) => {
    if(saveJourney&&next==="practice"){
      if(!settlements.core)return;
      persist({...stored.current,stage:4,round:"practice"});
    }
    stopTeacherVoice();
    quizSolved.current = false;
    setQuizChoice(null);
    setRound(next);
    setQuizIndex(0);
  };

  if(restoring)return <p role="status" className={card}>Membuka kemajuan terakhir…</p>;
  return (
    <SukuSavedAudio.Provider value={manifest}>
    <div className={"mx-auto w-full max-w-2xl space-y-4 " + ink}>
      <audio ref={celebrationRef} src={celebrationSound} preload="auto" aria-hidden="true" />
      <header className={card + " space-y-3"}
        data-preview-audio-status={isAdminPreview ? narrationStatus : undefined}
        data-preview-audio-clip={isAdminPreview ? narrationId : undefined}>
        <div className="flex items-center justify-between gap-3"><div className="min-w-0"><p className="text-sm font-semibold text-[#0F5132]">Matematik Tahun 1 · Pengembaraan 5 tahap</p>
        <h2 ref={headingRef} tabIndex={-1} className="scroll-mt-28 text-2xl font-bold outline-none">Kenali Sifar: {ZERO_STAGES[stage]}</h2>
        </div><SukuVoiceToggle enabled={!feedbackMuted} onToggle={() => {
              if (feedbackMuted) {
                unlockSukuPenyuAudio();
                if (started && stage === 0 && openingAnswer === null) speakOpening();
              } else {
                feedbackEpoch.current++;
                cancelCelebration.current?.();
                celebrationRef.current?.pause();
                setFeedbackPending(false);
                stopTeacherVoice();
                welcomeControl.current?.finish(false);
              }
              setFeedbackMuted(!feedbackMuted);
              setAutoNarration(started && feedbackMuted);
            }}/></div>
        {isAdminPreview && (
          <p className="text-sm text-[#405A4D]">
            Pratonton Draf Sebenar (baca sahaja) · Memaparkan teks, {flashcards.length} kad imbas dan {(published?.coreQuestions || ZERO_CORE_QUESTIONS).length + (published?.optionalQuestions || ZERO_OPTIONAL_QUESTIONS).length} soalan daripada draf ini. Tiada kemajuan disimpan.
          </p>
        )}
        <SukuTrail stage={stage} furthest={furthest} onGoTo={goTo} />
      </header>

      {stage === 0 && !started && <section aria-labelledby="kenali-sifar-welcome" className={card + " space-y-4"}>
        <div className="flex items-center gap-3">
          <img src={sukuPenyu} width="64" height="64" alt="" className="size-16 shrink-0 rounded-2xl object-cover" />
          <div>
            <p className="text-sm font-semibold text-[#0F5132]">Suku Penyu</p>
            <h3 id="kenali-sifar-welcome" className="text-xl font-bold">{ZERO_WELCOME_TITLE}</h3>
          </div>
        </div>
        <MissionPersonalGreeting/>
        <p>{missionInvitation(ZERO_WELCOME_CUE)}</p>
        <Button type="button" className={primary} onClick={startJourney} disabled={welcomePlaying}>Mula pengembaraan</Button>
        {welcomePlaying && <p role="status" className="text-sm text-[#405A4D]">Suku Penyu sedang bercerita.</p>}
      </section>}

      {stage === 0 && started && <>
        <img className="block h-auto w-full rounded-2xl" src={storybook} width="1200" height="800"
          alt="Dua bakul di atas meja. Di kiri, bakul Aina dengan lima epal merah. Di kanan, dasar anyaman bakul Adam kelihatan." />
        <Guide title="Misi di beranda"
          cue={missionGuide + " " + openingText}>
          {published?.objective && <p className="rounded-xl bg-[#F4F6F0] p-3 text-sm"><strong>Matlamat hari ini:</strong> {published.objective}</p>}
          <p className="text-lg font-bold">{openingQuestion}</p>
          {!checkedOpening && <div className="grid grid-cols-3 gap-2" role="group" aria-label={openingQuestion}>
            {(guidedMission ? [1,0] : [1,0,5]).map(value => <Option key={value} label={guidedMission ? (value ? "Ada epal" : "Tiada epal") : String(value)} selected={openingAnswer === value} onClick={() => chooseOpening(value)} />)}
          </div>}
          {clue && <p role="status" className="rounded-xl bg-[#FFF1D8] p-3">Cuba lagi. Lihat bakul Adam di sebelah kanan. Ada epal di dalamnya?</p>}
          {checkedOpening && <div className="space-y-3 rounded-xl bg-[#EEF6EE] p-3">
            <p role="status" className="flex items-start gap-2">
              <Sparkles aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-[#85520C] motion-safe:animate-[bounce_0.55s_ease-out_1]" />
              <span><strong>Betul!</strong> {reveal}</span>
            </p>
            <div className="grid grid-cols-2 gap-2">{KENALI_SIFAR_STORY.objects.map(obj => <ContainerFigure key={obj.owner} kind="bakul" label={obj.owner} count={obj.count} revealCount />)}</div>
          </div>}
        </Guide>
      </>}

      {stage === 1 && conceptCard && <Guide title={conceptCard.title} clip={"published-" + published.versionId + "-concept-" + concept}
        autoSpeak={autoNarration && !(reviewedTeroka && concept === 1)} cue={conceptCard.text}>
        {(reviewedTeroka && concept === 0) || isPencilBoxCard(concept, conceptCard) ? (
          <PencilBoxActivity key={published.versionId + "-concrete-pencils"} reviewed={reviewedTeroka} showExample={published.accessible}
            onReset={() => {
              markTeroka(false);
              if (["practice-feedback-empty", ZERO_PENCIL_COMPLETE_CLIP].some(key =>
                getTeacherVoiceState().activeId === "kenali-sifar-pilot-" + key)) stopTeacherVoice();
            }}
            onEmpty={() => {
              markTeroka();
              if (feedbackMuted) return;
              unlockSukuPenyuAudio();
              const clip = manifest?.[ZERO_PENCIL_COMPLETE_CLIP] ? ZERO_PENCIL_COMPLETE_CLIP : "practice-feedback-empty";
              void playSukuPenyuClip(clip, "", undefined, manifest);
            }} />
        ) : reviewedTeroka && concept === 1 ? <ReviewedBasketComparison
          introClip={"published-" + published.versionId + "-concept-1"} introText={conceptCard.text}
          autoSpeak={autoNarration} muted={feedbackMuted} onReveal={() => {
          markTeroka();
          if (feedbackMuted || !getSavedSukuPenyuUrl(ZERO_BASKET_REVEAL_CLIP, manifest)) return;
          unlockSukuPenyuAudio();
          void playSukuPenyuClip(ZERO_BASKET_REVEAL_CLIP, "", undefined, manifest);
        }} /> :
          reviewedTeroka && concept === 2 ? <ReviewedZeroSymbol /> :
          reviewedTeroka && concept === 3 ? <EmptyBowlCheck key={published.versionId}
            figure={<ContainerFigure kind="mangkuk" item="guli" count={0} label="Mangkuk" />}
            showExample={published.accessible} onReveal={() => { markTeroka(); if (!feedbackMuted) unlockSukuPenyuAudio(); }}>
            {workedGuide && <WorkedGuide guide={workedGuide} muted={feedbackMuted} versionId={published.versionId} inline />}
          </EmptyBowlCheck> : <PublishedConceptVisual index={concept} conceptCard={conceptCard} />}
        {workedGuide && !reviewedTeroka && <WorkedGuide key={published.versionId + "-" + concept} guide={workedGuide} muted={feedbackMuted} versionId={published.versionId} />}
        {concept < 3 && <Button type="button" className={primary} disabled={!canMovePastConcept} onClick={() => { if (!canMovePastConcept) return; stopTeacherVoice(); setConcept(concept + 1); }}>Seterusnya</Button>}
      </Guide>}
      {stage === 1 && !published && <Guide title={["1. Lihat bekas", "2. Lihat rajah", "3. Kenali simbol", "Contoh baharu: Kotak pensel"][concept]}
        clip={"concept-" + concept} autoSpeak={autoNarration}
        cue={[
          "Aina dan Adam masing-masing ada satu bakul. Jika ada bekas di rumah, lihat satu bekas berisi dan satu lagi tanpa isi.",
          "Ini rajah bakul yang sama: lima epal untuk Aina dan tiada epal untuk Adam. Bakul Adam masih ada.",
          "Apabila tiada epal di dalam bakul, bilangan epal ialah 0. Kita sebut sifar.",
          "Lihat dua kotak ini. Kotak manakah yang tidak berisi pensel?",
        ][concept]}>
        {concept === 0 && <img className="h-auto w-full rounded-xl" src={storybook} width="1200" height="800" alt="Dua bakul di beranda; bakul Aina berisi epal dan bakul Adam kosong." />}
        {concept === 1 && <div className="grid grid-cols-2 gap-3">{KENALI_SIFAR_STORY.objects.map(obj => <ContainerFigure key={obj.owner} kind="bakul" label={obj.owner} count={obj.count} revealCount />)}</div>}
        {concept === 2 && <div className="rounded-xl bg-[#EEF6EE] p-4 text-center"><strong className="text-5xl leading-none text-[#0F5132]">0</strong><p className="mt-2 font-semibold">Sifar: tiada objek</p></div>}
        {concept < 3 && <Button type="button" className={primary} onClick={() => { stopTeacherVoice(); setConcept(concept + 1); }}>Seterusnya</Button>}
        {concept === 3 && <>
          <div className="grid grid-cols-2 gap-3"><ContainerFigure kind="kotak" item="pensel" count={4} label="Kotak A" /><ContainerFigure kind="kotak" item="pensel" label="Kotak B" /></div>
          <WorkedGuide guide={ZERO_PENCIL_GUIDE} muted={feedbackMuted} />
          <details className="rounded-xl border border-[#DCE5DF] p-3">
            <summary className="cursor-pointer font-semibold">Cuba dengan pensel sebenar</summary>
            <p className="mt-2">Masukkan dua pensel ke dalam kotak. Keluarkan kedua-duanya satu demi satu. Berapa batang pensel yang tinggal? Tunjuk kotak itu dan sebut bilangannya.</p>
          </details>
        </>}
      </Guide>}

      {stage===2&&!touchZero&&<section className={card+" space-y-3"} aria-label="Cuba cari kotak kosong">
        <h3 className="text-xl font-bold">Cari kotak kosong</h3>
        <NumberTouchPrompt name="zero" enabled={!feedbackMuted}/>
        <div className="grid grid-cols-2 gap-2" aria-label="Dua kotak pensel">{[6,0].map((n,i)=><button type="button" className={numberTouchTile} key={n} aria-pressed={n===0&&zeroCard} aria-label={"Kotak "+(i+1)+(n?", ada pensel":", kosong")} disabled={zeroCard} onClick={()=>{if(n===0){setZeroCard(true);setZeroHint("");}else setZeroHint("Kotak ini ada pensel. Lihat kotak satu lagi.");}}><ContainerFigure kind="kotak" item="pensel" count={n} label={"Kotak "+(i+1)}/></button>)}</div>
        {zeroCard&&<div className="grid grid-cols-3 gap-2" aria-label="Pilih bilangan pensel">{[2,6,0].map(n=><button type="button" className={numberTouchTile} key={n} onClick={()=>{if(!n){setTouchZero(true);setZeroHint("");}else setZeroHint("Lihat kotak kosong. Tiada satu pensel pun di situ.");}}>{n}</button>)}</div>}
        {zeroHint&&<p role="status">{zeroHint}</p>}
      </section>}
      {stage === 2 && touchZero && <Guide title={quantitativePractice ? "Pilih nombor" : "Cari isi bekas"} clip={quantitativePractice ? "practice-number" : "practice"} autoSpeak={autoNarration && !practiceDone && practiceChoice === null}
        cue={quantitativePractice ? "Lihat mangkuk. Berapa biji epal di dalamnya? Ketik satu nombor." : practice.showIllustration === false ? "Baca kad. Tekan Ada isi atau Tiada isi." : "Lihat gambar. Tekan Ada isi atau Tiada isi."}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p ref={practiceHeadingRef} tabIndex={-1} className="whitespace-nowrap text-sm font-semibold">
            {practiceDone ? "Latihan selesai" : "Kad " + (practiceIndex + 1) + " daripada " + practiceCards.length}
          </p>
          {!practiceDone && <Button type="button" variant="outline" aria-pressed={autoPractice}
            className={audioControl} aria-label="Teruskan kad latihan secara automatik" onClick={() => setAutoPractice(prev => !prev)}>
            Auto-maju: {autoPractice ? "hidup" : "mati"}
          </Button>}
        </div>
        {practice.showIllustration === false ? <p className="rounded-xl bg-[#F7F5EE] p-4 text-center font-bold">{practice.title}</p> : <ContainerFigure kind={practice.container} count={practice.count} item={practice.item} label={published ? undefined : practice.title} />}
        {quantitativePractice ? <>
          <div className="grid grid-cols-3 gap-2" role="group" aria-label="Pilih bilangan epal dalam mangkuk">
            {["2", "0", "1"].map(value => <Option key={value} label={value} selected={practiceChoice === value}
              disabled={practiceDone || correctPractice} onClick={() => choosePractice(value)} />)}
          </div>
        </> : <div className="grid grid-cols-2 gap-2">
          <Option label="Ada isi" selected={practiceChoice === "full"} disabled={practiceDone || correctPractice} onClick={() => choosePractice("full")} />
          <Option label="Tiada isi" selected={practiceChoice === "empty"} disabled={practiceDone || correctPractice} onClick={() => choosePractice("empty")} />
        </div>}
        {practiceChoice !== null && <p role="status" className={"rounded-xl p-3 " + (correctPractice ? "bg-[#EEF6EE]" : "bg-[#FFF1D8]")}>
          {correctPractice && <Sparkles aria-hidden="true" className="mr-2 inline h-4 w-4 text-[#85520C] motion-safe:animate-[bounce_0.55s_ease-out_1]" />}
          {correctPractice ? (practice.count === 0 ? (practice.showIllustration === false ? "Betul. Bekas masih ada, tetapi tiada isi." : "Betul. " + practice.container[0].toUpperCase() + practice.container.slice(1) + " masih ada. Tiada " + practice.item + " di dalamnya.") : (practice.showIllustration === false ? "Betul. Ada isi." : "Betul. Bekas ini ada " + practice.item + ".")) : "Cuba lagi. Perhatikan apa yang ada di dalam bekas."}
        </p>}
        {correctPractice && !practiceDone && <Button type="button" className={primary} onClick={() => {
          feedbackEpoch.current++;
          cancelCelebration.current?.();
          celebrationRef.current?.pause();
          setFeedbackPending(false);
          stopTeacherVoice();
          practiceFocusPending.current = true;
          if (practiceIndex === practiceCards.length - 1) setPracticeDone(true);
          else { practiceSolved.current = false; setPracticeIndex(practiceIndex + 1); setPracticeChoice(null); }
        }}>{practiceIndex === practiceCards.length - 1 ? "Selesai latihan" : "Kad seterusnya"}</Button>}
      </Guide>}

      {stage === 3 && <>
        <Guide title="Ingat: bekas dan isi" cue={published ? recapSpeech : reveal}>
          <ContainerFigure kind="bakul" label="Bakul masih ada" revealCount />
        </Guide>
        <section className={card + " space-y-3"}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xl font-bold">Kad imbas: {flashcards[flash].title}</h3>
            <span>Kad {flash + 1} / {flashcards.length}</span>
          </div>
          <button type="button" aria-pressed={flipped}
            aria-label={flipped ? "Jawapan: " + flashcards[flash].answer + " Ketik untuk lihat soalan." : flashcards[flash].prompt + " Ketik kad untuk semak jawapan."}
            onClick={() => showFlashFace(flash, flipped ? "front" : "back", true)}
            className="block w-full rounded-2xl text-left outline-offset-4 focus-visible:outline-2 focus-visible:outline-[#0F5132]"
            style={{ perspective: "1000px" }}>
            <span className="grid transition-transform duration-500 ease-in-out motion-reduce:transition-none"
              style={{ transformStyle: "preserve-3d", transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}>
              <span aria-hidden={flipped} className="col-start-1 row-start-1 flex flex-col items-center justify-center gap-3 rounded-2xl border border-[#CEDFD2] bg-[#FFFDF6] p-4"
                style={{ backfaceVisibility: "hidden" }}>
                {flashcards[flash].visual?.type === "zero_container" ? <ContainerFigure kind={flashcards[flash].visual.container} count={flashcards[flash].visual.count} item={flashcards[flash].visual.item} embedded spaced /> : published ? <strong className="text-xl text-[#0F5132]">{flashcards[flash].symbol}</strong> : <ContainerFigure kind={flashcards[flash].visual} item={flash === 1 ? "pensel" : "epal"} embedded />}
                <span className="text-center text-lg font-bold">{flashcards[flash].prompt}</span>
                <span className="inline-flex items-center gap-2 rounded-full bg-[#EAF2E8] px-3 py-2 text-sm font-semibold text-[#0F5132]"><RotateCcw className="size-4" aria-hidden="true" /> Ketik kad untuk lihat jawapan</span>
              </span>
              <span aria-hidden={!flipped} className="col-start-1 row-start-1 flex flex-col items-center justify-center gap-3 rounded-2xl border border-[#A9CFB7] bg-[#E6F7E9] p-6 text-center"
                style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
                <Sparkles className="size-7 text-[#0F5132]" aria-hidden="true" />
                <span className="text-sm font-bold text-[#0F5132]">Jawapan Suku Penyu</span>
                <span className="text-xl font-bold">{flashcards[flash].answer}</span>
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F5132]"><RotateCcw className="size-4" aria-hidden="true" /> Ketik untuk kembali</span>
              </span>
            </span>
          </button>
          <div className="flex flex-wrap gap-2">{flashcards.map((entry, index) =>
            <Button key={entry.title} type="button" variant="outline" aria-pressed={flash === index} onClick={() => showFlashFace(index, "front", index === flash && flipped)}>{entry.title}</Button>
          )}</div>
        </section>
      </>}

      {stage === 4 && <>
        <Guide title={round === "core" ? "Pengukuhan: " + questions.length + " soalan" : "Laluan Rahsia: " + questions.length + " soalan bonus"}
          cue={round === "core" ? ZERO_CORE_INTRO_TEXT : ZERO_ROUND_GUIDES[round]} />
        {score === undefined && !finished && <section className={card + " space-y-3"}>
          <p className="text-sm font-semibold">Soalan {quizIndex + 1} daripada {questions.length}</p>
          <h3 ref={quizHeadingRef} tabIndex={-1} className="text-lg font-bold">{question.prompt}</h3>
          {published?.accessible && <Button type="button" variant="outline" className={audioControl}
            disabled={feedbackMuted || coreIntroPending || quizCorrect || !getSavedSukuPenyuUrl(quizVoiceClip, manifest)}
            onClick={() => {
              unlockSukuPenyuAudio();
              void playSukuPenyuClip(quizVoiceClip, zeroQuizVoiceText(question.prompt, question.choices), undefined, manifest);
            }}>
            <Volume2 aria-hidden="true" className="size-4" /> Ulang soalan
          </Button>}
          {autoNarration && !coreIntroPending && quizChoice === null && quizVoiceClip && <SukuAuto key={quizVoiceClip} clip={quizVoiceClip}
            text={zeroQuizVoiceText(question.prompt, question.choices)} />}
          {question.visual?.type === "zero_container" ? <ContainerFigure kind={question.visual.container} count={question.visual.count} item={question.visual.item} spaced /> : published ? (question.visual && <MathVisualDiagram visual={question.visual} />) : <QuizVisual kind={question.picture} />}
          <ZeroQuizChoices key={quizVoiceClip} question={question} clip={quizVoiceClip} manifest={manifest}
            choice={quizChoice} correct={quizCorrect} onChoose={chooseQuiz} sound={!feedbackMuted&&!coreIntroPending}/>
          {quizChoice !== null && <p role="status" className={"rounded-xl p-3 " + (quizCorrect ? "bg-[#E6F7E9]" : "bg-[#FFF1D8]")}>
            {quizCorrect ? (published?.accessible ? "Bagus! " : "Betul! ") + question.feedback : zeroQuizHint(question)}
          </p>}
          {round === "practice" && <Button type="button" variant="outline" className={audioControl} onClick={finish}>Tamat tanpa habiskan bonus</Button>}
        </section>}
        {score !== undefined && <section className={card + " space-y-3"}>
          <h3 className="flex items-center gap-2 text-xl font-bold"><CheckCircle2 className="size-6 text-[#0F5132]" />{round === "core" ? "Pengukuhan selesai" : "Laluan Rahsia selesai"}</h3>
          {round==="core"&&(!saveJourney||settlements.core)&&<SukuMissionSuccess mission="zero"
            audioEnabled={!feedbackMuted} reward={results.practice===undefined?(isAdminPreview?previewMissionAward("zero"):settlements.core):null} previewReward={isAdminPreview}
            onMap={saveJourney&&onMap?onMap:finish} onBonus={!finished?()=>showRound("practice"):undefined}/> }
          <p role="status">{score} daripada {questions.length} betul pada cubaan pertama.</p>
          <p className="text-sm text-[#405A4D]">{round === "core" ? "Maklum balas latihan sahaja. Tiada penilaian TP." : "Bonus tidak mengubah hasil Pengukuhan."}</p>
          {saveJourney && (settlements[round]
            ? round!=="core"&&<SubtopicRewardNotice audioEnabled={!feedbackMuted} reward={settlements[round]}/>
            : <p role="status" className="font-semibold text-[#0F5132]">{claimError===round?"Ganjaran belum disimpan.":"Menyimpan ganjaran…"}</p>)}
          {saveJourney&&claimError===round&&<Button type="button" variant="outline" onClick={()=>claim(round)}>Cuba simpan semula</Button>}
          <ol className="space-y-2">{questions.map(q => <li key={q.id} className="rounded-xl bg-[#F4F6F0] p-3">
            <p className="font-semibold">{q.prompt}</p>
            <p>{answers[q.id] === q.correct ? "Betul. " : "Jawapan yang betul: " + q.choices[q.correct] + ". "}{q.feedback}</p>
          </li>)}</ol>
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            {round!=="core"&&results.core !== undefined && !finished && <Button type="button" className={primary} disabled={saveJourney&&!settlements.core} onClick={saveJourney&&onMap?onMap:finish}>{saveJourney&&onMap?"Kembali ke peta":"Tamatkan pengembaraan"}</Button>}
            {!finished&&round!=="core"&&<Button type="button" variant="outline" onClick={() => showRound("core")}>Lihat semula hasil pengukuhan</Button>}
          </div>
        </section>}
        {finishError && <p role="alert">Belum dapat menamatkan pengembaraan. Cuba lagi.</p>}
        {finished && <p role="status" className={card + " flex gap-2 text-[#0F5132]"}>
          <Sparkles className="size-5 shrink-0" />
          <span>Tahniah, {studentName}! Pengembaraan selesai.
          {claimedReward?.status === "awarded" && <strong> +{claimedReward.xp} XP · +{claimedReward.coins} syiling</strong>}
          {claimedReward?.status === "pending_review" && <> Kemajuan disimpan. Ganjaran belum disahkan.</>}</span>
        </p>}
      </>}

      <footer className="space-y-2 pb-3">
        {saveJourney&&saveNotice&&<p role="status" className="text-sm text-[#405A4D]">{saveNotice}</p>}
        {saveJourney&&onMap&&started&&score===undefined&&
          <Button type="button" variant="outline" disabled={saveNotice==="Menyimpan kemajuan…"} onClick={onMap}>Berhenti dan kembali ke peta</Button>}
        {saveJourney&&saveNotice==="Kemajuan belum disimpan."&&
          <Button type="button" variant="outline" onClick={()=>persist(stored.current)}>Cuba simpan kemajuan</Button>}
        {stage === 2 && !canContinue && <p id="kenali-practice-next-hint" className="text-sm text-[#405A4D]">Selesaikan semua {practiceCards.length} kad untuk buka Kad Imbas.</p>}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          {started && stage < 4 && <Button type="button" className={primary + " w-full sm:order-2 sm:ml-auto sm:w-auto"} disabled={!canContinue}
            aria-describedby={stage === 2 && !canContinue ? "kenali-practice-next-hint" : undefined} onClick={advance}>
            {(reviewedTeroka ? ZERO_NEXT_ACTIONS : ["Teruskan ke Nota", "Teruskan ke Latihan", "Teruskan ke Kad Imbas", "Mula Pengukuhan"])[stage]}<ArrowRight className="ml-2 size-4 shrink-0" aria-hidden="true" />
          </Button>}
          {stage > 0 && <Button type="button" variant="outline" className="h-auto min-h-11 w-full sm:w-auto" onClick={() => goTo(stage - 1)}><ArrowLeft className="mr-2 size-4" />Kembali</Button>}
        </div>
      </footer>
    </div>
    </SukuSavedAudio.Provider>
  );
}