import test from "node:test";
import assert from "node:assert/strict";
import {bonus,core,demo,generatorPrompt,susunan} from "../src/data/susunanNombor.mjs";
test("identiti, rujukan sela dan draf 5+5 tanpa ganjaran",()=>{
 assert.deepEqual(susunan.sp,["1.5.1","1.5.2"]);
 assert.deepEqual(susunan.stages[2].models.map(x=>x[0]),[1,2,5,10,4]);
 assert.equal(core.length,5);assert.equal(bonus.length,5);
 assert.equal(new Set([...demo,...core,...bonus].map(q=>q.id)).size,12);
 assert.match(susunan.reflection,/^Saya boleh/);
 assert.match(generatorPrompt,/jangan hasilkan audio/);
});
test("jawapan unik, arah sah, jurang tetap, penerangan dan skrip",()=>{
 for(const q of [...demo,...core,...bonus]){
  assert.equal(new Set(q.choices).size,q.choices.length);
  assert(q.choices.every(n=>Number.isInteger(n)&&n>=0&&n<=100));
  if(q.kind==="sort"){
   assert.deepEqual([...q.answer].sort((a,b)=>a-b),[...q.choices].sort((a,b)=>a-b));
   const sign=Math.sign(q.answer[1]-q.answer[0]);
   assert(q.answer.slice(1).every((n,i)=>Math.sign(n-q.answer[i])===sign));
   assert.equal(sign,q.prompt.includes("kecil ke besar")?1:-1);
  }else{
   assert(q.sequence.every(n=>Number.isInteger(n)&&n>=0&&n<=100));
   assert(q.sequence.slice(1).every((n,i)=>n-q.sequence[i]===q.delta));
   assert.equal(q.choices.filter(n=>n===q.answer).length,1);
   assert.equal(q.answer,q.sequence[q.gapAt]);
   assert(q.voice.question.includes("kosong"));
  }
  assert(q.voice.question&&q.voice.hint&&q.voice.explanation);
  assert.equal(q.voice.explanation,q.explanation);
 }
});

test("semua lengkung rajah menggunakan sela dan arah sebenar",()=>{
 for(const [step,up,down] of susunan.stages[2].models){
  for(const [row,delta] of [[up,step],[down,-step]]){
   assert.equal(row.length,3);
   assert(row.every(n=>Number.isInteger(n)&&n>=0&&n<=100));
   assert(row.slice(1).every((n,i)=>n-row[i]===delta));
  }
 }
 assert.match(susunan.story,/Troli/);
 assert.match(susunan.mission,/susun/);
});
