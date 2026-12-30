// src/components/engine/InteractionModes.jsx
// Reusable data-driven interaction runners enforcing S309/S315 audio-cue & recovery invariants.
import React, { useEffect, useRef, useState } from "react";
import SeedBasketTransfer from "./SeedBasketTransfer";
import { boundedSeedTransfer } from "./seedTransfer.mjs";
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
  PartWholeBondDiagram,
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

export function PartWholeDemoRunner({ recorded, item, onNext }) {
  const voice = useSukuVoice();
  const [frameIdx, setFrameIdx] = useState(0);
  const [basketBusy, setBasketBusy] = useState(false);
  const [zeroMoved, setZeroMoved] = useState(false);
  const basketRef = useRef(null);
  const storyBaskets = item.id?.startsWith("ik-teroka-");
  const baseFrames = Array.isArray(item.frames) && item.frames.length ? item.frames : [item];
  // Reuse the exact pre-approved Leda hint from Cuba 2. This extra visual
  // rehearsal teaches emptying a basket before the existing 7-and-0 narration.
  const zeroPrelude = item.id === "ik-teroka-3" && Boolean(recorded?.["Alih semua benih ke satu bekas sahaja supaya bekas satu lagi menjadi sifar, kemudian tekan Semak pasangan sifar."]?.url);
  const frames = zeroPrelude ? [{
    whole: 7, partA: 6, partB: 1, showObjects: true, focusTarget: "bothParts",
    lead: "Jom kosongkan satu bakul! Seret satu benih dari Bahagian B ke Bahagian A.",
    nextLabel: "Semak pasangan sifar",
    cueSequence: [{text:"Alih semua benih ke satu bekas sahaja supaya bekas satu lagi menjadi sifar, kemudian tekan Semak pasangan sifar.", focus:"bond:bothParts"}],
  }, ...baseFrames] : baseFrames;
  const frame = frames[frameIdx];
  const isLastFrame = frameIdx >= frames.length - 1;

  // Phrase-level cue sequence (S309): each phrase highlights its exact target during playback.
  const promptItems =
    Array.isArray(frame.cueSequence) && frame.cueSequence.length
      ? frame.cueSequence.map((seg) => ({ text: seg.text, focus: seg.focus ?? null }))
      : [frame.spoken || item.spoken || frame.lead || item.lead];

  const gate = useSukuPrompt(recorded, promptItems);

  const cueRaw = String(voice.cue ?? "");
  const isStepCue = cueRaw.startsWith("step:");
  const activeCountStep = isStepCue ? cueRaw.split(":")[1] : null;
  const activeStepNumber = activeCountStep && /^\d+$/.test(activeCountStep) ? Number(activeCountStep) : 0;

  const [stepProgress, setStepProgress] = useState({ run: 0, frame: 0, maxStep: 0 });
  const visibleStepCount =
    stepProgress.run === voice.playbackId && stepProgress.frame === frameIdx
      ? Math.max(stepProgress.maxStep, activeStepNumber)
      : activeStepNumber;

  useEffect(() => {
    setStepProgress((old) =>
      old.run === voice.playbackId && old.frame === frameIdx && old.maxStep === visibleStepCount
        ? old
        : { run: voice.playbackId, frame: frameIdx, maxStep: visibleStepCount }
    );
  }, [voice.playbackId, frameIdx, visibleStepCount]);

  const showAllSteps = !voice.enabled || gate.unlocked;

  const cueFocus = cueRaw.startsWith("bond:")
    ? cueRaw.split(":")[1]
    : isStepCue
      ? "partB"
      : !voice.enabled || gate.unlocked
        ? frame.focusTarget || null
        : null;

  const isGuidedTransfer = item.id === "ik-teroka-2" && frameIdx === 0;
  const isZeroPrelude = zeroPrelude && frameIdx === 0;
  const visualA = isZeroPrelude && zeroMoved ? 7 : frame.partA;
  const visualB = isZeroPrelude && zeroMoved ? 0 : frame.partB;
  const canGuide = gate.unlocked && (isGuidedTransfer || (isZeroPrelude && !zeroMoved));
  const handleGuidedTransfer = (delta) => {
    if (!gate.unlocked) return;
    if (isGuidedTransfer && delta === -1) setFrameIdx(1);
    if (isZeroPrelude && delta === 1) setZeroMoved(true);
  };
  const next = () => {
    if (basketBusy || !gate.unlocked) return;
    if (isGuidedTransfer) {
      basketRef.current?.animateTransfer("a");
      return;
    }
    if (isZeroPrelude && !zeroMoved) return;
    if (isLastFrame) onNext(); else setFrameIdx((i) => i + 1);
  };

  return (
    <>
      <p className="text-lg font-semibold">{frame.lead || item.lead}</p>
      {storyBaskets && (
        <SeedBasketTransfer
          ref={basketRef}
          partA={visualA} partB={visualB} total={frame.whole}
          minA={Math.max(0, frame.whole-9)} maxA={Math.min(9, frame.whole)}
          enabled={canGuide} allowedFrom={isGuidedTransfer ? "a" : isZeroPrelude ? "b" : null}
          onTransfer={handleGuidedTransfer} onBusyChange={setBasketBusy}
          unknown={frame.unknown || null} hideTotal={frame.unknown === "whole"}
          focus={cueFocus} counting={Boolean(frame.countingSteps) && frame.unknown === "partB"}
          countStep={frame.countingSteps ? (showAllSteps ? frame.countingSteps.steps.length : visibleStepCount) : 0}
          labelA={frame.labelA || "Bahagian A"} labelB={frame.labelB || "Bahagian B"}
        />
      )}
      {isGuidedTransfer && gate.unlocked && <p className="text-center font-bold text-teal-900">Seret satu benih dari Bahagian A ke Bahagian B.</p>}
      {isZeroPrelude && gate.unlocked && !zeroMoved && <button type="button" className={ENGINE_BUTTON_SOFT} disabled={basketBusy} onClick={() => basketRef.current?.animateTransfer("b")}>Alih 1 benih ke Bahagian A</button>}
      <div className="le-demo-symbols" data-animate-tenframe={storyBaskets && frame.showTenFrame && cueFocus === "whole" ? "true" : undefined}>
      <PartWholeBondDiagram
        whole={frame.whole}
        partA={visualA}
        partB={visualB}
        unknown={frame.unknown || null}
        showObjects={!storyBaskets && frame.showObjects !== false}
        showTenFrame={Boolean(frame.showTenFrame)}
        focusTarget={cueFocus}
        transferIndicator={storyBaskets ? null : frame.transferIndicator || null}
        countingSteps={frame.countingSteps || null}
        countingStepsActiveStep={activeCountStep}
        countingStepsVisibleCount={visibleStepCount}
        countingStepsShowAll={showAllSteps}
        labelWhole={frame.labelWhole || "Jumlah semua"}
        labelA={frame.labelA || "Bahagian A"}
        labelB={frame.labelB || "Bahagian B"}
        caption={frame.caption || item.title}
      />
      </div>
      {(frame.reason || item.reason) && <p className="su-cue-text">{frame.reason || item.reason}</p>}
      {frames.length > 1 && (
        <p className="text-center text-xs font-bold text-teal-900">
          Paparan {frameIdx + 1} daripada {frames.length}
        </p>
      )}
      <SukuActionButton
        locked={!gate.unlocked || basketBusy || (isZeroPrelude && !zeroMoved)}
        onClick={next}
      >
        {isLastFrame ? "Langkah seterusnya" : (item.id === "ik-teroka-1" && frameIdx === 0 ? "Lihat jumlah semua" : frame.nextLabel || "Lihat perubahan")}
      </SukuActionButton>
    </>
  );
}

export function SplitCollectionRunner({ recorded, task, copy, onNext }) {
  const maxPart = task.maxPart ?? 9;
  const minPart = task.minPart ?? 0;
  const minA = Math.max(minPart, task.total - maxPart);
  const maxA = Math.min(maxPart, task.total - minPart);
  const [partA, setPartA] = useState(task.initialA ?? minA);
  const [status, setStatus] = useState("idle"); // idle | wrong | done
  const [feedback, setFeedback] = useState("");
  const [wrongAudioKey, setWrongAudioKey] = useState(task.hint);
  const [miss, setMiss] = useState(0);
  const [basketBusy, setBasketBusy] = useState(false);
  const basketRef = useRef(null);

  const partB = task.total - partA;
  const done = status === "done";
  // Registered static audio script (zero unrecorded dynamic strings)
  const items = done
    ? [task.successAudio]
    : status === "wrong"
      ? [
          { ...cueItemFor(recorded, copy.wrong), attempt: miss },
          cueItemFor(recorded, wrongAudioKey || task.hint),
          cueItemFor(recorded, task.read || task.prompt),
        ]
      : [task.read || task.prompt];
  const gate = useSukuPrompt(recorded, items);

  const { reward } = usePracticeCelebration(task.id, false);
  const celebratedRef = useRef(false);
  useEffect(() => {
    if (done && !celebratedRef.current) {
      celebratedRef.current = true;
      reward();
    }
  }, [done, reward]);

  const move = (deltaA) => {
    if (done || !gate.unlocked) return;
    const nextA = boundedSeedTransfer(partA, deltaA, task.total, minPart, maxPart);
    if (nextA === partA) return;
    setPartA((previous) => boundedSeedTransfer(previous, deltaA, task.total, minPart, maxPart));
    if (status === "wrong") {
      setStatus("idle");
      setFeedback("");
    }
  };

  const checkSplit = () => {
    if (done || !gate.unlocked || basketBusy) return;
    const validBounds =
      partA >= minPart && partA <= maxPart && partB >= minPart && partB <= maxPart && partA + partB === task.total;
    let passed = validBounds;
    let customHint = task.hint;
    if (passed && task.validationMode === "new_unordered_pair") {
      const initialB = task.total - task.initialA;
      const isSameUnordered =
        (partA === task.initialA && partB === initialB) ||
        (partA === initialB && partB === task.initialA);
      if (isSameUnordered) {
        passed = false;
        if (partA === initialB && partB === task.initialA && task.swapHint) {
          customHint = task.swapHint;
        }
      }
    } else if (passed && task.validationMode === "different_from_initial") {
      passed = partA !== task.initialA;
    } else if (passed && task.validationMode === "target_part" && typeof task.targetA === "number") {
      passed = partA === task.targetA;
    } else if (passed && task.validationMode === "zero_pair") {
      passed = partA === 0 || partB === 0;
    }
    if (!passed) {
      setMiss((m) => m + 1);
      setWrongAudioKey(customHint);
      setStatus("wrong");
      setFeedback(customHint || "Cuba alih benih supaya memenuhi arahan.");
      return;
    }
    setStatus("done");
    setFeedback(
      `Wah, betul! ${partA} dan ${partB} membentuk ${task.total}. ${task.successSummary || `Jumlah keseluruhan kekal ${task.total}.`}`
    );
  };

  return (
    <>
      <p className="text-lg font-bold">{task.prompt.replace("Ketik butang alih, kemudian", "Seret benih ke bakul sebelah, kemudian")}</p>
      {!done && Array.isArray(task.visualSteps) && (
        <ol className="list-decimal space-y-1 rounded-lg bg-emerald-50 py-3 pl-8 pr-3 text-base">
          {task.visualSteps.map((instruction) => <li key={instruction}>{instruction.replace("Ketik butang alih benih untuk mengubah kumpulan.", "Seret satu biji benih ke bakul sebelah untuk mengubah kumpulan.")}</li>)}
        </ol>
      )}
      <SeedBasketTransfer
        ref={basketRef}
        partA={partA} partB={partB} minA={minA} maxA={maxA}
        enabled={!done && gate.unlocked} onTransfer={move} onBusyChange={setBasketBusy}
        labelA={task.labelA || "Bahagian A"} labelB={task.labelB || "Bahagian B"}
      />
      <PartWholeBondDiagram
        whole={task.total}
        partA={partA}
        partB={partB}
        showObjects={false}
        showTenFrame={task.total > 10}
        labelWhole="Jumlah semua"
        labelA={task.labelA || "Bahagian A"}
        labelB={task.labelB || "Bahagian B"}
        caption={`Jumlah semua kekal: ${task.total} benih (${partA} dan ${partB})`}
      />
      {!done && (
        <div className="le-split-controls" role="group" aria-label="Alih benih antara dua bekas">
          <button
            type="button"
            className={ENGINE_BUTTON_SOFT}
            disabled={!gate.unlocked || basketBusy || partA <= minA}
            onClick={() => basketRef.current?.animateTransfer("a")}
          >
            Alih 1 ke {task.labelB || "Bahagian B"} →
          </button>
          <button
            type="button"
            className={ENGINE_BUTTON_SOFT}
            disabled={!gate.unlocked || basketBusy || partA >= maxA}
            onClick={() => basketRef.current?.animateTransfer("b")}
          >
            ← Alih 1 ke {task.labelA || "Bahagian A"}
          </button>
        </div>
      )}
      {status === "wrong" && (
        <p className="rounded-lg bg-amber-50 p-3" role="status">
          {copy.wrong} {feedback}
        </p>
      )}
      {done ? (
        <>
          <p className="rounded-lg bg-emerald-50 p-3" role="status">
            {feedback}
          </p>
          <SukuActionButton
            locked={!gate.unlocked}
            onClick={() => onNext({ answer: [partA, partB], independent: miss === 0 })}
          >
            Seterusnya
          </SukuActionButton>
        </>
      ) : (
        <SukuActionButton locked={!gate.unlocked || basketBusy} onClick={checkSplit}>
          {task.confirmLabel || "Semak agihan"}
        </SukuActionButton>
      )}
    </>
  );
}

export function SingleChoiceRunner({ recorded, q, copy, onNext, onValidateChoice }) {
  const voice = useSukuVoice();
  const [selected, setSelected] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | wrong | right
  const [miss, setMiss] = useState(0);
  const [resolvedReason, setResolvedReason] = useState(q.reason || "");
  const [resolvedReasonAudio, setResolvedReasonAudio] = useState(null);
  const [serverHint, setServerHint] = useState("");
  const [serverHintAudio, setServerHintAudio] = useState(null);
  const [serverDiagram, setServerDiagram] = useState(null);
  const [netError, setNetError] = useState("");
  const [checking, setChecking] = useState(false);

  const done = status === "right";
  const activeHint = serverHint || (miss >= 2 && q.hint2 ? q.hint2 : q.hint);

  // Build neutral phrase-separated question + per-option highlight sequence (S309)
  const questionPromptSequence = q.readQuestion
    ? [
        cueItemFor(recorded, q.readQuestion),
        ...q.choices.map((raw, idx) => {
          const spokenText = typeof raw === "object" && raw !== null ? raw.spoken || raw.label : String(raw);
          return { text: spokenText, focus: `option:${idx}` };
        }),
      ]
    : [cueItemFor(recorded, q.read)];

  const hintPromptItem = serverHintAudio
    ? { text: activeHint, clip: serverHintAudio }
    : cueItemFor(recorded, activeHint);

  const items = done
    ? [
        resolvedReasonAudio
          ? { text: resolvedReason || q.reason || "Bagus!", clip: resolvedReasonAudio }
          : resolvedReason || q.reason || "Bagus!",
      ]
    : status === "wrong"
      ? [{ ...cueItemFor(recorded, copy.wrong), attempt: miss }, hintPromptItem, ...questionPromptSequence]
      : questionPromptSequence;

  const gate = useSukuPrompt(recorded, items);
  const { reward } = usePracticeCelebration(q.id, false);
  const celebratedRef = useRef(false);

  const handleChoose = async (choice, idx) => {
    if (done || checking || !gate.unlocked) return;
    setSelected(idx);
    setNetError("");
    setChecking(true);
    try {
      let isCorrect = false;
      let verdict = null;
      if (typeof onValidateChoice === "function") {
        verdict = await onValidateChoice(q, choice, idx, miss + 1);
        isCorrect = Boolean(verdict?.correct);
      } else if (Array.isArray(q.answer)) {
        isCorrect = q.answer[0] === choice.value;
      } else if (q.answer !== undefined) {
        isCorrect = q.answer === choice.value;
      }

      if (!isCorrect) {
        setMiss((m) => m + 1);
        if (verdict?.hint) setServerHint(verdict.hint);
        setServerHintAudio(verdict?.hintAudio ?? null);
        if (verdict?.helperDiagram) setServerDiagram(verdict.helperDiagram);
        setStatus("wrong");
        return;
      }
      if (verdict?.reason) setResolvedReason(verdict.reason);
      if (verdict?.reasonAudio) setResolvedReasonAudio(verdict.reasonAudio);
      if (verdict?.resolvedDiagram) setServerDiagram(verdict.resolvedDiagram);
      setStatus("right");
      if (!celebratedRef.current) {
        celebratedRef.current = true;
        reward();
      }
    } catch {
      // Network/server failure must NEVER count as a wrong answer or set independent=false.
      setNetError("Semakan pelayan terganggu sebentar. Sila cuba pilih jawapan semula.");
    } finally {
      setChecking(false);
    }
  };

  const activeDiagram = serverDiagram || q.diagram || null;
  const showDiagram = Boolean(activeDiagram) && (Boolean(q.diagramAlways) || Boolean(serverDiagram) || miss >= 2 || done);

  return (
    <>
      <p className="text-lg font-bold">{q.title}</p>
      {q.contextLine && <p className="text-base text-slate-800">{q.contextLine}</p>}
      {activeDiagram && showDiagram && (
        <PartWholeBondDiagram
          whole={activeDiagram.whole}
          partA={activeDiagram.partA}
          partB={activeDiagram.partB}
          unknown={done ? null : activeDiagram.unknown}
          showObjects={activeDiagram.showObjects !== false}
          showTenFrame={Boolean(activeDiagram.showTenFrame)}
          labelWhole={activeDiagram.labelWhole || "Jumlah semua"}
          labelA={activeDiagram.labelA || "Bahagian A"}
          labelB={activeDiagram.labelB || "Bahagian B"}
          caption={activeDiagram.caption || ""}
        />
      )}
      <div className="le-choice-grid" role="group" aria-label={q.choicesLabel || "Pilihan jawapan"}>
        {q.choices.map((rawChoice, idx) => {
          const choice = typeof rawChoice === "object" && rawChoice !== null ? rawChoice : { label: String(rawChoice), value: rawChoice };
          const stateAttr =
            selected === idx ? (done ? "correct" : status === "wrong" ? "wrong" : undefined) : undefined;
          return (
            <button
              key={choice.label}
              type="button"
              className="le-choice-btn"
              disabled={done || checking || !gate.unlocked}
              data-selected={stateAttr}
              data-kc-reading={voice.cue === `option:${idx}` ? "true" : undefined}
              onClick={() => handleChoose(choice, idx)}
            >
              {choice.label}
            </button>
          );
        })}
      </div>

      {netError && (
        <p className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-rose-900" role="alert">
          {netError}
        </p>
      )}
      {status === "wrong" && !netError && (
        <p className="rounded-lg bg-amber-50 p-3" role="status">
          {copy.wrong} {activeHint}
        </p>
      )}
      {done && (
        <>
          <p className="rounded-lg bg-emerald-50 p-3" role="status">
            {resolvedReason}
          </p>
          <SukuActionButton
            locked={!gate.unlocked}
            onClick={() => {
              const chosen = q.choices[selected];
              const val = typeof chosen === "object" && chosen !== null ? chosen.value : chosen;
              onNext({ answer: Array.isArray(val) ? val : [val], independent: miss === 0 });
            }}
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
          {Array.isArray(entry.comparisonModels) ? (
            <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
              {entry.comparisonModels.map((model, index) => (
                <div key={index} className="min-w-0 rounded-xl border border-emerald-200 p-2">
                  <p className="font-bold text-teal-950">{model.caption}</p>
                  <PartWholeBondDiagram {...model} caption="" />
                </div>
              ))}
            </div>
          ) : entry.widgetType === "part_whole_diagram" && entry.widgetProps ? (
            <PartWholeBondDiagram {...entry.widgetProps} />
          ) : (
            Array.isArray(entry.values) && <NumberBoardTrack values={entry.values} caption="Lihat contoh" />
          )}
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

export function BonusChoiceRunner({
  recorded,
  interlude,
  chooseLabel = "Cuba bonus",
  skipLabel = "Langkau bonus",
  onChoose,
  onSkip,
}) {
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
          {chooseLabel}
        </button>
        <button
          type="button"
          className={ENGINE_BUTTON_SOFT}
          disabled={!gate.unlocked}
          onClick={onSkip}
        >
          {skipLabel}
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
      {penutup.widgetType === "part_whole_diagram" && penutup.widgetProps && (
        <PartWholeBondDiagram {...penutup.widgetProps} />
      )}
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
