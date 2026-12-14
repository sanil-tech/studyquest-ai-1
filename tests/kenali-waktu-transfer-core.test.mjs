import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import transfer from "../src/data/kssr/kenaliWaktuTransferCore.json" with {type:"json"};
import {KENALI_WAKTU_DRAFT as lesson} from "../src/data/kssr/kenaliWaktuDraft.mjs";

test("New contexts replace only the five core prompts; sequence remains tested in bonus",()=>{
 const core=lesson.questions.filter(q=>q.round==="core");
 const bonus=lesson.questions.filter(q=>q.round==="practice");
 assert.equal(core.length,5);
 assert.equal(bonus.length,5);
 assert.notDeepEqual(core.slice(0,4).map(q=>q.correct_index),[0,1,2,3]);
 assert.deepEqual(core.map(q=>q.assessed_visual.tiles),[[0],[2],[3],[1],[4,5]]);
 assert.deepEqual(core.map(q=>q.options[q.correct_index]),["Pagi","Petang","Malam","Tengah hari","Gambar B"]);
 assert.ok(core.every(q=>q.explanation&&!q.custom_image_url&&!q.stem.includes("Suku")));
 assert.ok(bonus.some(q=>q.stem.includes("Urutan waktu")));
 assert.match(lesson.story.sukuJourney.explore[0],/Suku bangun tidur/);
 assert.equal(transfer.tiles.length,6);
 assert.match(transfer.image,/^https:\/\/media\.base44\.com\/images\/public\//);
 assert.match(core[4].explanation,/langit makin cerah/i);
});

test("Pending narration never plays replaced question or old success feedback",()=>{
 const {clips}=lesson.story.sukuJourney;
 assert.deepEqual(Object.keys(clips).filter(k=>/^(?:soalan|betul)-[0-4](?:-|$)/.test(k)),[]);
 for(let i=5;i<10;i++)assert.ok(clips["soalan-"+i+"-stem"]&&clips["betul-"+i]);
 const renderer=readFileSync("src/components/lesson/ReviewedStudioJourney.jsx","utf8");
 const figures=readFileSync("src/components/lesson/KenaliWaktuAssessmentVisual.jsx","utf8");
 assert.match(renderer,/assessed_visual\?\.kind==="kenali-waktu-transfer-v1"/);
 assert.match(figures,/bg-no-repeat/);
 assert.match(figures,/backgroundSize:"200% 300%"/);
 assert.match(figures,/aria-label="Bandingkan gambar A dan B"/);
});

test("New core audio is one continuous Leda 3.8 master and feedback is separate",async()=>{
 const {kenaliWaktuAudioGaps,kenaliWaktuTransferTake}=await import("../src/lib/kenaliWaktuTransferAudio.mjs");
 const media=lesson.story.sukuJourney;
 assert.deepEqual(kenaliWaktuAudioGaps(lesson.questions,media),[]);
 for(const [i,q] of lesson.questions.slice(0,5).entries()){
  const take=media.transferTakes["soalan-"+i];
  assert.equal(kenaliWaktuTransferTake(q,take),take);
  assert.notEqual(take.url,take.feedback.url);
  assert.equal(take.windows.length,q.options.length);
  assert.equal(kenaliWaktuTransferTake({...q,options:[...q.options].reverse()},take),null);
  assert.equal(kenaliWaktuTransferTake(q,{...take,feedback:{...take.feedback,input:"Maklum balas soalan lama."}}),null);
 }
 const {["soalan-4"]:ignored,...missing}=media.transferTakes;
 assert.deepEqual(kenaliWaktuAudioGaps(lesson.questions,{...media,transferTakes:missing}),["soalan-4-rakaman-induk"]);
});
