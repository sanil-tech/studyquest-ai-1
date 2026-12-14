import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {KALENDAR_DRAFT,SOLVE_TIME_DRAFT} from '../src/data/kssr/bab5KalendarDraf.mjs';
import {spokenChoicePlan} from '../src/lib/spokenChoicePlan.mjs';
for(const [d,count,total] of [[KALENDAR_DRAFT,13,141],[SOLVE_TIME_DRAFT,14,108]])test(d.subtopic+" plays grouped options in displayed order without new spoken hints",()=>{
 const {kind,clips,scripts}=d.story.sukuJourney;
 const evidence=JSON.parse(fs.readFileSync(new URL("../docs/studyquest/bab5-leda/"+kind+"-take-masters.json",import.meta.url)));
 const entries=[...d.questions.map((q,i)=>["soalan-"+i,q.options]),...d.practice.seed_data.items.flatMap((x,i)=>x.steps?[]:[["cuba-"+i,x.options]])];
 assert.equal(entries.length,count);
 assert.equal(Object.keys(evidence).length,count);
 assert.equal(Object.keys(clips).length,total);
 assert.deepEqual(Object.keys(clips).sort(),Object.keys(scripts).sort());
 for(const [k,a] of entries){
  const p=spokenChoicePlan(clips,k,a);
  assert.deepEqual(p.map(x=>x.option),[null,...a.map((_,j)=>j)]);
  assert.deepEqual(p.map(x=>x.key),evidence[k].parts.map(x=>x.slot));
  const updated=d===KALENDAR_DRAFT&&["soalan-0","soalan-9"].includes(k);
  if(updated){
   assert.deepEqual(p.map(x=>scripts[x.key]),d.story.sukuJourney.calendarPresentation.deck[k].input.split("\n\n"));
   assert.equal(new Set(p.map(x=>x.url)).size,4);
  }else{
   assert.deepEqual(p.map(x=>x.url),evidence[k].verified_slices.parts.map(x=>x.url));
   assert.deepEqual(evidence[k].parts.map(x=>x.text),p.map(x=>scripts[x.key]));
  }
 }
 for(const [i,x] of d.practice.seed_data.items.entries())if(x.steps){
  assert.ok(clips["cuba-"+i+"-langkah"]);
  assert.equal(evidence["cuba-"+i],undefined);
 }
});
