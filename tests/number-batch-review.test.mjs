import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {numberWord,splitTen,validNumberReview,makeNumberTask} from "../base44/shared/numberBatchReview.mjs";
const d=JSON.parse(readFileSync(new URL("../src/data/nombor-100-kelompok-disemak.json",import.meta.url)));
test("three reviewed drafts retain exact prerequisites and mathematical values",()=>{
 assert.equal(validNumberReview(d),true);assert.equal(numberWord(0),"sifar");assert.equal(numberWord(10),"sepuluh");assert.equal(numberWord(100),"seratus");
 for(let i=0;i<=100;i++){const [a,b]=splitTen(i);assert.equal(a*10+b,i);}
});
test("typed and selected answers are derived without ambiguity",()=>{
 for(const [key,l] of Object.entries(d))l.items.forEach((p,i)=>{const q=makeNumberTask(key,p,i);if(q.choices)assert.equal(q.choices.filter(a=>a===q.answer).length,1);else assert.notEqual(q.cue,q.answer);});
 const copy=structuredClone(d);copy.combine.items[2]={a:6,b:0};assert.equal(validNumberReview(copy),false);
});