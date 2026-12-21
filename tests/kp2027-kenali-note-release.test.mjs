import test from "node:test";
import assert from "node:assert/strict";
import {MISSION, tenCountStep, practiceOptions} from "../src/lib/kp2027Chapter1.js";
import { canOpenKp2027Kenali } from "../src/lib/kp2027KenaliRoute.mjs";
test("Kenali 1–9 matches counts, names and nine writing cards",()=>{
  assert.deepEqual(MISSION.cpa.map(x=>x.count),[3,6,9]);
  assert.equal(MISSION.words.length,10);
  assert.deepEqual(MISSION.writingPractice.map(x=>x.number),[1,2,3,4,5,6,7,8,9]);
  assert.deepEqual(tenCountStep([0],0,3,true),[0]);
  assert(!practiceOptions(9).includes("10"));
});
test("learner access uses the existing verified student record",()=>{
  const data={success:true,user:{id:"qa",education_level:"Tahun 1"}};
  assert.equal(canOpenKp2027Kenali("qa",data),true);
  assert.equal(canOpenKp2027Kenali("other",data),false);
  assert.equal(canOpenKp2027Kenali("qa",{...data,success:false}),false);
  assert.equal(canOpenKp2027Kenali("qa",{...data,user:{...data.user,education_level:"Tahun 2"}}),false);
});
