import { readFileSync } from "node:fs";
import vm from "node:vm";
import test from "node:test";
import assert from "node:assert/strict";

const source = readFileSync(new URL("../src/components/lesson/KenaliSifarJourney.jsx", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const server = readFileSync(new URL("../base44/functions/generateSukuPenyuVoice/entry.ts", import.meta.url), "utf8");
const snippet = source.slice(source.indexOf("function playCelebrationBeforeVoice("), source.indexOf("function Guide("));
function harness() {
  const timers = new Set();
  const window = { setTimeout(fn) { timers.add(fn); return fn; }, clearTimeout(fn) { timers.delete(fn); } };
  const play = vm.runInNewContext(snippet + "\nplayCelebrationBeforeVoice", { window });
  const sound = new EventTarget();
  sound.ended = false;
  const log = [];
  sound.play = () => { log.push("celebration"); return Promise.resolve(); };
  sound.pause = () => log.push("pause");
  return { timers, play, sound, log };
}
test("answer narration waits for applause and starts once", () => {
  const { play, sound, log, timers } = harness();
  play(sound, () => log.push("narration"));
  assert.deepEqual(log, ["celebration"]);
  sound.ended = true;
  sound.dispatchEvent(new Event("ended"));
  assert.deepEqual(log, ["celebration", "narration"]);
  assert.equal(timers.size, 0);
});
test("moving away cancels pending narration", () => {
  const { play, sound, log, timers } = harness();
  const cancel = play(sound, () => log.push("narration"));
  cancel();
  sound.dispatchEvent(new Event("ended"));
  assert.deepEqual(log, ["celebration"]);
  assert.equal(timers.size, 0);
});
test("all fixed feedback clips are allowlisted and obsolete per-card control is gone", () => {
  for (const key of ["mission-result", "mission-retry", "practice-feedback-empty", "practice-feedback-full", "practice-feedback-retry"]) {
    assert.ok(server.includes(JSON.stringify(key) + ":"), key);
  }
  assert.ok(!source.includes("Dengar penerangan Suku Penyu"));
  assert.equal((source.match(/aria-label="Senyapkan audio Suku Penyu"/g) || []).length, 1);
});

import { getKenaliSifarWorkedGuide, startKenaliSifarWorkedVoice } from "../src/lib/kenaliSifarJourney.js";

test("worked guli guide matches the depicted example and keeps other objects unchanged", () => {
  const card = { text: "Aina ada tiga biji guli. Adam ada bekas yang kosong.", steps: ["Langkah 1: Lihat bekas.", "Langkah 2: Bilang.", "Langkah 3: Jawapannya 0."] };
  const guide = getKenaliSifarWorkedGuide(card);
  assert.equal(guide.key, "guli");
  assert.equal(guide.steps.length, 3);
  assert.match(guide.steps[2], /0 guli/);
  const another = getKenaliSifarWorkedGuide({...card, text:"Lihat kotak pensel Amir."});
  assert.equal(another.key, null);
  assert.equal(another.steps[0], "Lihat bekas.");
  assert.ok(!another.steps.some(s => s.includes("guli")));
});

test("worked guide highlights only playing steps and cancels without starting another clip", async () => {
  const calls = [], highlighted = [];
  const guide = { key: "guli", steps: ["a","b","c"] };
  const play = (clip, text, options) => { calls.push({clip,text,options}); return Promise.resolve("playing"); };
  const stop = startKenaliSifarWorkedVoice(guide, play, i => highlighted.push(i));
  assert.deepEqual(highlighted, []);
  calls[0].options.onPlaying();
  assert.deepEqual(highlighted, [0]);
  calls[0].options.onEnded();
  calls[1].options.onPlaying();
  assert.deepEqual(highlighted, [0,1]);
  stop();
  calls[1].options.onEnded();
  assert.deepEqual(calls.map(x=>x.clip), ["worked-guli-1","worked-guli-2"]);
  for (const layout of ["guli","pencil"]) for (const n of [1,2,3]) assert.ok(server.includes('"worked-'+layout+'-'+n+'":'));
});

test("worked guide stops quietly when audio cannot be played", async () => {
  const highlighted = [], requests = [];
  startKenaliSifarWorkedVoice({key:"guli",steps:["a","b","c"]}, async clip => { requests.push(clip); return "unavailable"; }, i => highlighted.push(i));
  await Promise.resolve();
  assert.deepEqual(requests, ["worked-guli-1"]);
  assert.deepEqual(highlighted, [null]);
});

test("one explicit tap starts the mission, while a muted start stays silent", () => {
  const body = source.slice(source.indexOf("  const startJourney ="), source.indexOf("  const chooseOpening ="));
  const run = muted => {
    const events = [];
    const box = { startedRef:{current:false}, feedbackMuted:muted,
      unlockSukuPenyuAudio:()=>events.push("unlock"), speakOpening:()=>events.push("mission"),
      setAutoNarration:()=>events.push("auto"), setStarted:()=>events.push("started"),
      headingRef:{current:{focus:()=>events.push("focus")}} };
    const start = vm.runInNewContext(body + "\nstartJourney",box);
    start();start();
    return events;
  };
  assert.deepEqual(run(false), ["unlock","mission","auto","started","focus"]);
  assert.deepEqual(run(true), ["started","focus"]);
  assert.equal((source.match(/>Mula pengembaraan</g) || []).length, 1);
  assert.match(source, /stage === 0 && started &&/);
});

test("worked-example voice rejects the Sunny fallback at client and server", () => {
  const voice = readFileSync(new URL("../src/lib/teacherVoice.js", import.meta.url), "utf8");
  assert.match(server, /strictCharacter\s*\?\s*\(key \? generateClip\(text, key\)/);
  assert.ok(server.includes('voiceVariant: "leda"'));
  assert.ok(server.includes('"leda-only|"'));
  assert.ok(voice.includes('strictCharacter && res.data.voiceVariant !== "leda"'));
  assert.ok(voice.includes('strictCharacter || getChildSessionToken()'));
});

test("when the correct voice is unavailable, the three steps stay readable and no other voice is played", async () => {
  let messages = 0;
  const ids = [];
  startKenaliSifarWorkedVoice({ key:"guli", steps:["a","b","c"] }, async id => { ids.push(id); return "unavailable"; },
    () => {}, () => { messages++; });
  await Promise.resolve();
  assert.deepEqual(ids, ["worked-guli-1"]);
  assert.equal(messages, 1);
  assert.ok(source.includes("Kamu masih boleh ikut langkah di atas."));
});

test("Kenali Sifar fallback audio slows by 18 percent while keeping its pitch", () => {
  const voice = readFileSync(new URL("../src/lib/teacherVoice.js", import.meta.url), "utf8");
  const helpers = voice.slice(voice.indexOf("const SUKU_YEAR_ONE_FALLBACK_RATE"), voice.indexOf("async function playAudioBytes"));
  const configure = vm.runInNewContext(helpers + "\naudio => configureVoiceMedia(audio, SUKU_YEAR_ONE_FALLBACK_RATE)", {});
  const media = {};
  configure(media);
  assert.deepEqual(media, { defaultPlaybackRate: 0.82, playbackRate: 0.82, preservesPitch: true });
  assert.match(voice, /entry\.isFallbackVoice \? \{ \.\.\.playback, rate: SUKU_YEAR_ONE_FALLBACK_RATE \} : playback/);
  assert.ok(server.includes('voiceVariant: "sunny"'));
  assert.ok(server.includes("Cuba lagi. Lihat bekas itu. Ada isi?"));
});

import { recordZeroFirstAnswer, scoreZeroRound, zeroQuizVoiceText, ZERO_QUIZ } from "../src/lib/kenaliSifarJourney.js";

test("wrong reinforcement answers remain first-attempt scores after a retry", () => {
  const q = ZERO_QUIZ[0];
  const first = recordZeroFirstAnswer({}, q.id, 0);
  const retried = recordZeroFirstAnswer(first, q.id, q.correct);
  assert.equal(scoreZeroRound([q], retried), 0);
  assert.strictEqual(first, retried);
  assert.equal(scoreZeroRound([q], recordZeroFirstAnswer({}, q.id, q.correct)), 1);
});

test("question narration preserves choice order without giving away a numeral-name answer", () => {
  const q = ZERO_QUIZ[3];
  const spoken = zeroQuizVoiceText(q.prompt, q.choices);
  assert.ok(!spoken.split("Pilihan jawapan.")[0].toLowerCase().includes("sifar"));
  assert.match(spoken, /Satu\. Sifar\. Dua\.$/);
  assert.ok(server.includes("Lihat angka dalam soalan. Bagaimanakah kita menyebut nombor ini?"));
  assert.ok(ZERO_QUIZ.every(q => server.includes('"quiz-fixed-' + q.id + '":')));
  assert.ok(!source.includes("TeacherVoiceButton"));
});

test("reinforcement advances only if choice is correct and feedback has finished", () => {
  const effect = source.slice(source.indexOf('  useEffect(() => {\n    if (stage !== 4 || score !== undefined || !quizCorrect'), source.indexOf('  const finish = async () =>'));
  const simulate = (overrides = {}) => {
    assert.ok(effect.length > 100);
    let timer, moved = 0;
    const env = { useEffect: fn => fn(), stage:4, score:undefined, quizCorrect:true,
      feedbackPending:false, quizSpeaking:false, finished:false, quizIndex:0, questions:[{},{},{}],
      answeredScore:null, answers:{}, round:"core", isAdminPreview:true, onMistake:undefined,
      quizSolved:{current:true}, setQuizChoice:()=>{}, setQuizIndex:()=>moved++,
      document:{hidden:false,addEventListener(){},removeEventListener(){}}, QUIZ_FEEDBACK_DELAY:1800,
      window:{clearTimeout(){timer=undefined;},setTimeout(fn){timer=fn;return fn;}}, ...overrides };
    vm.runInNewContext(effect, env);
    timer?.();
    return moved;
  };
  assert.equal(simulate({quizCorrect:false}), 0);
  assert.equal(simulate({feedbackPending:true}), 0);
  assert.equal(simulate({quizSpeaking:true}), 0);
  assert.equal(simulate(), 1);
});
