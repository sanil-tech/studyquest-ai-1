import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {reviewedNumberBank} from "../base44/shared/reviewedNumberBank.mjs";
import {core,bonus} from "../src/data/susunanNombor.mjs";
const j=name=>JSON.parse(readFileSync(new URL("../src/data/"+name,import.meta.url)));
const inputs={batch:j("nombor-100-kelompok-disemak.json"),hundred:j("kenali-21-100-draf-disemak.json"),
 place:{guided:32,pair:85,ones:49,zero:70,tens:24,mirror:36},more:j("lebih-atau-kurang-pelan-disemak.json"),order:[...core,...bonus]};
test("carry all reviewed banks, their exact answers and five optional questions, excluding assessment",()=>{
 for(const m of ["compare","write","combine","hundred","place","more","order","pattern","estimate","round"]){
  const bank=reviewedNumberBank(m,inputs);
  assert.equal(bank?.length,10,m);
  assert.equal(bank.filter(q=>q.round==="core").length,5,m);
  assert.equal(bank.filter(q=>q.round==="bonus").length,5,m);
 }
 assert.deepEqual(reviewedNumberBank("order",inputs)[0].correct,["19","20","21","22"]);
 assert.equal(reviewedNumberBank("write",inputs)[0].format,"written");
 assert.equal(reviewedNumberBank("estimate",inputs)[0].correct,"Lebih daripada 10");
 assert.equal(reviewedNumberBank("solve",inputs),null);
});
test("rejects missing or changed input handoffs rather than inventing exercises",()=>{
 assert.equal(reviewedNumberBank("order",{order:core}),null);
 assert.equal(reviewedNumberBank("write"),null);
 assert.equal(reviewedNumberBank("more",{more:{items:[]}}),null);
});
