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
test("Teroka counts each snack once, gates the reveal, and preserves six after moving one",async()=>{
 const {startCombineCount,combineExploreReducer:next,combineCanReveal}=await import("../src/lib/combineExplore.mjs");
 let state=startCombineCount([2,4]);
 const mark=(side,id)=>state=next(state,{type:"mark",side,id});
 const before=state;
 assert.equal(mark("right",0),before);
 assert.equal(next(state,{type:"reveal"}),state);
 mark("left",0);const first=state;assert.equal(mark("left",0),first);
 mark("left",1);[0,1,2,3].forEach(i=>mark("right",i));
 assert.equal(combineCanReveal(state),true);
 assert.equal(next(state,{type:"reveal"}).revealed,true);
 state=startCombineCount([3,3],true);
 assert.deepEqual(state.pair,[2,4]);
 assert.equal(mark("left",0).marks[0].length,0);
 state=next(state,{type:"move"});
 assert.deepEqual(state.pair,[3,3]);
 assert.equal(state.pair.reduce((a,b)=>a+b),6);
 assert.equal(next(state,{type:"move"}),state);
 state=startCombineCount([0,6]);
 [0,1,2,3,4,5].forEach(i=>mark("right",i));
 assert.equal(combineCanReveal(state),true);
});

test("snacks are directly clickable; no start button disappears before counting",()=>{
 const card=readFileSync(new URL("../src/components/admin/CombineExploreCard.jsx",import.meta.url),"utf8");
 assert.doesNotMatch(card,/setActive|>Kira satu demi satu<\/button>/);
 assert.match(card,/const ready=!state.waitingForMove&&\(side===0\|\|leftDone\)/);
 assert.match(card,/side===nextSide && [^\n]*Ketik snek di sini/);
 assert.match(card,/numeral\(marked.length\)/);
 assert.match(card,/complete && !state.revealed[^\n]*Lihat jumlah/);
});
