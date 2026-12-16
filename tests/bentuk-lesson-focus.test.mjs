import assert from "node:assert/strict";
import test from "node:test";
import {bentukFocusAt,bentukFocusPlans} from "../src/data/kssr/bentukFocus.mjs";
import {bentukChoiceIndices,bentukCorrectFeedback,emptyBentukTask} from "../src/data/kssr/bentukTask.mjs";
for(const [name,plan] of Object.entries(bentukFocusPlans))test(name+" bound to measured clip and clears on CTA",()=>{
 const url="https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/"+plan.clip;
 assert.equal(bentukFocusAt(plan,url,0),null);
 assert.equal(bentukFocusAt(plan,url,null),null);
 assert.equal(bentukFocusAt(plan,url,plan.windows[0].start)?.index,0);
 assert.equal(bentukFocusAt(plan,url,plan.windows[0].end),null);
 assert.equal(bentukFocusAt(plan,url,plan.windows[1].start)?.index,1);
 assert.equal(bentukFocusAt(plan,url,plan.windows[1].end),null);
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
