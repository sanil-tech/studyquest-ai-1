import test from "node:test";
import assert from "node:assert/strict";
import { prepareZeroQuestionBank } from "../src/lib/prepareZeroQuestionBank.js";
import { validateKenaliSifarQuestionBank } from "../src/lib/kenaliSifarDraftValidation.js";
import { ZERO_QUESTIONS_R2, readZeroDiagram } from "../base44/shared/kenaliSifarLessonReview.mjs";

test("bad AI diagram/question/answer is replaced as one reviewed unit",()=>{
  const raw=structuredClone(ZERO_QUESTIONS_R2);
  raw[0].correct_index=2;
  raw[2].visual.count=4;
  raw[2].visual.target="isi";
  raw[2].stem="Berapa buah cawan yang kamu lihat?";
  raw[2].explanation="Ada tiga mangkuk.";
  const out=prepareZeroQuestionBank(raw);
  assert.equal(out.questions.length,10);
  assert.equal(out.reviewedCount,10);
  assert.deepEqual(out.questions,ZERO_QUESTIONS_R2);
  assert.equal(validateKenaliSifarQuestionBank(out.questions,{revised:true}).valid,true);
  for(const q of out.questions.filter(q=>q.visual)){
    const v=readZeroDiagram(q.visual);
    assert.equal(q.options[q.correct_index],String(v.target==="bekas"?1:v.count));
  }
});
test("keeps good standalone variations, rejects duplicates and visual references",()=>{
  const raw=structuredClone(ZERO_QUESTIONS_R2);
  raw[1]={...raw[1],stem:"Tiada guli di dalam beg. Pilih angka untuk bilangannya."};
  raw[4]={...raw[1]};
  raw[8]={...raw[8],stem:"Lihat rajah. Berapa buah kotak yang kamu lihat?"};
  const out=prepareZeroQuestionBank(raw);
  assert.equal(out.aiTextCount,1);
  assert.equal(out.questions[1].stem,raw[1].stem);
  assert.deepEqual(out.questions[4],ZERO_QUESTIONS_R2[4]);
  assert.deepEqual(out.questions[8],ZERO_QUESTIONS_R2[8]);
  assert.equal(validateKenaliSifarQuestionBank(out.questions,{revised:true}).valid,true);
});
test("partial AI bank cannot publish incomplete questions or displace diagram anchors",()=>{
  const out=prepareZeroQuestionBank([{}]);
  assert.deepEqual(out.questions,ZERO_QUESTIONS_R2);
  assert.equal(validateKenaliSifarQuestionBank(out.questions,{revised:true}).valid,true);
});
