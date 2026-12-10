import test from "node:test";
import assert from "node:assert/strict";
import {ADD_SUB_CHAPTER} from "../src/data/kssr/tambahTolakTahun1.mjs";
import {buildQuestionDiagram} from "../src/data/kssr/tambahTolakRajahSoalan.mjs";

test("132 question diagrams are made from given facts, never the answer key",()=>{
  let count=0;
  for(const lesson of ADD_SUB_CHAPTER)for(const q of [lesson.practice,...lesson.core,...lesson.bonus]){
    const guarded=new Proxy(q,{get(t,k){if(k==="answer"||k==="choices"||k==="feedback")throw Error("Spoiler field read");return t[k];}});
    const d=buildQuestionDiagram(guarded,lesson.id);
    assert.ok(d?.kind,lesson.id+" · "+q.stem);
    if(q.proof?.blank==="start")assert.equal(d.top.n,null);
    if(q.proof?.blank==="term")assert.equal(d.move.n,null);
    if(d.kind==="jump"){
      assert.equal(d.start,q.proof.values[0]);
      assert.equal(d.stepCount,q.proof.values[1]);
      assert.equal("path" in d,false);
      assert.equal("end" in d,false);
    }
    if(d.kind==="place-inputs")assert.deepEqual(d.values,q.proof.values);
    count++;
  }
  assert.equal(count,132);
});
test("the equality question shows the exact givens separated by an unfilled symbol",()=>{
  const lesson=ADD_SUB_CHAPTER[0];
  const d=buildQuestionDiagram(lesson.core[3],lesson.id);
  assert.equal(d.kind,"symbol-gap");
  assert.deepEqual(d.left,[4,1]);
  assert.deepEqual(d.right,[5]);
  assert.equal("operator" in d,false);
});
test("taking away shows only start and removal, and comparison does not reveal a difference",()=>{
  const lesson=ADD_SUB_CHAPTER.find(t=>t.id==="kenali-tolak");
  const d=buildQuestionDiagram(lesson.core[0],lesson.id);
  assert.deepEqual(d.panels.map(p=>[p.n,p.shape]),[[5,"tray"],[2,"tin"]]);
  assert.deepEqual(buildQuestionDiagram(lesson.core[4],lesson.id).panels.map(p=>[p.n,p.icon]),[[9,"🌟"],[6,"🌟"]]);
});

test("problem-solving diagrams leave the choice of operation to the pupil",()=>{
  const lesson=ADD_SUB_CHAPTER.find(t=>t.id==="selesaikan");
  for(const q of [lesson.practice,...lesson.core.slice(0,3),...lesson.bonus.slice(0,3)]){
    const d=buildQuestionDiagram(q,lesson.id);
    assert.equal(d.kind,"panels");
    assert.equal(d.operator,undefined);
  }
});
