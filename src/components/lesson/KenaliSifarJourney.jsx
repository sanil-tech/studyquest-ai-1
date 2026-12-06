import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import TeacherVoiceButton from "./TeacherVoiceButton";
import { stopTeacherVoice } from "@/lib/teacherVoice";
import { KENALI_SIFAR_STORY } from "@/lib/kenaliSifarStory";
import { ZERO_STAGES, ZERO_PRACTICE, ZERO_FLASHCARDS, ZERO_QUIZ, scoreZeroRound } from "@/lib/kenaliSifarJourney";
import storybook from "@/assets/images/kenali-sifar-storybook.webp";
import sukuPenyu from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";

const card = "rounded-2xl border border-[#DCE5DF] bg-white p-4 sm:p-5";
const largeButton = "min-h-12 whitespace-normal px-4 py-2 text-base";
const primary = largeButton + " bg-[#0F5132] text-white hover:bg-[#0B3F27]";
const ink = "text-[#14261D]";
const figures = {
  bakul: "M16 25H144L132 87H29Z",
  pinggan: "M10 20Q80 0 150 20L140 79Q80 103 20 79Z",
  kotak: "M19 17H141V88H19Z",
  mangkuk: "M14 22H146Q137 88 80 94Q23 88 14 22Z",
};
const openingGuide = "Hari ini kita belajar cara menyebut bilangan apabila tiada apa-apa di dalam bekas.";
const reveal = "Bakul Adam masih ada, tetapi tiada epal di dalamnya. Kita tulis 0 dan sebut sifar.";
const spokenReveal = "Bakul Adam masih ada, tetapi tiada epal di dalamnya. Kita tulis angka sifar.";

function ObjectIcon({ item, x }) {
  if (item === "pensel") {
    return <g transform={"translate(" + x + " 53) rotate(-21)"}><rect x="-4" y="-17" width="8" height="27" rx="2" fill="#2E6CB5" /><path d="M-4 10H4L0 18Z" fill="#A76526" /></g>;
  }
  if (item === "biskut") {
    return <g transform={"translate(" + x + " 53)"}><circle r="10" fill="#D49A56" stroke="#885329" strokeWidth="2" /><path d="M-4 -4h2m4 2h2m-4 6h2" stroke="#754628" strokeWidth="2" strokeLinecap="round" /></g>;
  }
  return <g transform={"translate(" + x + " 52)"}><path d="M0 -6C-15 -18 -15 12 -1 11C13 16 17 -16 0 -6Z" fill="#D82932" stroke="#942128" strokeWidth="1.4" /><path d="M0 -7Q0 -14 5 -15" stroke="#603819" strokeWidth="2" fill="none" /><path d="M3 -12Q9 -17 12 -12Q8 -8 3 -12" fill="#397849" /></g>;
}

function ContainerFigure({ kind, count = 0, item = "epal", label, revealCount = false }) {
  const visualCount = Math.max(0, Math.min(count, 5));
  return (
    <figure className="m-0 flex flex-col items-center rounded-xl border border-[#E2DED2] bg-[#FFFBF2] px-2 py-3">
      {label && <figcaption className="text-center text-sm font-bold text-[#14261D]">{label}</figcaption>}
      <svg viewBox="0 0 160 100" className="w-full max-w-48" role="img"
        aria-label={visualCount ? kind + " berisi " + visualCount + " " + item : kind + " tanpa " + item}>
        <path d={figures[kind] || figures.bakul} fill={kind === "pinggan" ? "#DAEFF0" : "#F6DEAF"} stroke="#845C36" strokeWidth="3" strokeLinejoin="round" />
        {Array.from({ length: visualCount }, (_, index) =>
          <ObjectIcon key={index} item={item} x={80 + (index - (visualCount - 1) / 2) * 24} />
        )}
      </svg>
      {revealCount && <p className="text-center text-base font-bold">{count} {item === "pensel" ? "batang" : "biji"} {item}</p>}
    </figure>
  );
}

function Guide({ title, cue, clip, spoken = cue, children, studentName }) {
  return (
    <section className={card + " space-y-3"}>
      <div className="flex flex-wrap items-center gap-3">
        <img src={sukuPenyu} width="44" height="44" alt="" className="size-11 rounded-xl object-cover" />
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold text-[#0F5132]">Suku Penyu</div>
          <h3 className="text-xl font-bold">{title}</h3>
        </div>
        <TeacherVoiceButton
          clipId={"kenali-sifar-pilot-" + clip} text={spoken} studentName={studentName}
          mode="story" label="Dengar Suku Penyu"
        />
      </div>
      <p className="text-base leading-relaxed">{cue}</p>
      {children}
    </section>
  );
}

function Option({ label, selected, onClick, disabled }) {
  return (
    <Button type="button" variant="outline" aria-pressed={selected} disabled={disabled} onClick={onClick}
      className={largeButton + " " + (selected ? "border-[#0F5132] bg-[#DCEFE3] text-[#0F5132]" : "bg-white")}>
      {label}
    </Button>
  );
}

function QuizVisual({ kind }) {
  if (kind === "plates") return <div className="grid grid-cols-2 gap-3">
    <ContainerFigure kind="pinggan" count={3} item="biskut" label="Pinggan A" />
    <ContainerFigure kind="pinggan" count={0} item="biskut" label="Pinggan B" />
  </div>;
  if (!kind) return null;
  return <ContainerFigure kind={kind === "box" ? "kotak" : "mangkuk"} item={kind === "box" ? "pensel" : "buah"} />;
}

export default function KenaliSifarJourney({ studentName = "Adik", onLessonComplete, onMistake, isAdminPreview = false }) {
  const [stage, setStage] = useState(0);
  const [furthest, setFurthest] = useState(0);
  const [openingAnswer, setOpeningAnswer] = useState(null);
  const [checkedOpening, setCheckedOpening] = useState(false);
  const [clue, setClue] = useState(false);
  const [openingCheckedCount, setOpeningCheckedCount] = useState(0);
  const [concept, setConcept] = useState(0);
  const [practiceIndex, setPracticeIndex] = useState(0);
  const [practiceChoice, setPracticeChoice] = useState(null);
  const [practiceDone, setPracticeDone] = useState(false);
  const [flash, setFlash] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [round, setRound] = useState("core");
  const [quizIndex, setQuizIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [results, setResults] = useState({});
  const [finished, setFinished] = useState(false);
  const [finishError, setFinishError] = useState(false);
  const finishedRef = useRef(false);
  const headingRef = useRef(null);
  const moved = useRef(false);
  const firstQuiz = ZERO_QUIZ.slice(0, 3);
  const questions = round === "core" ? firstQuiz : ZERO_QUIZ.slice(3);
  const question = questions[quizIndex];
  const score = results[round];
  const answeredScore = scoreZeroRound(questions, answers);
  const practice = ZERO_PRACTICE[practiceIndex];
  const correctPractice = practiceChoice === (practice.count === 0 ? "empty" : "full");
  const canContinue = [checkedOpening && !clue, concept === 3, practiceDone, true, false][stage];

  useEffect(() => {
    if (moved.current) headingRef.current?.focus({ preventScroll: true });
    return () => stopTeacherVoice();
  }, [stage]);

  const goTo = (next) => {
    if (next < 0 || next >= ZERO_STAGES.length || next === stage) return;
    moved.current = true;
    setStage(next);
  };
  const advance = () => {
    if (!canContinue) return;
    setFurthest(prev => Math.max(prev, stage + 1));
    goTo(stage + 1);
  };
  const submitOpening = () => {
    if (openingAnswer === null) return;
    setOpeningCheckedCount(previous => previous + 1);
    if (openingAnswer !== 0 && openingCheckedCount === 0) {
      setClue(true);
      return;
    }
    setCheckedOpening(true);
    setClue(false);
  };
  const submitQuiz = () => {
    if (answeredScore === null || score !== undefined) return;
    stopTeacherVoice();
    setResults(prev => ({ ...prev, [round]: answeredScore }));
    const mistake = questions.find(q => answers[q.id] !== q.correct);
    if (mistake && round === "core" && !isAdminPreview) {
      onMistake?.({
        question: mistake.prompt, selectedOption: mistake.choices[answers[mistake.id]],
        correctOption: mistake.choices[mistake.correct], misconceptionTag: mistake.tag,
      });
    }
  };
  const finish = async () => {
    if (results.core === undefined || finishedRef.current) return;
    finishedRef.current = true;
    setFinished(true);
    setFinishError(false);
    try {
      await onLessonComplete?.({ score: Math.round((results.core / firstQuiz.length) * 100), completedCount: 8, totalBlocks: 8, totalXp: 100, totalCoins: 25 });
    } catch {
      finishedRef.current = false;
      setFinished(false);
      setFinishError(true);
    }
  };
  const showRound = (next) => {
    stopTeacherVoice();
    setRound(next);
    setQuizIndex(0);
  };

  return (
    <div className={"mx-auto w-full max-w-2xl space-y-4 " + ink}>
      <header className={card + " space-y-3"}>
        <p className="text-sm font-semibold text-[#0F5132]">Matematik Tahun 1 · Pengembaraan 5 tahap</p>
        <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-bold outline-none">Kenali Sifar: {ZERO_STAGES[stage]}</h2>
        {isAdminPreview && <p className="text-sm text-[#405A4D]">Perintis Kenali Sifar · Kad panduan dan bank soalan ditetapkan untuk pratonton ini.</p>}
        <nav aria-label="Tahap pengembaraan" className="flex flex-wrap gap-2">
          {ZERO_STAGES.map((label, index) =>
            <button key={label} type="button" aria-current={stage === index ? "step" : undefined}
              disabled={index > furthest} onClick={() => goTo(index)}
              className={"rounded-lg border px-3 py-2 text-sm font-semibold disabled:opacity-50 " + (stage === index ? "bg-[#0F5132] text-white" : "bg-[#F4F6F0] text-[#173B2F]")}>
              {index + 1}. {label}
            </button>
          )}
        </nav>
      </header>

      {stage === 0 && <>
        <img className="block h-auto w-full rounded-2xl" src={storybook} width="1200" height="800"
          alt="Aina dan Adam di beranda, masing-masing dengan bakul. Bakul Adam kelihatan tanpa epal." />
        <Guide title="Misi di beranda" clip="mission" studentName={studentName}
          cue={"Hai, " + studentName + "! " + openingGuide + " " + KENALI_SIFAR_STORY.text}
          spoken={"Hai, " + studentName + "! " + openingGuide + " " + KENALI_SIFAR_STORY.text + " " + KENALI_SIFAR_STORY.question}>
          <p className="text-lg font-bold">{KENALI_SIFAR_STORY.question}</p>
          {!checkedOpening && <div className="grid grid-cols-3 gap-2" role="group" aria-label="Pilih bilangan epal Adam">
            {[1, 0, 5].map(value => <Option key={value} label={String(value)} selected={openingAnswer === value} onClick={() => { setOpeningAnswer(value); setClue(false); }} />)}
          </div>}
          {!checkedOpening && <Button type="button" className={primary} disabled={openingAnswer === null} onClick={submitOpening}>Semak jawapan</Button>}
          {clue && <p role="status" className="rounded-xl bg-[#FFF1D8] p-3">Cuba lagi. Tengok isi <strong>bakul Adam</strong>, bukan bakul Aina atau bilangan bakul.</p>}
          {checkedOpening && <div className="space-y-3 rounded-xl bg-[#EEF6EE] p-3">
            <p role="status">{reveal}</p>
            <div className="grid grid-cols-2 gap-2">{KENALI_SIFAR_STORY.objects.map(obj => <ContainerFigure key={obj.owner} kind="bakul" label={obj.owner} count={obj.count} revealCount />)}</div>
            <TeacherVoiceButton clipId="kenali-sifar-pilot-mission-result" text={spokenReveal} label="Dengar penerangan" />
          </div>}
        </Guide>
      </>}

      {stage === 1 && <Guide title={["1. Lihat bekas", "2. Lihat rajah", "3. Kenali simbol", "Contoh baharu: Kotak pensel"][concept]}
        clip={"concept-" + concept} studentName={studentName}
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
          <details className="rounded-xl border border-[#DCE5DF] p-3"><summary className="cursor-pointer font-semibold">Semak contoh</summary><p className="mt-2">Kotak B masih ada. Tiada pensel di dalamnya, jadi bilangannya 0.</p></details>
        </>}
      </Guide>}

      {stage === 2 && <Guide title="Cari isi bekas" clip="practice" studentName={studentName} cue="Lihat bekas dalam kad. Ketik Ada isi atau Tiada isi.">
        <p className="text-sm font-semibold">Kad {practiceIndex + 1} daripada {ZERO_PRACTICE.length}</p>
        <ContainerFigure kind={practice.container} count={practice.count} item={practice.item} label={practice.title} />
        <div className="grid grid-cols-2 gap-2">
          <Option label="Ada isi" selected={practiceChoice === "full"} disabled={practiceDone} onClick={() => setPracticeChoice("full")} />
          <Option label="Tiada isi" selected={practiceChoice === "empty"} disabled={practiceDone} onClick={() => setPracticeChoice("empty")} />
        </div>
        {practiceChoice !== null && <p role="status" className={"rounded-xl p-3 " + (correctPractice ? "bg-[#EEF6EE]" : "bg-[#FFF1D8]")}>
          {correctPractice ? (practice.count === 0 ? "Betul. Bekas masih ada, tetapi bilangannya 0." : "Betul. Ada " + practice.item + " di dalam bekas.") : "Cuba lagi. Perhatikan apa yang ada di dalam bekas."}
        </p>}
        {correctPractice && !practiceDone && <Button type="button" className={primary} onClick={() => {
          if (practiceIndex === ZERO_PRACTICE.length - 1) setPracticeDone(true);
          else { setPracticeIndex(practiceIndex + 1); setPracticeChoice(null); }
        }}>{practiceIndex === ZERO_PRACTICE.length - 1 ? "Selesai latihan" : "Kad seterusnya"}</Button>}
      </Guide>}

      {stage === 3 && <>
        <Guide title="Ingat tiga perkara" clip="recap" studentName={studentName}
          cue={reveal} spoken={spokenReveal}>
          <ContainerFigure kind="bakul" label="Bakul masih ada" revealCount />
        </Guide>
        <section className={card + " space-y-3"}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xl font-bold">Kad imbas: {ZERO_FLASHCARDS[flash].title}</h3>
            <span>Kad {flash + 1} / {ZERO_FLASHCARDS.length}</span>
          </div>
          <ContainerFigure kind={ZERO_FLASHCARDS[flash].visual} item={flash === 1 ? "pensel" : "epal"} />
          <p>{ZERO_FLASHCARDS[flash].prompt}</p>
          <Button type="button" className={primary} aria-expanded={flipped} onClick={() => setFlipped(!flipped)}>{flipped ? "Tutup jawapan" : "Terbalikkan kad"}</Button>
          {flipped && <p role="status" className="rounded-xl bg-[#EEF6EE] p-3 font-semibold">{ZERO_FLASHCARDS[flash].answer}</p>}
          <div className="flex flex-wrap gap-2">{ZERO_FLASHCARDS.map((entry, index) =>
            <Button key={entry.title} type="button" variant="outline" aria-pressed={flash === index} onClick={() => { setFlash(index); setFlipped(false); }}>{entry.title}</Button>
          )}</div>
        </section>
      </>}

      {stage === 4 && <>
        <Guide title={round === "core" ? "Cabaran akhir" : "Latihan tambahan"} clip={"quiz-guide-" + round}
          studentName={studentName} cue={round === "core" ? "Jawab tiga soalan, satu demi satu. Semak pilihan kamu, kemudian hantar jawapan." : "Mari cuba dengan bekas dan objek lain. Latihan ini tidak mengubah keputusan kuiz tadi."} />
        {score === undefined && <section className={card + " space-y-3"}>
          <p className="text-sm font-semibold">Soalan {quizIndex + 1} daripada {questions.length}</p>
          <h3 className="text-lg font-bold">{question.prompt}</h3>
          <TeacherVoiceButton clipId={"kenali-sifar-pilot-question-" + question.id}
            text={question.prompt + " Pilihan jawapan: " + question.choices.join(". ").replace(/\b0\b/g, "sifar")}
            studentName={studentName} label="Dengar soalan" />
          <QuizVisual kind={question.picture} />
          <div className="grid gap-2" role="group" aria-label="Pilihan jawapan">
            {question.choices.map((option, index) =>
              <Option key={option} label={option} selected={answers[question.id] === index}
                onClick={() => setAnswers(prev => ({ ...prev, [question.id]: index }))} />)}
          </div>
          <div className="flex flex-wrap gap-2">
            {quizIndex > 0 && <Button type="button" variant="outline" onClick={() => { stopTeacherVoice(); setQuizIndex(quizIndex - 1); }}>Soalan sebelumnya</Button>}
            {quizIndex < questions.length - 1
              ? <Button type="button" className={primary} disabled={answers[question.id] === undefined} onClick={() => { stopTeacherVoice(); setQuizIndex(quizIndex + 1); }}>Soalan seterusnya</Button>
              : <Button type="button" className={primary} disabled={answeredScore === null} onClick={submitQuiz}>Hantar jawapan</Button>}
          </div>
        </section>}
        {score !== undefined && <section className={card + " space-y-3"}>
          <h3 className="flex items-center gap-2 text-xl font-bold"><CheckCircle2 className="size-6 text-[#0F5132]" />{round === "core" ? "Kuiz dihantar" : "Latihan tambahan dihantar"}</h3>
          <p role="status">{score} daripada {questions.length} jawapan betul.</p>
          <ol className="space-y-2">{questions.map(q => <li key={q.id} className="rounded-xl bg-[#F4F6F0] p-3">
            <p className="font-semibold">{q.prompt}</p>
            <p>{answers[q.id] === q.correct ? "Betul. " : "Jawapan yang betul: " + q.choices[q.correct] + ". "}{q.feedback}</p>
          </li>)}</ol>
          <div className="flex flex-wrap gap-2">
            {!finished && (round === "core"
              ? <Button type="button" variant="outline" onClick={() => showRound("practice")}>Cuba 7 soalan tambahan</Button>
              : <Button type="button" variant="outline" onClick={() => showRound("core")}>Kembali ke keputusan kuiz</Button>)}
            {results.core !== undefined && !finished && <Button type="button" className={primary} onClick={finish}>Tamatkan pengembaraan</Button>}
          </div>
          {finishError && <p role="alert">Belum dapat menamatkan pengembaraan. Cuba lagi.</p>}
          {finished && <p role="status" className="flex gap-2 text-[#0F5132]"><Sparkles className="size-5" /> Tahniah, {studentName}! Kamu sudah cuba dan menyemak jawapan.</p>}
        </section>}
      </>}

      <footer className="flex flex-wrap justify-between gap-2">
        {stage > 0 && <Button type="button" variant="outline" onClick={() => goTo(stage - 1)}><ArrowLeft className="mr-2 size-4" />Kembali</Button>}
        {stage < 4 && <Button type="button" className={primary + " ml-auto"} disabled={!canContinue} onClick={advance}>
          {["Teruskan ke Nota", "Teruskan ke Latihan", "Teruskan ke Kad Imbas", "Mula Kuiz"][stage]}<ArrowRight className="ml-2 size-4" />
        </Button>}
      </footer>
    </div>
  );
}
