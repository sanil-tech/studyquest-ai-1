import test from "node:test";
import assert from "node:assert/strict";
import { patternDraft,patternQuestions,patternCore,patternBonus } from "../base44/shared/polaNomborDraft.mjs";

test("both skills and 5+5 without rewards",()=>{
  assert.deepEqual(patternDraft.curriculum,["1.9.1","1.9.2"]);
  for(const bank of [patternCore,patternBonus]){
    assert.equal(bank.length,5);
    assert.equal(new Set(bank.map(q=>q.sp)).size,2);
  }
});
test("all terms and blanks align to one deterministic answer",()=>{
  for(const q of patternQuestions){
    assert.equal(q.options.length,3);
    assert.equal(new Set(q.options).size,3);
    assert.equal(q.options.filter(v=>v===q.answer).length,1,q.id);
    assert.ok(q.terms.every(x=>Number.isInteger(x)&&x>=0&&x<=100));
    if(q.rule.repeat){
      assert.ok(q.terms.every((v,i)=>v===q.rule.repeat[i%q.rule.repeat.length]));
      assert.ok(q.rule.length>=q.rule.repeat.length*2);
    } else {
      assert.ok(q.terms.slice(1).every((v,i)=>v-q.terms[i]===q.rule.step));
    }
    if(q.gap===null) assert.ok(q.shown.every(Number.isInteger));
    else {
      assert.equal(q.shown.filter(v=>v===null).length,1);
      assert.equal(q.terms[q.gap],q.answer);
      assert.ok(q.voice.question.includes("ruang kosong"));
    }
    assert.ok(q.voice.correct.includes(q.explanation));
    assert.equal(q.voice.options.length,3);
  }
});
test("original teacher key remains as reviewed",()=>{
  assert.deepEqual(patternCore.map(q=>q.answer),["2, 5",4,"Naik dua",38,42]);
  assert.deepEqual(patternBonus.map(q=>q.answer),["1, 4, 6",6,"Naik lima",76,53]);
});
test("teaching diagrams match visible groups and signed steps",()=>{
  const {repeat,repeatThree}=patternDraft.examples;
  assert.deepEqual(repeat.group.map(x=>x.count),[3,2]);
  assert.equal(repeat.copies,3);
  assert.deepEqual(patternDraft.steps[1].visual,Array.from({length:3},()=>[3,2]).flat());
  assert.deepEqual(repeatThree.group,[1,3,5]);
  assert.equal(repeatThree.copies,2);
  for(const {visual,delta} of patternDraft.steps.slice(2,4)){
    assert.ok(visual.every(n=>n>=1&&n<=100));
    assert.ok(visual.slice(1).every((n,i)=>n-visual[i]===delta));
  }
  assert.deepEqual(patternDraft.steps.slice(2,4).map(s=>s.delta),[2,-5]);
});

test("story and mission are separate, with a matching voice script",()=>{
  assert.match(patternDraft.story,/papan tanda jatuh/);
  assert.match(patternDraft.mission,/Isi nombor yang hilang/);
  assert.ok(patternDraft.openingVoice.includes(patternDraft.story));
  assert.ok(patternDraft.openingVoice.includes(patternDraft.mission));
  assert.equal(patternDraft.steps[0].action,"Mula misi");
});
