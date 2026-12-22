import test from "node:test";
import assert from "node:assert/strict";
import {SCOPE,explore,review,trial,mission} from "../src/data/kp2027SusunanDraft.mjs";
test("Susunan KP2027 covers order and the four permitted direction-step combinations",()=>{
 assert.equal(SCOPE.sp,"1.1.3");
 assert.deepEqual(explore[2].values,[29,30,31]);
 assert.match(mission.challenge,/29 dan 31/);
 assert.doesNotMatch(mission.challenge,/\b30\b/);
 const skills=[];
 for(const q of [...review,trial]){
  assert.equal(new Set(q.choices).size,q.choices.length);
  for(const n of [...q.values.filter(x=>x!==null),...q.choices,...q.answer]) assert.ok(Number.isInteger(n)&&n>=0&&n<=100);
  if(q.kind==="sort"){
   assert.deepEqual([...q.choices].sort((a,b)=>a-b),[...q.answer].sort((a,b)=>a-b));
   const dir=q.title.includes("menaik")?1:-1;
   assert.ok(q.answer.slice(1).every((n,i)=>Math.sign(n-q.answer[i])===dir));
   assert.notDeepEqual(q.choices,q.answer);
  }else{
   const dir=q.title.includes("menaik")?1:-1,step=q.title.includes("sepuluh")?10:1;
   assert.equal(q.values.filter(x=>x===null).length,1);
   const choices=q.choices.filter(choice=>{
    const xs=q.values.map(n=>n??choice);
    return xs.slice(1).every((n,i)=>n-xs[i]===dir*step);
   });
   assert.deepEqual(choices,q.answer);
   skills.push(dir*step);
  }
 }
 assert.deepEqual([...new Set(skills)].sort((a,b)=>a-b),[-10,-1,1,10]);
});
