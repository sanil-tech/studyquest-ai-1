import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {KENALI_WAKTU_DRAFT} from "../src/data/kssr/kenaliWaktuDraft.mjs";
import {JAM_CLIPS, JAM_QUESTIONS, JAM_TASKS} from "../src/data/kssr/kenaliJamDraft.mjs";
import {READ_CLIPS, READ_QUESTIONS, READ_TASKS} from "../src/data/kssr/sebutTulisWaktuDraft.mjs";
import {spokenChoicePlan} from "../src/lib/spokenChoicePlan.mjs";
const KW=KENALI_WAKTU_DRAFT;
const cases=[
 ["kenali-waktu",KW.story.sukuJourney.clips,KW.questions,[]],
 ["kenali-jam",JAM_CLIPS,JAM_QUESTIONS,JAM_TASKS.flatMap((t,i)=>t.hand?[["cuba-"+i,["Jarum pendek","Jarum panjang"]]]:[])],
 ["sebut-tulis-waktu",READ_CLIPS,READ_QUESTIONS,READ_TASKS.flatMap((t,i)=>[
   ["cuba-"+i+"-0",t.mode==="set"?t.choices:t.hours],["cuba-"+i+"-1",t.mode==="set"?t.hours:t.choices]])],
];
for(const [slug,clips,questions,steps] of cases)test(slug+" only emphasizes the choice being read",()=>{
 const ev=JSON.parse(fs.readFileSync(new URL("../docs/studyquest/bab5-leda/"+slug+"-take-masters.json",import.meta.url)));
 const keys=[...questions.map((q,i)=>["soalan-"+i,q.options]),...steps];
 assert.deepEqual(Object.keys(ev).sort(),keys.map(x=>x[0]).sort());
 for(const [k,options] of keys){
  const p=spokenChoicePlan(clips,k,options,k.startsWith("soalan")?k+"-stem":k);
  const group=ev[k];
  assert.deepEqual(p.map(x=>x.option),[null,...options.map((_,i)=>i)]);
  assert.deepEqual(p.map(x=>x.key),group.parts.map(t=>t.slot));
  assert.deepEqual(p.map(x=>x.url),group.verified_slices.parts.map(t=>t.url));
  assert.ok(p.every(x=>!Object.hasOwn(x,"correct_index")));
 }
});
