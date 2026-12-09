import test from "node:test";
import assert from "node:assert/strict";
import {TULIS_META,TULIS_PROMPT,isTulisTwenty,readTulisPlan,writingTask,checkWriting,buildTulisDraft,readTulisDraft} from "../base44/shared/tulisTwenty.mjs";
const items=[13,12,14,11,20,15,16,17,18,19].map((number,i)=>({number,format:[0,2,6,9].includes(i)?"angka":"perkataan"}));
test("writes scoped to the full identity; same SP is insufficient",()=>{
  assert.ok(isTulisTwenty(TULIS_META));
  assert.ok(!isTulisTwenty({...TULIS_META,subtopic:"Tulis 0 hingga 10"}));
  assert.ok(!isTulisTwenty({...TULIS_META,subtopic:"Kenali 11 hingga 20"}));
  assert.match(TULIS_PROMPT,/11\/perkataan dan 20\/perkataan/);
});
test("plan requires exact coverage, 5+5 and no AI-supplied answers",()=>{
  assert.equal(readTulisPlan({items}).length,10);
  assert.equal(readTulisPlan({items:items.slice(1)}),null);
  assert.equal(readTulisPlan({items:[...items.slice(0,9),items[0]]}),null);
  assert.equal(readTulisPlan({items:items.map((x,i)=>i?x:{...x,answer:"13"})}),null);
});
test("typing distinguishes digits, order, spaces and known exceptions",()=>{
  const digits=writingTask(13,"angka"), words=writingTask(13,"perkataan");
  assert.equal(checkWriting(digits," 13 ").correct,true);
  for(const x of ["31","1 3","013","", "tiga belas"])assert.equal(checkWriting(digits,x).correct,false);
  assert.equal(checkWriting(words," TIGA  BELAS ").correct,true);
  assert.match(checkWriting(words,"tigabelas").message,/ruang/);
  assert.match(checkWriting(writingTask(11,"perkataan"),"se belas").message,/satu perkataan/);
  assert.equal(checkWriting(writingTask(20,"perkataan"),"dua belas").correct,false);
});
test("eight-block draft with 4 flashcards and 10 writing exercises; changed answer rejected",()=>{
  const d=buildTulisDraft({items});
  assert.equal(d.length,8);assert.equal(d[5].content.questions.length,10);assert.equal(d[6].content.cards.length,4);
  assert.ok(readTulisDraft(d));
  const altered=structuredClone(d);altered[5].content.questions[0].answer="31";assert.equal(readTulisDraft(altered),null);
});
