import test from "node:test";
import assert from "node:assert/strict";
import {SCOPE,explore,review,practice,bonus,recall,mission,finishQuestion,voiceScripts} from "../src/data/kp2027SusunanDraft.mjs";
test("SP 1.1.3 has six demonstrations with distinct sort and count patterns",()=>{
 assert.equal(SCOPE.sp,"1.1.3");
 assert.deepEqual(explore.map(x=>x.kind),["sort","sort","line","line","ten","ten"]);
 assert.deepEqual(explore[2].values,[28,29,30,31]);
 assert.deepEqual(explore[3].values,[31,30,29,28]);
 assert.ok(!/tiga puluh(?! satu)/.test(mission.story)); 
 assert.deepEqual(finishQuestion.answer,[30]);
 assert.equal(recall.length,4);
 assert.equal(practice.length,4);
});
test("12 core questions cover 2 instances of every skill; 3 bonus are independent",()=>{
 const all=[...practice,...review,...bonus,finishQuestion],skills=new Map();
 for(const q of all){
  assert.equal(new Set(q.choices).size,q.choices.length);
  assert.ok(q.read.includes("Pilihan nombor"));
  assert.ok(q.reason.startsWith("Wah, betul!"));
  for(const n of [...q.values.filter(x=>x!==null),...q.choices,...q.answer])assert.ok(Number.isInteger(n)&&n>=0&&n<=100);
  if(q.kind==="sort"){
   assert.deepEqual([...q.choices].sort((a,b)=>a-b),[...q.answer].sort((a,b)=>a-b));
   assert.ok(q.answer.slice(1).every((n,i)=>Math.sign(n-q.answer[i])===q.dir));
   assert.notDeepEqual(q.choices,q.answer);
  }else{
   assert.ok([1,10].includes(q.step));
   assert.equal(q.values.filter(x=>x===null).length,1);
   assert.deepEqual(q.choices.filter(choice=>{
    const xs=q.values.map(n=>n??choice);
    return xs.slice(1).every((n,i)=>n-xs[i]===q.dir*q.step);
   }),q.answer);
  }
  if(review.includes(q)){const k=q.kind+":"+q.dir+":"+q.step;skills.set(k,(skills.get(k)??0)+1);}
 }
 assert.equal(review.length,12);assert.equal(bonus.length,3);assert.equal(skills.size,6);
 assert.ok([...skills.values()].every(x=>x===2));
 assert.equal(new Set(all.map(q=>q.id)).size,all.length);
});
test("all narration scripts have stable identifiers and option-order cue targets",()=>{
 const scripts=voiceScripts();assert.equal(new Set(scripts.map(x=>x.id)).size,scripts.length);
 for(const q of [...practice,...review,...bonus,finishQuestion]){
  const s=scripts.find(x=>x.id===q.id+"-q");
  assert.deepEqual(s.targets.map(x=>x.focus),q.choices.map((_,i)=>"option:"+i));
 }
});
