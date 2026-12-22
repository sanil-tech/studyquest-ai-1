// src/components/engine/InteractionModes.jsx
// Reusable data-driven interaction runners enforcing S309/S315 audio-cue & recovery invariants.
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import MissionStoryFrame from "@/components/lesson/MissionStoryFrame";
import NumberBoardTrack from "@/components/lesson/NumberBoardTrack";
import MissionEndReward from "@/components/lesson/MissionEndReward";
import { usePracticeCelebration } from "@/components/lesson/PracticeCelebration";
import { visualProgress, retrySegments } from "@/lib/kp2027SusunanVisual.mjs";
import {
  useSukuVoice,
  useSukuPrompt,
  cueItemFor,
  SukuActionButton,
  ENGINE_BUTTON_PRIMARY,
  ENGINE_BUTTON_SOFT,
  ENGINE_CHOICE_TILE,
} from "./SukuVoiceEngine";
import {
  DeterministicNumberLine,
  SeedTraysTransfer,
  SeedModelStatic,
} from "./EngineWidgetRegistry";

export function IntroRunner({ recorded, text, children, onNext, label }) {
  const gate = useSukuPrompt(recorded, [text]);
  return (
    <>
      {children}
      <p className="text-lg leading-relaxed">{text}</p>
      <SukuActionButton locked={!gate.unlocked} onClick={onNext}>
        {label}
      </SukuActionButton>
    </>
  );
}

export function DemoRunner({ recorded, item, onNext }) {
  const voice = useSukuVoice();
  const gate = useSukuPrompt(recorded, [item.spoken]);
  const focus = Number(String(voice.cue ?? "").split(":")[1]);
  const active = Number.isInteger(focus) ? focus : -1;
  const run = voice.playbackId;
  const [state, setState] = useState({ run, count: 0 });
  const seen = visualProgress(run, state, active);

  useEffect(() => {
    setState((old) => (old.run === run && old.count === seen ? old : { run, count: seen }));
  }, [run, seen]);

  const showAll = !voice.enabled || gate.unlocked;

  return (
    <>
      <p className="text-lg font-semibold">{item.lead}</p>
      <NumberBoardTrack
        values={item.values.map((n, i) => (showAll || i < seen ? n : null))}
        active={active}
        caption={item.title}
      />
      {item.kind !== "sort" && (
        <DeterministicNumberLine
          values={item.values}
          focus={active}
          progress={seen}
          revealed={showAll}
          step={item.kind === "ten" ? 10 : 1}
        />
      )}
      {item.kind === "ten" && (
        <SeedTraysTransfer key={run} values={item.values} progress={seen} showAll={showAll} />
      )}
      <p className="su-cue-text">
        {showAll ? item.reason : seen > 0 ? item.lines[seen - 1] : "Dengar penerangan Suku."}
      </p>
      <SukuActionButton locked={!gate.unlocked} onClick={onNext}>
        Langkah seterusnya
      </SukuActionButton>
    </>
  );
}

export function GuidedDemoRunner({ recorded, task, demo, copy, onNext }) {
  const voice = useSukuVoice();
  const [step, setStep] = useState(0);
  const [started, setStarted] = useState(false);
  const [miss, setMiss] = useState(0);
  const done = step === task.values.length - 1;

  const summaryClip = () => {
    const audio = recorded[demo.spoken];
    const last = audio?.timeline?.at(-1);
    if (!audio || !last) return demo.spoken;
    return { text: demo.spoken, focus: null, segment: { from: last.to, to: audio.seconds } };
  };

  const items = !started
    ? [demo.spoken]
    : done
      ? [summaryClip()]
      : miss
        ? [
            { ...cueItemFor(recorded, copy.wrong), attempt: miss },
            cueItemFor(recorded, task.hintText),
          ]
        : [copy.partial];

  const gate = useSukuPrompt(recorded, items);
  const values = task.values;
  const opts = [...values].sort((a, b) => a - b);
  const spokenFocus = Number(String(voice.cue ?? "").split(":")[1]);
  const active = Number.isInteger(spokenFocus) ? spokenFocus : -1;
  const [visual, setVisual] = useState({ run: 0, count: 0 });
  const count = visualProgress(voice.playbackId, visual, active);

  useEffect(() => {
    setVisual((old) =>
      old.run === voice.playbackId && old.count === count
        ? old
        : { run: voice.playbackId, count }
    );
  }, [voice.playbackId, count]);

  const revealed = !voice.enabled || gate.unlocked;
  const progress = started ? step + 1 : count;
  const showAll = started ? done : revealed;

  const { reward } = usePracticeCelebration(task.id, false);
  const celebratedRef = useRef(false);
  useEffect(() => {
    if (done && !celebratedRef.current) {
      celebratedRef.current = true;
      reward();
    }
  }, [done, reward]);

  const handlePick = (n) => {
    if (!gate.unlocked || done) return;
    if (n !== values[step + 1]) {
      setMiss((m) => m + 1);
      return;
    }
    setMiss(0);
    setStep((x) => x + 1);
  };

  return (
    <>
      <h4 className="font-bold text-lg">{demo.title}</h4>
      <p>{!started ? demo.lead : done ? demo.reason : "Pilih nombor berikutnya."}</p>
      <DeterministicNumberLine
        values={values}
        focus={started ? step : active}
        progress={progress}
        revealed={showAll}
        step={task.step}
      />
      <NumberBoardTrack
        values={values.map((x, i) => (showAll || i < progress ? x : null))}
        active={started ? step : active}
        caption="Laluan nombor"
      />
      {task.step === 10 && (
        <SeedTraysTransfer values={values} progress={progress} showAll={showAll} />
      )}
      {!started ? (
        <SukuActionButton locked={!gate.unlocked} onClick={() => setStarted(true)}>
          Cuba ikut Suku
        </SukuActionButton>
      ) : done ? (
        <SukuActionButton locked={!gate.unlocked} onClick={onNext}>
          Seterusnya
        </SukuActionButton>
      ) : (
        <div
          className="flex flex-wrap justify-center gap-2"
          role="group"
          aria-label="Pilih nombor berikutnya"
        >
          {opts
            .filter((n) => !values.slice(0, step + 1).includes(n))
            .map((n) => (
              <button
                type="button"
                key={n}
                className={ENGINE_CHOICE_TILE}
                disabled={!gate.unlocked}
                onClick={() => handlePick(n)}
              >
                {n}
              </button>
            ))}
        </div>
      )}
      {miss > 0 && <p role="status">{copy.wrong}</p>}
    </>
  );
}

export function SequenceOrGapRunner({ recorded, q, copy, onNext, practiceMode = false }) {
  const voice = useSukuVoice();
  const [picked, setPicked] = useState([]);
  const [miss, setMiss] = useState(0);
  const [bad, setBad] = useState(false);
  const [hinted, setHinted] = useState(false);

  const done = picked.length === q.answer.length;
  const items = done
    ? [q.reason]
    : bad
      ? [
          { ...cueItemFor(recorded, copy.wrong), attempt: miss },
          cueItemFor(recorded, q.hint),
          ...retrySegments(q, recorded, picked),
        ]
      : picked.length
        ? [copy.partial]
        : [q.read];

  const gate = useSukuPrompt(recorded, items);
  const { reward } = usePracticeCelebration(q.id, false);

  function pick(n) {
    if (done || !gate.unlocked) return;
    if (n !== q.answer[picked.length]) {
      setMiss((m) => m + 1);
      setBad(true);
      setHinted(true);
      return;
    }
    setBad(false);
    const nextPicked = [...picked, n];
    if (nextPicked.length === q.answer.length) reward();
    setPicked(nextPicked);
  }

  const cells =
    q.kind === "sort"
      ? q.answer.map((_, i) => picked[i] ?? null)
      : q.values.map((n) => n ?? (done ? picked[0] : null));

  const touchLineValues = practiceMode && q.touchLineValues && !done ? q.touchLineValues : null;

  return (
    <>
      <p className="text-lg font-bold">{q.title}</p>
      <NumberBoardTrack
        values={cells}
        caption={
          q.kind === "sort" ? "Letakkan nombor mengikut urutan." : "Cari nombor yang hilang."
        }
      />
      {practiceMode && q.kind === "gap" && done && (
        <DeterministicNumberLine values={cells} step={q.step} />
      )}
      {touchLineValues ? (
        <div
          className="su-touch-line"
          role="group"
          aria-label="Pilih petak pada garis nombor"
        >
          {touchLineValues.map((n) =>
            q.choices.includes(n) ? (
              <button
                type="button"
                key={n}
                className={`${ENGINE_CHOICE_TILE} !min-w-0 !px-1`}
                disabled={!gate.unlocked}
                data-kc-reading={voice.cue === `option:${q.choices.indexOf(n)}` || undefined}
                onClick={() => pick(n)}
              >
                {n}
              </button>
            ) : (
              <span key={n} data-start={n === q.touchLineStart || undefined}>
                {n === q.touchLineStart ? "Mula " : null}
                {n}
              </span>
            )
          )}
        </div>
      ) : (
        <div role="group" aria-label="Pilihan nombor" className="flex flex-wrap justify-center gap-3">
          {q.choices.map(
            (n, i) =>
              !picked.includes(n) && (
                <button
                  type="button"
                  className={ENGINE_CHOICE_TILE}
                  key={n}
                  disabled={done || !gate.unlocked}
                  data-kc-reading={voice.cue === `option:${i}` || undefined}
                  onClick={() => pick(n)}
                >
                  {n}
                </button>
              )
          )}
        </div>
      )}

      {bad && (
        <p className="rounded-lg bg-amber-50 p-3" role="status">
          {copy.wrong} {q.hint}
        </p>
      )}
      {done && (
        <>
          <p className="rounded-lg bg-emerald-50 p-3" role="status">
            {q.reason}
          </p>
          <SukuActionButton
            locked={!gate.unlocked}
            onClick={() => onNext({ answer: [...picked], independent: !hinted })}
          >
            Seterusnya
          </SukuActionButton>
        </>
      )}
    </>
  );
}

export function RecallCardRunner({ recorded, entry, exploreMap, promptRecall, onNext }) {
  const [show, setShow] = useState(false);
  const voice = useSukuVoice();

  const buildReverseClip = () => {
    if (!entry.reverseDemoId) return null;
    const d = exploreMap.get(entry.reverseDemoId);
    const a = d ? recorded[d.spoken] : null;
    const last = a?.timeline?.at(-1);
    if (!d || !a || !last) return null;
    return { text: d.spoken, focus: "reverse", segment: { from: last.to, to: a.seconds } };
  };

  const reverseClip = show ? buildReverseClip() : null;
  const gate = useSukuPrompt(
    recorded,
    show ? [entry.answer, ...(reverseClip ? [reverseClip] : [])] : [`${entry.ask} ${promptRecall}`]
  );

  return (
    <>
      <p className="text-lg font-bold">{entry.ask}</p>
      {show && (
        <>
          <NumberBoardTrack values={entry.values} caption="Lihat contoh" />
          <p>{entry.answer}</p>
          {entry.lineStep && (
            <>
              <DeterministicNumberLine values={entry.values} step={entry.lineStep} />
              <div data-kc-reading={voice.cue === "reverse" || undefined}>
                <DeterministicNumberLine
                  values={[...entry.values].reverse()}
                  step={entry.lineStep}
                />
              </div>
            </>
          )}
          {entry.showSeedModelIndex !== undefined && (
            <SeedModelStatic value={entry.values[entry.showSeedModelIndex]} />
          )}
        </>
      )}
      <SukuActionButton locked={!gate.unlocked} onClick={show ? onNext : () => setShow(true)}>
        {show ? "Seterusnya" : "Lihat jawapan"}
      </SukuActionButton>
    </>
  );
}

export function BonusChoiceRunner({ recorded, interlude, onChoose, onSkip }) {
  const gate = useSukuPrompt(recorded, [interlude]);
  return (
    <>
      <p>{interlude}</p>
      <div className="flex flex-wrap justify-center gap-2">
        <button
          type="button"
          className={ENGINE_BUTTON_PRIMARY}
          disabled={!gate.unlocked}
          onClick={onChoose}
        >
          Cuba bonus
        </button>
        <button
          type="button"
          className={ENGINE_BUTTON_SOFT}
          disabled={!gate.unlocked}
          onClick={onSkip}
        >
          Langkau bonus
        </button>
      </div>
    </>
  );
}

export function EndCardRunner({
  recorded,
  closingArt,
  penutup,
  missionId,
  restart,
  onMap,
  onNext,
  award,
  previewBackTo = "/admin/content-studio/peta-pulau",
}) {
  const voice = useSukuVoice();
  const [transfer, setTransfer] = useState(false);
  const [celebrated, setCelebrated] = useState(false);
  const gate = useSukuPrompt(recorded, [transfer ? penutup.physicalTransferText : penutup.finishText]);
  const celebration = usePracticeCelebration(`${missionId}-end`, voice.enabled);

  useEffect(() => {
    if (gate.unlocked && !celebrated) {
      setCelebrated(true);
      celebration.reward();
    }
  }, [gate.unlocked, celebrated, celebration]);

  return (
    <>
      <MissionStoryFrame src={closingArt.src} alt={closingArt.alt} />
      {Array.isArray(penutup.trackValues) && (
        <NumberBoardTrack values={penutup.trackValues} caption={penutup.trackCaption || "Laluan siap"} />
      )}
      <p>{penutup.finishText}</p>
      {award && onMap && (
        <MissionEndReward
          reward={award}
          onMap={onMap}
          onNext={onNext}
          hasClip
          voiceEnabled={voice.enabled}
          voiceStatus={voice.failed ? "blocked" : gate.unlocked ? "ended" : "waiting"}
          sound={voice.enabled}
        />
      )}
      {penutup.physicalTransferText && (
        <>
          <button
            type="button"
            className={ENGINE_BUTTON_SOFT}
            disabled={!gate.unlocked}
            onClick={() => setTransfer((v) => !v)}
          >
            Cuba di rumah (pilihan)
          </button>
          {transfer && <p>{penutup.physicalTransferText}</p>}
        </>
      )}
      <div className="flex flex-wrap justify-center gap-2">
        <button
          type="button"
          className={ENGINE_BUTTON_SOFT}
          disabled={!gate.unlocked && !voice.failed}
          onClick={restart}
        >
          Ulang pengembaraan
        </button>
        {onMap ? (
          <button
            type="button"
            className={ENGINE_BUTTON_PRIMARY}
            disabled={!gate.unlocked}
            onClick={onMap}
          >
            Kembali ke Peta
          </button>
        ) : (
          <Link className={ENGINE_BUTTON_PRIMARY} to={previewBackTo}>
            Kembali ke Peta
          </Link>
        )}
      </div>
    </>
  );
}
