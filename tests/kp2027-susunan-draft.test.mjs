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
test("every active narration and spoken option has a verified recorded asset",async()=>{
 const {susunanRecorded}=await import("../src/data/kp2027SusunanRecorded.mjs");
 const scripts=voiceScripts();
 for(const s of scripts){
  const r=susunanRecorded[s.text];assert.ok(r?.url?.startsWith("https://media.base44.com/files/public/"),s.id);
  assert.equal(r.voice,"Leda");assert.match(r.sha256,/^[a-f0-9]{64}$/);assert.ok(r.seconds>0);
  const targets=s.id==="mission"?["story:0","story:2","story:1"]:s.targets?.map(x=>x.focus)??[];
  assert.deepEqual(r.timeline.map(c=>c.focus),targets,s.id);
  r.timeline.forEach((c,i)=>{assert.ok(c.from>=0&&c.to>c.from&&c.to<=r.seconds);if(i)assert.ok(c.from>=r.timeline[i-1].to);});
 }
 for(const q of [...practice,...review,...bonus,finishQuestion])assert.ok(susunanRecorded[q.hint]?.url);
 assert.equal(Object.keys(susunanRecorded).length,65);
});
test("315: number lines retain introduced jumps through gaps and reset on a new play",async()=>{
 const {visualProgress,trayTransition,guidedCuba}=await import("../src/lib/kp2027SusunanVisual.mjs");
 assert.equal(visualProgress(4,{run:4,count:2},-1),2);
 assert.equal(visualProgress(4,{run:4,count:2},2),3);
 assert.equal(visualProgress(5,{run:4,count:3},-1),0);
 for(const [values,change,sa] of [[[23,33,43],1,3],[[76,66,56],-1,6]]){
  for(const i of [2,3]){const m=trayTransition(values,i);assert.equal(m.change,change);assert.equal(m.sa,sa);}
  assert.equal(trayTransition(values,2,true).count,Math.floor(values[2]/10));
 }
 assert.deepEqual(guidedCuba.map(x=>[x.dir,x.step]),[[1,1],[-1,10]]);
 for(const q of review)assert.ok(!guidedCuba.some(x=>JSON.stringify(x.values)===JSON.stringify(q.values)));
});
test("315: partial retry reads only remaining original option segments in order",async()=>{
 const {retrySegments}=await import("../src/lib/kp2027SusunanVisual.mjs");
 const {susunanRecorded}=await import("../src/data/kp2027SusunanRecorded.mjs");
 for(const q of [...practice,...review,...bonus].filter(q=>q.kind==="sort")){
  const first=q.answer[0],parts=retrySegments(q,susunanRecorded,[first]),indices=q.choices.map((n,i)=>n===first?null:"option:"+i).filter(Boolean);
  assert.deepEqual(parts.slice(1).map(x=>x.focus),indices);
  assert.ok(parts.every(x=>x.text===q.read&&x.segment.to>x.segment.from&&x.segment.to<=susunanRecorded[q.read].seconds));
  const old=susunanRecorded[q.read].timeline[q.choices.indexOf(first)];
  assert.ok(parts.every(x=>x.segment.to<=old.from||x.segment.from>=old.to));
 }
});
