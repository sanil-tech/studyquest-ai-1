// src/components/engine/LearningEngineShell.jsx
// Unified 8-stop Data-Driven Learning Engine Shell (Learning Engine v1).
import React, { useMemo, useRef, useState } from "react";
import Card from "@/components/Kp2027ActivityCard";
import SukuTrail from "@/components/lesson/SukuTrail";
import MissionStoryFrame from "@/components/lesson/MissionStoryFrame";
import "@/components/lesson/kp2027CompareReview.css";
import "@/components/lesson/suku-next-cue.css";
import "@/components/lesson/kp2027SusunanDraft.css";
import "./learningEngine.css";
import {
  SukuVoiceProvider,
  useSukuVoice,
  cueItemFor,
  SukuVoiceControls,
} from "./SukuVoiceEngine";
import { StorySceneFocus, PartWholeBondDiagram } from "./EngineWidgetRegistry";
import {
  IntroRunner,
  DemoRunner,
  PartWholeDemoRunner,
  GuidedDemoRunner,
  SplitCollectionRunner,
  SingleChoiceRunner,
  SequenceOrGapRunner,
  RecallCardRunner,
  BonusChoiceRunner,
  EndCardRunner,
} from "./InteractionModes";

const PREVIEW_STAGES = [
  { id: 0, label: "0. Sapaan" },
  { id: 1, label: "1. Misi" },
  { id: 2, label: "2. Teroka" },
  { id: 3, label: "3. Cuba" },
  { id: 4, label: "4. Ingat" },
  { id: 5, label: "5. Pengukuhan" },
  { id: 6, label: "6. Misi Akhir" },
  { id: 7, label: "7. Penutup" },
];

function EngineStoryScene({ spec }) {
  const voice = useSukuVoice();
  const raw = String(voice.cue ?? "");
  const active = raw.startsWith("story:") ? Number(raw.split(":")[1]) : -1;
  return (
    <>
      <StorySceneFocus
        src={spec.storyArt.opening.src}
        alt={spec.storyArt.opening.alt}
        trackValues={spec.stops.misi.trackValues}
        trackCaption={spec.stops.misi.trackCaption}
        active={active}
      />
      {spec.stops.misi.widgetType === "part_whole_diagram" && spec.stops.misi.widgetProps && (
        <PartWholeBondDiagram {...spec.stops.misi.widgetProps} />
      )}
    </>
  );
}

function EngineLessonBody({
  spec,
  recorded,
  mode = "preview",
  onMap,
  onNext,
  onCoreComplete,
  onBonusComplete,
  onValidateChoice,
}) {
  const voice = useSukuVoice();
  const [stage, setStage] = useState(0);
  const [step, setStep] = useState(0);
  const [quizSet, setQuizSet] = useState("core");
  const [award, setAward] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const results = useRef([]);
  const bonusResults = useRef([]);
  const saving = useRef(false);

  const exploreMap = useMemo(
    () => new Map(spec.stops.teroka.map((d) => [d.id, d])),
    [spec.stops.teroka]
  );

  const isPreview = mode === "preview";
  const goStage = (nextStage, nextStep = 0) => {
    if (nextStage === 1) voice.play([cueItemFor(recorded, spec.stops.misi.text)]);
    if (nextStage === 0) {
      setQuizSet("core");
      results.current = [];
      bonusResults.current = [];
      setAward(null);
    }
    setErr("");
    setStep(nextStep);
    setStage(nextStage);
  };

  const includeMisiAkhirInCore = Boolean(spec.meta.includeMisiAkhirInCore);
  const quizList = quizSet === "bonus" ? spec.stops.pengukuhan.bonus : spec.stops.pengukuhan.core;

  async function settleCore(payloadAnswers) {
    if (saving.current) return false;
    saving.current = true;
    setBusy(true);
    setErr("");
    try {
      const val = !isPreview && onCoreComplete ? await onCoreComplete(payloadAnswers) : null;
      setAward(val);
      return true;
    } catch {
      setErr("Kemajuan belum disimpan. Cuba sekali lagi.");
      return false;
    } finally {
      setBusy(false);
      saving.current = false;
    }
  }

  async function handleQuizStepComplete(answerRecord) {
    if (saving.current) return;
    const target = quizSet === "bonus" ? bonusResults : results;
    target.current[step] = answerRecord;
    setErr("");

    if (step < quizList.length - 1) {
      setStep(step + 1);
      return;
    }

    if (quizSet === "core" && includeMisiAkhirInCore) {
      // Story resolution (Misi Akhir) completes core BEFORE reward settlement!
      goStage(6);
      return;
    }

    if (quizSet === "core") {
      const saved = await settleCore([...target.current]);
      if (saved) setQuizSet("choice");
      return;
    }

    saving.current = true;
    setBusy(true);
    try {
      if (!isPreview && onBonusComplete) await onBonusComplete([...target.current]);
      goStage(includeMisiAkhirInCore ? 7 : 6);
    } catch {
      setErr("Kemajuan bonus belum disimpan. Cuba sekali lagi.");
    } finally {
      setBusy(false);
      saving.current = false;
    }
  }

  async function handleMisiAkhirComplete(answerRecord) {
    if (!includeMisiAkhirInCore) {
      goStage(7);
      return;
    }
    const coreWithFinish = [...results.current, answerRecord];
    const saved = await settleCore(coreWithFinish);
    if (saved) {
      setQuizSet("choice");
      setStep(0);
      setStage(5);
    }
  }

  const terokaList = spec.stops.teroka;
  const cubaList = spec.stops.cuba;
  const ingatList = spec.stops.ingat;
  const currentCuba = cubaList[step];

  return (
    <main
      className="kc su-lesson mx-auto max-w-4xl space-y-3 p-3 sm:p-5"
      data-learning-engine-version={spec.meta.schemaVersion}
      data-mission-id={spec.meta.missionId}
    >
      {isPreview && (
        <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm">
          <p className="font-semibold text-amber-950">
            Learning Engine v{spec.meta.schemaVersion} · Pilot Pratonton ({spec.meta.curriculum} · SP{" "}
            {spec.meta.spCode}) · Baca sahaja — tiada perubahan rekod murid.
          </p>
          <nav aria-label="Lompat hentian penyemak" className="flex flex-wrap gap-1.5">
            {PREVIEW_STAGES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  if (s.id === 5) setQuizSet("core");
                  goStage(s.id, 0);
                }}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                  stage === s.id
                    ? "bg-teal-900 text-white"
                    : "border border-amber-300 bg-white text-teal-950 hover:bg-amber-100"
                }`}
              >
                {s.label}
              </button>
            ))}
          </nav>
        </div>
      )}

      <header className="rounded-2xl bg-emerald-950 p-4 text-white">
        <p>{spec.theme.worldHeader}</p>
        <h1 className="text-2xl font-black">{spec.meta.title}</h1>
      </header>

      <SukuVoiceControls />

      {stage > 0 && (
        <SukuTrail
          stage={Math.min(stage - 1, 4)}
          furthest={Math.min(stage - 1, 4)}
          complete={stage === 7}
        />
      )}

      {stage === 0 && (
        <Card kind="sapaan" title={spec.stops.sapaan.title}>
          <IntroRunner
            recorded={recorded}
            text={spec.stops.sapaan.text}
            onNext={() => goStage(1)}
            label={spec.stops.sapaan.nextLabel || "Ke Misi"}
          >
            {spec.theme.portraitSrc ? (
              <img
                src={spec.theme.portraitSrc}
                alt={spec.theme.portraitAlt || "Suku Penyu di kebun"}
                className="kc-sapaan-avatar"
              />
            ) : (
              <div
                role="img"
                aria-label={spec.theme.portraitAlt || "Suku Penyu di kebun"}
                className="kc-sapaan-avatar su-garden-portrait"
                style={{ backgroundImage: `url(${spec.storyArt.opening.src})` }}
              />
            )}
          </IntroRunner>
        </Card>
      )}

      {stage === 1 && (
        <Card kind="misi" title={spec.stops.misi.title}>
          <IntroRunner
            recorded={recorded}
            text={spec.stops.misi.text}
            onNext={() => goStage(2)}
            label={spec.stops.misi.nextLabel || "Ke Teroka"}
          >
            <EngineStoryScene spec={spec} />
          </IntroRunner>
        </Card>
      )}

      {stage === 2 && terokaList[step] && (
        <Card
          key={`teroka-${step}`}
          kind="teroka"
          title={terokaList[step].title}
          step={`${step + 1} / ${terokaList.length}`}
        >
          {terokaList[step].widgetType === "part_whole_diagram" ? (
            <PartWholeDemoRunner
              recorded={recorded}
              item={terokaList[step]}
              onNext={() => (step === terokaList.length - 1 ? goStage(3) : setStep(step + 1))}
            />
          ) : (
            <DemoRunner
              recorded={recorded}
              item={terokaList[step]}
              onNext={() => (step === terokaList.length - 1 ? goStage(3) : setStep(step + 1))}
            />
          )}
        </Card>
      )}

      {stage === 3 && currentCuba && (
        <Card
          key={`cuba-${step}`}
          kind="cuba"
          title="Cuba sendiri"
          step={`${step + 1} / ${cubaList.length}`}
        >
          {currentCuba.interactionMode === "guided_demo" ? (
            <GuidedDemoRunner
              recorded={recorded}
              task={currentCuba}
              demo={exploreMap.get(currentCuba.demoId)}
              copy={spec.copy}
              onNext={() => (step === cubaList.length - 1 ? goStage(4) : setStep(step + 1))}
            />
          ) : currentCuba.interactionMode === "split_collection" ? (
            <SplitCollectionRunner
              recorded={recorded}
              task={currentCuba}
              copy={spec.copy}
              onNext={() => (step === cubaList.length - 1 ? goStage(4) : setStep(step + 1))}
            />
          ) : currentCuba.interactionMode === "single_choice" ? (
            <SingleChoiceRunner
              recorded={recorded}
              q={currentCuba}
              copy={spec.copy}
              onValidateChoice={onValidateChoice}
              onNext={() => (step === cubaList.length - 1 ? goStage(4) : setStep(step + 1))}
            />
          ) : (
            <SequenceOrGapRunner
              recorded={recorded}
              q={currentCuba}
              copy={spec.copy}
              practiceMode
              onNext={() => (step === cubaList.length - 1 ? goStage(4) : setStep(step + 1))}
            />
          )}
        </Card>
      )}

      {stage === 4 && ingatList[step] && (
        <Card
          key={`ingat-${step}`}
          kind="ingat"
          title="Kad Ingat"
          step={`${step + 1} / ${ingatList.length}`}
        >
          <RecallCardRunner
            recorded={recorded}
            entry={ingatList[step]}
            exploreMap={exploreMap}
            promptRecall={spec.copy.promptRecall}
            onNext={() => (step === ingatList.length - 1 ? goStage(5) : setStep(step + 1))}
          />
        </Card>
      )}

      {stage === 5 && (
        <Card
          key={`${quizSet}-${step}`}
          kind="pengukuhan"
          title={quizSet === "choice" ? "Syabas!" : quizSet === "bonus" ? "Bonus" : "Pengukuhan"}
          step={quizSet === "choice" ? null : `${step + 1} / ${quizList.length}`}
        >
          {quizSet === "choice" ? (
            <BonusChoiceRunner
              recorded={recorded}
              interlude={spec.stops.pengukuhan.bonusInterlude}
              chooseLabel={spec.stops.pengukuhan.bonusChooseLabel}
              skipLabel={spec.stops.pengukuhan.bonusSkipLabel}
              onChoose={() => {
                setQuizSet("bonus");
                setStep(0);
              }}
              onSkip={() => goStage(includeMisiAkhirInCore ? 7 : 6)}
            />
          ) : (
            <>
              {quizList[step]?.interactionMode === "single_choice" ? (
                <SingleChoiceRunner
                  recorded={recorded}
                  q={quizList[step]}
                  copy={spec.copy}
                  onValidateChoice={onValidateChoice}
                  onNext={handleQuizStepComplete}
                />
              ) : (
                <SequenceOrGapRunner
                  recorded={recorded}
                  q={quizList[step]}
                  copy={spec.copy}
                  onNext={handleQuizStepComplete}
                />
              )}
              {busy && <p role="status">Menyimpan kemajuan...</p>}
              {err && <p role="alert">{err}</p>}
            </>
          )}
        </Card>
      )}

      {stage === 6 && (
        <Card kind="misi-akhir" title={spec.stops.misiAkhir.title}>
          {spec.stops.misiAkhir.showOpeningArt !== false && (
            <MissionStoryFrame
              src={spec.storyArt.opening.src}
              alt={spec.stops.misiAkhir.artAlt || spec.storyArt.opening.alt}
            />
          )}
          {spec.stops.misiAkhir.question?.interactionMode === "single_choice" ? (
            <SingleChoiceRunner
              recorded={recorded}
              q={spec.stops.misiAkhir.question}
              copy={spec.copy}
              onValidateChoice={onValidateChoice}
              onNext={handleMisiAkhirComplete}
            />
          ) : (
            <SequenceOrGapRunner
              recorded={recorded}
              q={spec.stops.misiAkhir.question}
              copy={spec.copy}
              onNext={handleMisiAkhirComplete}
            />
          )}
          {busy && <p role="status">Menyimpan kemajuan...</p>}
          {err && <p role="alert">{err}</p>}
        </Card>
      )}

      {stage === 7 && (
        <Card kind="penutup" title="Misi Berjaya!">
          <EndCardRunner
            recorded={recorded}
            closingArt={spec.storyArt.closing}
            penutup={spec.stops.penutup}
            missionId={spec.meta.missionId}
            restart={() => goStage(0)}
            onMap={onMap}
            onNext={onNext}
            award={award}
          />
        </Card>
      )}
    </main>
  );
}

export default function LearningEngineShell({ spec, recorded, allowMissingClips = false, mode = "preview", ...props }) {
  // Never permit allowMissingClips in student mode (P0 S327 safety invariant).
  const effectiveAllowMissing = mode === "preview" && Boolean(allowMissingClips);
  return (
    <SukuVoiceProvider recorded={recorded} allowMissingClips={effectiveAllowMissing}>
      <EngineLessonBody spec={spec} recorded={recorded} mode={mode} {...props} />
    </SukuVoiceProvider>
  );
}
