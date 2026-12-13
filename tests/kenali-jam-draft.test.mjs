import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {JAM_MISSION,JAM_TASKS,JAM_CARDS,JAM_EXPLORE,JAM_FACE_BEATS,JAM_QUESTIONS,JAM_AUDIO_SCRIPTS,KENALI_JAM_DRAFT} from "../src/data/kssr/kenaliJamDraft.mjs";
import {CLOCK_NUMBERS,clockMovement,clockQuarterAt,clockSweepPath,clockTaskResult} from "../src/lib/kenaliJamClock.mjs";
import {isReviewedStudioLesson,splitReviewedQuiz} from "../src/lib/reviewedStudioJourney.mjs";
test("Studio uses the same Jejak Suku shape and five core + five bonus for Kenali Jam dan Masa",()=>{
 const source=readFileSync("src/data/kssr/matematikTahun1.js","utf8");
 assert.match(source,/buildKssrLesson\(KENALI_JAM_DRAFT\)/);
 const c=KENALI_JAM_DRAFT;
 const part=(block_type,content)=>({block_type,content});
 assert.equal(isReviewedStudioLesson({blocks:[part("STORY_HOOK",{suku_journey:c.story.sukuJourney}),
  part("INTERACTIVE_PRACTICE",c.practice),part("KNOWLEDGE_CHECK",{questions:c.questions}),part("KEY_TAKEAWAY",c.takeaway)]}),true);
 assert.equal(c.story.sukuJourney.kind,JAM_MISSION);
 const {core,bonus}=splitReviewedQuiz(JAM_QUESTIONS);
 assert.equal(core.length,5);assert.equal(bonus.length,5);
 assert.ok(JAM_QUESTIONS.every(q=>!(/pukul|bulan|minggu|Jumaat/i.test(q.stem))&&q.options[q.correct_index]));
 assert.deepEqual(core.map(x=>x.question.options[x.question.correct_index]),["Jarum pendek","Jarum panjang","Setengah jam","Suku jam","Tiga suku jam"]);
});
test("Jarum minit bergerak ikut arah jam: satu, dua atau tiga daripada empat sektor",()=>{
 assert.equal(CLOCK_NUMBERS.length,12);
 assert.deepEqual([0,1,2,3,4].map(n=>[clockMovement(n).angle,clockMovement(n).sections.length]),[[0,0],[90,1],[180,2],[270,3],[360,4]]);
 for(const i of [1,2,3,4])assert.ok(clockMovement(i).sections.at(-1).includes("A 77 77 0 0 1"));
 assert.throws(()=>clockMovement(-1));assert.throws(()=>clockMovement(5));
 assert.deepEqual(JAM_EXPLORE.map(s=>s.view.quarters??null),[null,2,1,3]);
});
test("Cuba saiz jarum dan tempoh menolak cubaan salah; arahan audio siap untuk semakan",()=>{
 assert.deepEqual(JAM_TASKS.map(x=>x.hand??x.minute??x.quarters),["short","long",1,2,1,3]);
 for(const x of JAM_TASKS){
  const expected=x.hand??x.minute??x.quarters;
  assert.equal(clockTaskResult(x,expected),true);
  assert.equal(clockTaskResult(x,x.hand==="short"?"long":x.hand?"short":4),false);
 }
 assert.equal(JAM_CARDS.length,4);
 for(const k of ["opening","teroka-0","cuba-4","cuba-cuba-4","cuba-betul-4","ingat-teka-3","ingat-3","soalan-9","betul-9","closing"])
  assert.ok(JAM_AUDIO_SCRIPTS[k]);
 assert.equal(Object.keys(JAM_AUDIO_SCRIPTS).length,103);
 const clips=KENALI_JAM_DRAFT.story.sukuJourney.clips;
 assert.deepEqual(Object.keys(clips).sort(),Object.keys(JAM_AUDIO_SCRIPTS).sort());
 assert.ok(Object.values(clips).every(url=>url.startsWith("https://media.base44.com/files/public/")));
});

test("Ilustrasi pembuka dan penutup ialah babak berasingan; rajah jam kekal dijana oleh kod",()=>{
 const c=KENALI_JAM_DRAFT, art=c.story.sukuJourney.storyArt;
 assert.equal(c.story.imageUrl,art.opening.url);
 assert.notEqual(art.opening.url,art.ending.url);
 for(const scene of Object.values(art))assert.match(scene.url,/^https:\/\/media\.base44\.com\/images\/public\//);
 const panels=readFileSync("src/components/lesson/KenaliJamPanels.jsx","utf8");
 assert.match(panels,/data-jam-story-prop/);
 assert.match(panels,/ending\?\{quarters:3\}:\{hands:"both"\}/);
 assert.match(c.story.text,/Suku (?:akan|nak) tunjuk/);
 assert.doesNotMatch(c.story.text,/mahu belajar/);
});

test("Teroka ties one teaching cue to one narration slot; practice does not reveal answers before a correct attempt",()=>{
 assert.deepEqual(JAM_FACE_BEATS.map(b=>b.target),["numbers","short","long","long"]);
 assert.equal(new Set(JAM_FACE_BEATS.map(b=>b.slot)).size,4);
 for(const beat of JAM_FACE_BEATS)assert.equal(JAM_AUDIO_SCRIPTS[beat.slot],beat.copy);
 const panels=readFileSync("src/components/lesson/KenaliJamPanels.jsx","utf8");
 const css=readFileSync("src/components/lesson/kenaliJamVisualCue.css","utf8");
 assert.match(panels,/faceBeat\?\.target/);
 assert.match(panels,/data-clock-object="short"/);
 assert.match(panels,/data-clock-object="long"/);
 assert.match(panels,/result==="right"\?task\.hand:undefined/);
 assert.match(css,/prefers-reduced-motion: no-preference/);
});

test("Jam sentuh memadankan empat titik, mengabaikan pusat dan tidak menukar 1 minit menjadi suku jam",()=>{
 assert.deepEqual([[0,-.42],[.42,0],[0,.42],[-.42,0],[-.01,-.42],[0,0]].map(([x,y])=>clockQuarterAt(x,y)),[0,1,2,3,0,null]);
 assert.match(JAM_AUDIO_SCRIPTS["teroka-satu-minit-selesai"],/satu tanda kecil ke tanda seterusnya/);
 const source=readFileSync("src/components/lesson/KenaliJamPanels.jsx","utf8");
 assert.match(source,/minuteStep\*6/);
 assert.match(source,/setPointerCapture/);
 assert.match(source,/onQuarterChange=\{!task.hand&&!task.minute&&result!=="right"\?adjust:undefined\}/);
});

test("Langkah Tahun 1 memaparkan hanya tindakan yang tersedia",()=>{
 const panels=readFileSync("src/components/lesson/KenaliJamPanels.jsx","utf8");
 const journey=readFileSync("src/components/lesson/ReviewedStudioJourney.jsx","utf8");
 assert.match(panels,/canAdvance&&<button/);
 assert.match(panels,/quarters>0&&result!=="wrong"&&<button/);
 assert.match(panels,/result==="right"&&<button.*Cuba seterusnya/);
 assert.match(panels,/revealed&&<button.*Kad seterusnya/);
 assert.match(journey,/!jam\|\|right\|\|saving/);
 assert.ok(JAM_TASKS.filter(t=>Number.isInteger(t.quarters)).every(t=>t.prompt.includes("Semak jawapan")&&t.retry.startsWith("Cuba lagi.")));
});

test("Teroka menunjukkan contoh; hanya Cuba memberi kawalan langsung kepada murid",()=>{
 const panels=readFileSync("src/components/lesson/KenaliJamPanels.jsx","utf8");
 const [explore,practice]=panels.split("export function JamExplore")[1].split("export function JamPractice");
 assert.doesNotMatch(explore,/onMinuteStep=|onQuarterChange=/);
 assert.match(explore,/Lihat jarum bergerak satu minit/);
 assert.match(practice,/onMinuteStep=\{task.minute&&result!=="right"/);
 assert.equal(JAM_TASKS[2].minute,1);
});

test("Kad Ingat: kad dan butang navigasi berada dalam satu lajur",()=>{
 const panels=readFileSync("src/components/lesson/KenaliJamPanels.jsx","utf8");
 const memory=panels.split("export function JamMemory")[1];
 assert.match(memory,/data-jam-memory-layout[^\n]*grid-cols-1/);
 assert.match(memory,/data-jam-memory[\s\S]+<\/button>[\s\S]+revealed&&<button[^\n]*data-jam-memory-next/);
});

test("Kad Ingat mengisi laluan jarum dari 12 mengikut arah jam, tanpa mendedahkan jawapan",()=>{
 assert.equal(clockSweepPath(0),null);
 assert.match(clockSweepPath(90),/0 0 1 177.000 100.000 Z$/);
 assert.match(clockSweepPath(180),/0 0 1 100.000 177.000 Z$/);
 assert.match(clockSweepPath(270),/0 1 1 23.000 100.000 Z$/);
 const panels=readFileSync("src/components/lesson/KenaliJamPanels.jsx","utf8");
 assert.match(panels,/prefers-reduced-motion: reduce/);
 assert.match(panels,/onClick=\{\(\)=>setReplay/);
 assert.match(panels,/key=\{index\+":"\+replay\}/);
});

test("Kad Ingat tunggu arahan selesai; soalan dan pilihan boleh didengar",()=>{
 const panels=readFileSync("src/components/lesson/KenaliJamPanels.jsx","utf8");
 assert.match(panels,/duration=quarters\*900/);
 assert.match(panels,/intro&&\["ended","blocked","disabled"\]\.includes\(status\)/);
 assert.equal(typeof JAM_AUDIO_SCRIPTS["ingat-lihat"],"string");
 for(const [i,q] of JAM_QUESTIONS.entries())for(const option of q.options)assert.ok(JAM_AUDIO_SCRIPTS["soalan-"+i].includes(option));
});
