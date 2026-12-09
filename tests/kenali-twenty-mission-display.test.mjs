import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import {TWENTY_COPY,twentyAudioPlan,twentyAudioScripts,twentyAsset} from "../base44/shared/kenaliTwentyAudio.mjs";
import {buildTwentyDraft,TWENTY_REVIEWED_PLAN,readTwentyJourney} from "../base44/shared/kenaliTwentyLearning.mjs";
const journey=readFileSync(new URL("../src/components/lesson/KenaliTwentyJourney.jsx",import.meta.url),"utf8");
const lesson=buildTwentyDraft(TWENTY_REVIEWED_PLAN);
test("sapaan, lima peringkat Jejak Suku dan penutup ikut aliran yang sama",()=>{
 assert.match(journey,/copy.greeting/);assert.match(journey,/SukuTrail/);assert.match(journey,/\[0,1,2,2,3,4\]/);
 assert.match(journey,/<SukuMissionSuccess mission="twenty"/);assert.match(journey,/toggleLabel="Semak jumlah" retryLabel="Lihat gambar semula"/);
 const s=twentyAudioScripts(lesson.blocks);
 assert.ok(s.misi.startsWith(TWENTY_COPY.greeting));
 assert.match(s.ten,/Sambung dengan sebelas/);
 assert.match(s["total-13"],/tiga belas/);assert.match(s["total-20"],/dua puluh/);
});
test("name and digit prompts avoid giving away the tested choice",()=>{
 const s=twentyAudioScripts(lesson.blocks);
 const bank=lesson.blocks[5].content.questions;
 for(const [i,q] of bank.entries()){
  if(q.skill==="name")assert.ok(!s["question-"+i].includes(q.cue));
  if(q.skill==="digit"){assert.ok(s["question-"+i].includes(q.cue));assert.doesNotMatch(s["question-"+i],/Pilihan jawapan/);}
 }
});
test("reopening preserves already generated approved assets without changing hashes",async()=>{
 const clean=await twentyAudioPlan(lesson.blocks); assert.ok(clean.misi); assert.equal(Object.keys(clean).length,66);
 const original=structuredClone(lesson);
 const asset={voice:"leda",hash:clean.misi,url:"https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/sample.wav"};
 original.blocks[0].content.suku_audio={misi:asset};
 assert.deepEqual(readTwentyJourney(original.blocks).blocks[0].content.suku_audio.misi,asset);
 assert.deepEqual(await twentyAudioPlan(original.blocks),clean);
 assert.ok(twentyAsset(asset,clean.misi));assert.ok(!twentyAsset(asset,clean.finish));
 assert.ok(!twentyAsset({...asset,url:"https://other.example/sample.wav"},clean.misi));
});
