import test from "node:test";
import assert from "node:assert/strict";
import {readJourneyCheckpoint,validJourneyCheckpoint,mergeJourneyCheckpoint} from "../base44/shared/zeroJourneyCheckpoint.mjs";
const q=[0,1,0,1,0].map(correct=>({choices:["A","B"],correct}));
const journey={coreQuestions:q,optionalQuestions:q};
const cp=(stage,round="core",core=[],bonus=[])=>({stage,round,core,bonus});
const solved=n=>q.slice(0,n).map(x=>({first:1-x.correct,solved:x.correct}));
test("all five stops are representable and an earlier delayed write cannot erase progress",()=>{
  for(let i=0;i<5;i++)assert.equal(validJourneyCheckpoint(cp(i),journey),true);
  const kept=cp(4,"core",solved(2));
  assert.equal(mergeJourneyCheckpoint(kept,cp(1),journey),kept);
  assert.equal(mergeJourneyCheckpoint(kept,cp(4,"core",solved(1)),journey),kept);
  assert.equal(mergeJourneyCheckpoint(kept,cp(4,"core",solved(3)),journey).core.length,3);
});
test("checkpoint only resumes the current version and keeps first-attempt feedback",()=>{
  const saved=cp(4,"practice",solved(5),solved(2));
  const row={journey_checkpoint_version:"v1",journey_checkpoint_json:JSON.stringify(saved)};
  assert.deepEqual(readJourneyCheckpoint(row,"v1"),saved);
  assert.equal(readJourneyCheckpoint(row,"v2"),null);
  assert.equal(saved.bonus.length+1,3);
});
test("rejects invented answers, additional identity fields and bonus before core",()=>{
  assert.equal(validJourneyCheckpoint({...cp(0),student_id:"other"},journey),false);
  assert.equal(validJourneyCheckpoint(cp(4,"practice",solved(4),solved(1)),journey),false);
  assert.equal(validJourneyCheckpoint(cp(4,"core",[{first:1,solved:1}]),journey),false);
  assert.equal(validJourneyCheckpoint(cp(1,"core",solved(1)),journey),false);
});
