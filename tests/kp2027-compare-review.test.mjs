import assert from "node:assert/strict";
import {test} from "node:test";
import {core,bonus,practice,demos,expected,groups} from "../src/lib/kp2027CompareDraft.mjs";
test("all questions are within 100, have unique options and exactly one correct choice",()=>{
 for(const q of [...core,...bonus,practice]){
  assert.ok(q.values.every(x=>Number.isInteger(x)&&x>=0&&x<=100));
  assert.equal(new Set(q.options).size,q.options.length);
  assert.equal(q.options.filter(x=>x===expected(q)).length,1);
 }
 assert.deepEqual(core.map(expected),["Sama banyak","Sama banyak",8,0,53,72,60,100,87,45]);
 assert.deepEqual(bonus.map(expected),[63,"Tidak sama banyak",83]);
});
test("representation conserves quantity, including 100 and equal sets",()=>{
 for(const {values} of [...demos,...core,...bonus,practice])for(const x of values){
  const {trays,loose}=groups(x);assert.ok(loose>=0&&loose<=9);assert.equal(trays*10+loose,x);
 }
 assert.deepEqual(groups(100),{trays:10,loose:0});
 assert.equal(demos[0].values[0],demos[0].values[1]);
});
test("speech plan preserves option order and visual cue without revealing the key",async()=>{
 const {numberSpoken,compareVoicePlan,listenPlan}=await import("../src/lib/kp2027CompareVoicePlan.mjs");
 assert.deepEqual([0,10,11,12,29,100].map(numberSpoken),["sifar","sepuluh","sebelas","dua belas","dua puluh sembilan","seratus"]);
 assert.equal(compareVoicePlan.soalan.length,1+core.length+bonus.length);
 for(const q of [practice,...core,...bonus]){
  const clips=listenPlan(q);
  assert.equal(clips[0].focus,null);
  assert.deepEqual(clips.slice(1).map(x=>x.focus),q.options.map((_,i)=>"option:"+i));
  assert.deepEqual(clips.slice(1).map(Object.keys),q.options.map(()=>["text","focus"]));
  assert.ok(clips.slice(1).every(x=>!/(betul|jawapannya)/i.test(x.text)));
 }
});
test("counting back uses one fewer object on each step from 10 to 0",async()=>{
 const {countBackStart,removeOne}=await import("../src/lib/kp2027CountBackDraft.mjs");
 const counts=[countBackStart];
 for(let i=0;i<10;i++) counts.push(removeOne(counts.at(-1)));
 assert.deepEqual(counts,[10,9,8,7,6,5,4,3,2,1,0]);
 assert.equal(removeOne(0),0);
});
test("concrete pairing precedes numeric comparison and stops at the smaller basket",async()=>{
 const {bandingPairingState,markBandingSeed}=await import("../src/lib/bandingPairing.mjs");
 assert.deepEqual(demos.map(d=>d.cue),["pair","pair","spacing","puluh","sa","tiga"]);
 for(const d of demos.slice(0,2)){
  const [a,b]=d.values;
  let mark=[0,0];
  for(let i=0;i<Math.min(a,b);i++){
   assert.deepEqual(markBandingSeed(mark,a,b,1,i),mark);
   mark=markBandingSeed(mark,a,b,0,i);
   mark=markBandingSeed(mark,a,b,1,i);
  }
  assert.equal(bandingPairingState(mark,a,b).done,true);
  assert.deepEqual(markBandingSeed(mark,a,b,0,mark[0]),mark);
  assert.equal(mark[0],Math.min(a,b));
  if(a!==b){assert.equal(a-mark[0],4);assert.equal(b-mark[1],0);}
 }
});
test("comparison asks for the named supply instead of its number",async()=>{
 const {questionOptions,supplyName}=await import("../src/lib/kp2027CompareDraft.mjs");
 const {listenPlan,numberSpoken}=await import("../src/lib/kp2027CompareVoicePlan.mjs");
 for(const q of [practice,...core,...bonus]){
  const options=questionOptions(q);
  assert.equal(options.filter(x=>x.value===expected(q)).length,1);
  assert.deepEqual(listenPlan(q).slice(1).map(c=>c.text),options.map(o=>q.numeric?numberSpoken(o.value):o.label));
  if(q.kind==="sama")assert.deepEqual(options.map(o=>o.label),q.options);
  else if(q.numeric)assert.deepEqual(options.map(o=>o.label),q.options.map(String));
  else assert.deepEqual(options.map(o=>o.label),q.options.map(v=>supplyName(q.values.indexOf(v))));
 }
 assert.equal(questionOptions(practice).find(o=>o.value===64).label,"Bekalan pertama");
});
test("recall cards supply their own quantities and reasoning cues",async()=>{
 const {recall}=await import("../src/lib/kp2027CompareDraft.mjs");
 assert.equal(recall.length,4);
 assert.notEqual(groups(recall[1].values[0]).trays,groups(recall[1].values[1]).trays);
 assert.equal(groups(recall[2].values[0]).trays,groups(recall[2].values[1]).trays);
 assert.notEqual(groups(recall[2].values[0]).loose,groups(recall[2].values[1]).loose);
 assert.equal(recall[0].values[0],recall[0].values[1]);
 assert.equal(recall[3].values[1],100);
 assert.ok(recall.every(c=>/[?]$/.test(c.prompt)));
});
test("guided demo first chooses the smallest, then resolves two equal tens by sa",async()=>{
 const {chooseDemo}=await import("../src/lib/kp2027CompareDraft.mjs");
 const d=demos.at(-1),first=chooseDemo(d),later=chooseDemo(d,true);
 assert.deepEqual(demos[0].values,[3,3]);
 assert.deepEqual(demos[1].values,[7,3]);
 assert.equal(first.cue,"puluh");assert.equal(d.values[first.answerIndex],38);
 assert.equal(later.cue,"sa");assert.deepEqual(later.options,[0,1]);assert.equal(d.values[later.answerIndex],47);
 for(const step of [first,later])assert.ok(step.options.includes(step.answerIndex));
});

test("varied correct positions, full interval, numeric transfer and sound-linked reason beats",async()=>{
 const {twentyNineSteps}=await import("../src/lib/kp2027CompareDraft.mjs");
 const {compareVoicePlan}=await import("../src/lib/kp2027CompareVoicePlan.mjs");
 assert.deepEqual(core.map(q=>q.options.indexOf(expected(q))),[1,0,1,0,1,0,1,0,2,2]);
 assert.equal(core.filter(q=>q.numeric).length,4);
 assert.deepEqual([Math.min(...core.flatMap(q=>q.values)),Math.max(...core.flatMap(q=>q.values))],[0,100]);
 assert.deepEqual(demos.find(x=>x.cue==="spacing").values,[4,4]);
 assert.deepEqual(twentyNineSteps.map(x=>x.focus),["puluh","puluh","angka"]);
 assert.match(compareVoicePlan.teroka.find(t=>t.worked).worked[2].text,/tiga puluh empat lebih daripada dua puluh sembilan/);
});

test("every concept is required and assessment progress derives from the banks",async()=>{
 const {assessmentStep,opening,recovery,explain}=await import("../src/lib/kp2027CompareDraft.mjs");
 assert.deepEqual(core.map(q=>q.concept),["sama","jarak","banyak","sifar","puluh","sa","digit","ratus","terbesar","terkecil"]);
 assert.equal(new Set(core.map(q=>q.id)).size,core.length);
 for(let i=0;i<core.length;i++){const step=assessmentStep(i);assert.equal(step.item,core[i]);assert.equal(step.total,core.length);assert.equal(step.index,i+1);assert.equal(step.terminal,i===core.length-1);}
 assert.equal(assessmentStep(core.length).set,"interlude");
 assert.equal(assessmentStep(core.length+1).item,bonus[0]);
 assert.equal(assessmentStep(core.length+bonus.length).terminal,true);
 assert.match(explain(core[7]),/1 ratus/);
 assert.match(explain(core[9]),/45 paling kecil/);
 assert.doesNotMatch(opening.coreDone,/lima|sepuluh/i);
 for(const q of [practice,...core,...bonus]){
  assert.equal(recovery(q,0),null);assert.equal(recovery(q,1).diagram,false);assert.equal(recovery(q,2).diagram,true);
  assert.notEqual(recovery(q,1).text,recovery(q,2).text);assert.equal(recovery(q,3).text,recovery(q,2).text);
 }
});
test("recorded assets cover the actual welcome, mission, ending, recall and assessment queues",async()=>{
 const {compareVoicePlan}=await import("../src/lib/kp2027CompareVoicePlan.mjs");
 const {compareRecorded}=await import("../src/lib/kp2027CompareRecorded.mjs");
 const {opening}=await import("../src/lib/kp2027CompareDraft.mjs");
 const {guidedQuestion}=await import("../src/lib/kp2027CompareGuided.mjs");
 const {sapaan,misi,penutup,konkrit,ingat,soalan}=compareVoicePlan;
 const texts=[sapaan,misi,penutup,konkrit,opening.coreDone,
  ...ingat.flatMap(x=>[x.ask,x.reveal]),
  ...[practice,...core,...bonus].flatMap(q=>[...guidedQuestion(q,0,true),...guidedQuestion(q,1,false),...guidedQuestion(q,2,false)].map(x=>x.text))];
 for(const text of new Set(texts)){
  const asset=compareRecorded[text];
  assert.ok(asset?.url?.startsWith("https://media.base44.com/files/public/"),text);
  assert.equal(asset.voice,"Leda");assert.ok(asset.seconds>0);assert.match(asset.sha256,/^[0-9a-f]{64}$/);
 }
});
test("strict guided phrase targets cover the sa recall, unit counting and assessment queues",async()=>{
 const {guidedClips,guidedRecall,guidedDemo,guidedQuestion,spacingCue,missionCue,finishCue}=await import("../src/lib/kp2027CompareGuided.mjs");
 const {compareRecorded}=await import("../src/lib/kp2027CompareRecorded.mjs");
 assert.deepEqual(guidedRecall[2].answer.map(x=>x.focus),["sa:0,1","sa:1","sa:0","supply:1"]);
 assert.deepEqual(spacingCue.filter(x=>x.focus?.startsWith("unit:")).map(x=>x.focus),["unit:0,0","unit:0,1","unit:0,2","unit:0,3","unit:1,0","unit:1,1","unit:1,2","unit:1,3"]);
 assert.equal(guidedDemo.workIntro.find(x=>x.text.startsWith("Satu dulang")).focus,"first-tray:0");
 assert.equal(missionCue.length,1);
 const {opening}=await import("../src/lib/kp2027CompareDraft.mjs");
 assert.equal(missionCue[0].text,opening.mission);
 assert.match(compareRecorded[missionCue[0].text].url,/672345be/);
 assert.deepEqual(missionCue[0].timeline.map(x=>x.focus),["basket:0,1,2","label:0","label:1","label:2"]);
 for(const [i,c] of missionCue[0].timeline.entries()){
  assert.ok(c.from>=0&&c.to>c.from&&c.to<compareRecorded[missionCue[0].text].seconds);
  if(i)assert.ok(c.from>=missionCue[0].timeline[i-1].to);
 }
 assert.deepEqual(finishCue.filter(x=>x.focus?.startsWith("basket:")).map(x=>x.focus),["basket:1","basket:2"]);
 for(const q of [practice,...core,...bonus]){
  assert.deepEqual(guidedQuestion(q,1,false).slice(-q.options.length).map(x=>x.focus),q.options.map((_,i)=>"option:"+i));
  assert.equal(guidedQuestion(q,3,false)[0].attempt,3);
 }
 for(const t of guidedClips()){assert.ok(compareRecorded[t]?.url,t);assert.match(compareRecorded[t].sha256,/^[0-9a-f]{64}$/);}
});

test("uses the Malaysian takes for 38 and 83 at their actual cue targets",async()=>{
 const {guidedDemo,finishCue,guidedQuestion}=await import("../src/lib/kp2027CompareGuided.mjs");
 const {compareRecorded:c}=await import("../src/lib/kp2027CompareRecorded.mjs");
 for(const q of [guidedDemo.small,guidedDemo.recap])assert.ok(q.some(f=>f.text==="Yang paling kecil ialah nombor tiga puluh lapan."&&f.focus==="angka:2"));
 assert.ok(finishCue.some(f=>f.text==="Tiga puluh lapan benih paling sedikit."&&f.focus==="basket:2"));
 assert.match(c["Yang paling kecil ialah nombor tiga puluh lapan."].url,/85a88086/);
 assert.match(c["Tiga puluh lapan benih paling sedikit."].url,/3851bf2f/);
 assert.ok(guidedQuestion(bonus.at(-1),0,true).some(f=>f.text==="Bekalan yang paling sedikit ada lapan puluh tiga benih."&&f.focus==="angka:2"));
 assert.ok(!Object.hasOwn(c,"Tiga puluh lapan paling kecil."));
 assert.ok(!Object.hasOwn(c,"Jadi, lapan puluh tiga paling kecil."));
});

test("Teroka keeps the spoken contrast intact and moves focus from puluh to sa",async()=>{
 const {partTwoCopy:c}=await import("../src/lib/kp2027CompareDraft.mjs");
 const {guidedDemo}=await import("../src/lib/kp2027CompareGuided.mjs");
 const {compareRecorded}=await import("../src/lib/kp2027CompareRecorded.mjs");
 const [take]=guidedDemo.rightWhole;
 assert.equal(guidedDemo.rightWhole.length,1);
 assert.equal(take.text,c.count34);
 assert.match(take.text,/dua puluh, walaupun bekalan pertama/);
 assert.match(compareRecorded[take.text].url,/59007cea/);
 assert.deepEqual(take.timeline.map(c=>c.focus),["puluh:1","puluh:0,1","sa:0"]);
 assert.ok(take.timeline[2].from>take.timeline[1].to&&take.timeline[2].to<=compareRecorded[take.text].seconds);
});
