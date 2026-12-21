import assert from "node:assert/strict";
import {test} from "node:test";
import {readFileSync} from "node:fs";
import {makeHundredQuestions} from "../base44/shared/kenaliHundred.mjs";
import {alternateOptions,makeKp2027HundredQuestions,isKp2027HundredSlot,KP2027_HUNDRED_LESSON,KP2027_HUNDRED_VERSION,KP2027_HUNDRED_TOPIC,hundredDraftStages,hundredDraftPhases,regroupFrame,ratusGroupingFrame,reverseTens,hundredVoiceDraft} from "../src/lib/kp2027HundredDraft.mjs";
const plan=JSON.parse(readFileSync(new URL("../src/data/kenali-21-100-draf-disemak.json",import.meta.url),"utf8"));
const draft=readFileSync(new URL("../src/components/lesson/Kp2027HundredReview.jsx",import.meta.url),"utf8");
test("one existing topic, two sequential ranges, and seven teaching stages",()=>{
 assert.deepEqual(hundredDraftPhases.map(x=>x[0]),["21–50","51–100"]);
 assert.equal(hundredDraftStages.length,7);
 assert.match(draft,/Bahagian 1 · 21–50.*Bahagian 2 · 51–100/);
 assert.match(hundredVoiceDraft.sapaan,/dua puluh satu hingga seratus/);
 assert.match(draft,/Board trays=\{2\} loose=\{seed\?1:0\}/);
});
test("all 10 seeds are conserved during transfer and reduced motion has an equivalent result",()=>{
 for(const phase of ["start","loaded","moving","done"]){
  const f=regroupFrame(phase);
  assert.equal(f.trays*10+f.loose,f.total);
 }
 assert.deepEqual(regroupFrame("done"),{trays:10,loose:0,total:100});
 assert.match(draft,/prefers-reduced-motion: reduce/);
 assert.doesNotMatch(draft,/99\s*\+\s*1/);
 assert.deepEqual(reverseTens,[100,90,80,70,60,50,40,30,20,10]);
});
test("all ten tens become one hundred without adding any seeds",()=>{
 assert.deepEqual(ratusGroupingFrame("ready"),{ratus:0,puluh:10,sa:0,total:100});
 for (const phase of ["ready","moving","done"]){
  const {ratus,puluh,sa,total}=ratusGroupingFrame(phase);
  assert.equal(ratus*100+puluh*10+sa,total);
 }
 assert.deepEqual(ratusGroupingFrame("done"),{ratus:1,puluh:0,sa:0,total:100});
 assert.match(draft,/Kumpulkan 10 dulang/);
 assert.match(hundredVoiceDraft.ratusDone,/Satu ratus, sifar puluh, sifar sa/);
});
test("all displayed choices use numerals; rearrangement preserves correct response without legacy sequence",()=>{
 const legacy=makeHundredQuestions(plan);
 assert.ok(legacy.some(q=>q.options.some(x=>/[a-z]/i.test(x))));
 const qs=makeKp2027HundredQuestions(plan).map(alternateOptions);
 for(const q of qs) {
  assert.equal(new Set(q.options).size,3);
  assert.ok(q.options.every(x=>/^\d+$/.test(x)));
  assert.equal(q.options[q.correctIndex],String(q.number));
 }
 assert.notDeepEqual(qs.map(q=>q.correctIndex),legacy.map(q=>q.correctIndex));
 assert.match(draft,/data-kh27-spoken=\{speaking===i\?true:undefined\}/);
 assert.match(draft,/value\.trim\(\)==="54"/);
});

test("student rollout uses only the existing published Year 1 slot",()=>{
 const args={lesson:{id:KP2027_HUNDRED_LESSON,status:"published",year_level:"Tahun 1",topic_name:"Nombor hingga 100 — Kenali 21 hingga 100"},context:{topic_id:KP2027_HUNDRED_TOPIC,subject_name:"Matematik"},version:KP2027_HUNDRED_VERSION,topic:KP2027_HUNDRED_TOPIC,isPreview:false};
 assert.equal(isKp2027HundredSlot(args),true);
 for(const invalid of [{isPreview:true},{version:"another"},{topic:"another"},{lesson:{...args.lesson,id:"another"}},{lesson:{...args.lesson,status:"draft"}},{context:{...args.context,subject_name:"Sains"}}])assert.equal(isKp2027HundredSlot({...args,...invalid}),false);
});
