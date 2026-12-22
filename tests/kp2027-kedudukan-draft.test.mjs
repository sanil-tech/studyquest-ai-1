import test from "node:test";
import assert from "node:assert/strict";
import * as K from "../base44/shared/kp2027KedudukanModel.mjs";
import {kedudukanRecorded} from "../src/data/kp2027KedudukanRecorded.mjs";
import {susunanRecorded} from "../src/data/kp2027SusunanRecorded.mjs";
test("DK: ten ordinal names, both start directions; no numeric ordinal symbols",()=>{
 assert.deepEqual(K.ORDINAL,["pertama","kedua","ketiga","keempat","kelima","keenam","ketujuh","kelapan","kesembilan","kesepuluh"]);
 for(const start of ["near","far"])for(let i=0;i<10;i++){
  const obj=K.objectAt(K.LABELS,start,K.ORDINAL[i]);assert.equal(K.positionOf(K.LABELS,start,obj),i);
 }
 assert.equal(K.objectAt(K.LABELS,"bad","pertama"),undefined);assert.equal(K.positionOf(K.LABELS,"near","tiada"),undefined);
 assert.equal(K.SCOPE.sp,"1.1.4");assert.equal(K.SCOPE.edition,"KP2027");
});
test("worked examples introduce all words, exact single focus, count vs ordinal and direction change",()=>{
 const words=K.demos.flatMap(d=>d.positions.map(x=>x.text));
 for(const word of K.ORDINAL)assert.ok(words.some(s=>s.endsWith("tempat "+word+".")));
 for(const d of K.demos)for(const p of d.positions.filter(x=>x.focus.startsWith("item:"))){
  const item=p.focus.slice(5);assert.ok(d.items.includes(item));assert.ok(p.text.endsWith("tempat "+K.ORDINAL[K.positionOf(d.items,d.start,item)]+"."));
 }
 assert.equal(K.demos.find(d=>d.id==="d-reverse").start,"far");
 assert.ok(K.demos[0].summary.includes("tidak sama"));
});
test("core covers 10 positions, choosing object and word, directions, and quantity misconception; no answer in ask",()=>{
 const ord=K.core.filter(q=>/^p(?:0[1-9]|10)$/.test(q.id)).map(x=>x.rank);assert.deepEqual([...ord].sort((a,b)=>a-b),[0,1,2,3,4,5,6,7,8,9]);assert.notDeepEqual(ord,[0,1,2,3,4,5,6,7,8,9]);
 assert.equal(K.core.length,12);assert.equal(K.practice.length,6);assert.equal(K.bonus.length,3);assert.equal(K.recalls.length,4);
 const all=[...K.practice,...K.core,...K.bonus,K.finishQ];
 for(const q of all){
  assert.equal(new Set(q.items).size,q.items.length);assert.ok(q.items.length<=10);
  assert.equal(new Set(q.options).size,q.options.length);assert.equal(q.options.filter(x=>x===q.answer).length,1);
  const expected=q.kind==="object"?K.objectAt(q.items,q.start,q.word):q.kind==="rank"?K.ORDINAL[K.positionOf(q.items,q.start,q.item)]:K.countWords[q.items.length];
  assert.equal(expected,q.answer);assert.ok(!new RegExp("\\b"+q.answer+"\\b").test(q.ask));
  assert.deepEqual(K.questionCues(q).slice(1).map(x=>x.focus),q.options.map((_,i)=>"option:"+i));
 }
 assert.equal(K.finishQ.answer,"bunga");assert.ok(!K.missionSafe.includes("bunga"));
});
test("stable standalone bank, answer verification, bonus independent from core, guided retry observation",()=>{
 assert.equal(K.bank.length,15);assert.equal(new Set(K.bank.map(x=>x.id)).size,15);
 const results=K.core.map(q=>({id:q.id,answer:q.answer,independent:true}));
 assert.equal(K.checkResponses("core",results),true);
 results[0].independent=false;assert.equal(K.checkResponses("core",results),true);
 results[1].answer="invalid";assert.equal(K.checkResponses("core",results),false);
 assert.equal(K.checkResponses("bonus",results),false);
 assert.ok(K.checkResponses("bonus",K.bonus.map(q=>({id:q.id,answer:q.answer,independent:true}))));
});
test("approved audio exact reuse only; all draft scripts and focus targets valid",()=>{
 assert.equal(Object.keys(kedudukanRecorded).length,140);
 for(const text of [K.wrong,K.bonusIntro])assert.deepEqual(kedudukanRecorded[text],susunanRecorded[text]);
 for(const clip of Object.values(kedudukanRecorded)){assert.equal(clip.voice,"Leda");assert.equal(clip.model,"gemini_3_8_flash_tts");assert.equal(clip.playbackRate,.88);assert.match(clip.sha256,/^[a-f0-9]{64}$/);assert.ok(clip.seconds>0);}
 const plan=K.scriptPlan();assert.equal(new Set(plan.map(x=>x.id)).size,plan.length);
 assert.ok(plan.every(x=>x.segments.length&&x.segments.every(a=>a.text.trim().length)));
 const texts=new Set(plan.flatMap(x=>x.segments.map(y=>y.text)));
 assert.ok(texts.has(K.greeting)&&texts.has(K.closing)&&texts.has(K.transfer));assert.deepEqual(new Set(Object.keys(kedudukanRecorded)),texts);
 assert.equal(K.bank.some(x=>x.phase==="core"&&x.canonical.startsWith("c")),false);
});

test("S321 contexts and answer positions balanced, stable IDs, no changed physical order",()=>{
 const ranks=K.core.filter(q=>q.kind==="rank"),positions=ranks.map(q=>q.options.indexOf(q.answer));
 assert.deepEqual([0,1,2].map(i=>positions.filter(x=>x===i).length),[2,2,2]);
 assert.deepEqual(new Set(K.core.map(q=>q.context)),new Set(["bag","train","car"]));
 assert.equal(new Set([...K.practice,...K.core,...K.bonus].filter(q=>q.kind==="quantity").map(q=>q.options.indexOf(q.answer))).size,3);
 for(const q of [...K.practice,...K.core,...K.bonus]){const noun=K.CONTEXTS[q.context].noun;assert.ok(q.ask.includes(noun));assert.ok(q.reason.toLowerCase().includes(noun));if(q.kind==="object")assert.ok(K.questionCues(q).slice(1).every(x=>x.text.startsWith(noun+" bertanda ")));}
 const d=K.demos.find(x=>x.id==="d-reverse");assert.equal(d.positions[0].focus,"shift-start");assert.equal(K.positionOf(d.items,"near","bunga"),4);assert.equal(K.positionOf(d.items,"far","bunga"),0);
 const old=d.items.slice();assert.equal(K.objectAt(d.items,"far","pertama"),"bunga");assert.deepEqual(d.items,old);
 assert.equal(K.SCOPE.revision,"s321-review-2");assert.ok(K.bank.every(x=>x.revision===K.SCOPE.revision&&x.context));
});
