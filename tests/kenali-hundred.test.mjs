import test from "node:test";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { HUNDRED_META, isKenaliHundred, modelHundred, regroupNinetyNine, readHundredPlan, makeHundredQuestions } from "../base44/shared/kenaliHundred.mjs";
const plan={items:[25,37,40,63,100,51,74,80,99,96].map((number,i)=>({number,format:i%2?"perkataan":"angka"}))};
test("matches the exact catalogue subtopic, not shared SP alone",()=>{
  assert.ok(isKenaliHundred(HUNDRED_META)); assert.equal(isKenaliHundred({...HUNDRED_META,subtopic:"Kenali 11 hingga 20"}),false);
});
test("all 80 stable diagrams represent the correct count",()=>{
  for(let n=21;n<=100;n++){const m=modelHundred(n);assert.equal(m.trays*10+m.loose,n);assert.ok(m.loose<10);}
  assert.equal(modelHundred(21).word,"dua puluh satu");
  assert.equal(modelHundred(70).word,"tujuh puluh");
  assert.equal(modelHundred(100).word,"seratus");
  assert.throws(()=>modelHundred(101),RangeError);
});
test("99 to 100 exchanges 10 loose seeds for one filled tray",()=>{
  const {before,added,after}=regroupNinetyNine(); assert.equal(before.loose+added,10);
  assert.equal(after.trays,before.trays+1);assert.equal(after.loose,0);
});
test("5+5 keeps a single correct option; rejects wrong scope or AI answer fields",()=>{
  assert.equal(readHundredPlan({...plan,answers:[]}),null);
  assert.equal(readHundredPlan({items:plan.items.map((x,i)=>i===1?{...x,number:22}:i===3?{...x,number:28}:x)}),null);
  assert.equal(readHundredPlan({items:plan.items.map((x,i)=>i===4?{...x,number:98}:x)}),null);
  assert.equal(readHundredPlan({items:plan.items.map((x,i)=>i===4?{...x,answer:"seratus"}:x)}),null);
  const questions=makeHundredQuestions(plan);
  assert.equal(questions.length,10);
  questions.forEach(q=>{assert.equal(new Set(q.options).size,3);assert.equal(q.options[q.correctIndex],q.format==="angka"?String(q.number):q.word);});
});
test("reviewed draft covers a mixed number outside the twenties in core and diagnoses two errors for 83",()=>{
  const reviewed=JSON.parse(readFileSync(new URL("../src/data/kenali-21-100-draf-disemak.json",import.meta.url),"utf8"));
  const q=makeHundredQuestions(reviewed);
  assert.deepEqual(q.slice(0,5).map(x=>x.number),[25,57,40,100,22]);
  assert.deepEqual([...q.find(x=>x.number===83).options].sort(),["38","80","83"]);
});
