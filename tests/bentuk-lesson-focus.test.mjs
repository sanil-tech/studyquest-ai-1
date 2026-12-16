import assert from "node:assert/strict";
import test from "node:test";
import {bentukFocusAt,bentukFocusPlans} from "../src/data/kssr/bentukFocus.mjs";
import {bentukChoiceIndices,bentukCorrectFeedback,emptyBentukTask} from "../src/data/kssr/bentukTask.mjs";
for(const [name,plan] of Object.entries(bentukFocusPlans))test(name+" bound to measured clip and clears on CTA",()=>{
 const url="https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/"+plan.clip;
 assert.equal(bentukFocusAt(plan,url,0),null);
 assert.equal(bentukFocusAt(plan,url,null),null);
 for(const [i,w] of plan.windows.entries()){
  const early=bentukFocusAt(plan,url,w.start);
  assert.equal(early,w);assert.ok(plan.tokens[w.index]);
  assert.ok(w.start<w.end);if(i)assert.ok(plan.windows[i-1].end<w.start);
  assert.equal(bentukFocusAt(plan,url,w.end),null);
 }
 if(plan.duration)assert.ok(plan.windows.at(-1).end<plan.duration);
 assert.match(plan.sha256,/^[a-f0-9]{64}$/);
 assert.equal(bentukFocusAt(plan,"https://example.com/"+plan.clip,2),null);
});
test("hide used choices except repeats; reset restores all",()=>{
 const state={picked:["A"]}; const items=["A","B","C"];
 assert.deepEqual(bentukChoiceIndices({items,mode:"accepted-pairs"},state),[1,2]);
 assert.deepEqual(bentukChoiceIndices({items,tapOrder:["A","B"]},state),[1,2]);
 assert.deepEqual(bentukChoiceIndices({items,tapOrder:["A","A","B"]},state),[0,1,2]);
 assert.deepEqual(bentukChoiceIndices({items,mode:"creative-pattern-2d"},state),[0,1,2]);
 assert.deepEqual(bentukChoiceIndices({items,mode:"accepted-pairs"},emptyBentukTask()),[0,1,2]);
});
test("add short positive praise without doubling it",()=>{
 assert.equal(bentukCorrectFeedback("Dadu berbentuk kubus."),"Betul! Dadu berbentuk kubus.");
 assert.equal(bentukCorrectFeedback("Bagus. Bentuk itu ada tiga sisi."),"Bagus. Bentuk itu ada tiga sisi.");
});
