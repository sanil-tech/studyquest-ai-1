import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {playBeforeNarration} from "../src/lib/practiceApplause.mjs";
function harness(behavior){
 const clock={tasks:new Map(),setTimeout(fn,ms){this.tasks.set(1,{fn,ms});return 1;},clearTimeout(id){this.tasks.delete(id);}};
 const audio=new EventTarget();audio.ended=false;audio.currentTime=100;audio.pauseCount=0;
 audio.pause=()=>audio.pauseCount++;audio.play=()=>behavior?.()??Promise.resolve();
 const spoken=[];return {clock,audio,spoken,start:()=>playBeforeNarration(audio,()=>spoken.push("suku"),clock)};
}
test("the stored narration starts once after applause ends",()=>{
 const h=harness();h.start();assert.equal(h.audio.currentTime,0);
 assert.deepEqual(h.spoken,[]);assert.equal(h.clock.tasks.get(1).ms,2400);
 h.audio.ended=true;h.audio.dispatchEvent(new Event("ended"));h.audio.dispatchEvent(new Event("ended"));
 assert.deepEqual(h.spoken,["suku"]);assert.equal(h.clock.tasks.size,0);
});
test("muting or leaving cancels the pending narration",()=>{
 const h=harness(),stop=h.start();const fn=h.clock.tasks.get(1).fn;
 stop();h.audio.dispatchEvent(new Event("ended"));fn();
 assert.deepEqual(h.spoken,[]);assert.equal(h.audio.pauseCount,1);
});
test("missing or rejected applause cannot block narration",async()=>{
 const h=harness(()=>Promise.reject(Error("audio unavailable")));h.start();await Promise.resolve();
 assert.deepEqual(h.spoken,["suku"]);assert.equal(h.clock.tasks.size,0);
 const f=harness();f.start();f.clock.tasks.get(1).fn();assert.deepEqual(f.spoken,["suku"]);
});
test("new celebration users keep mute, reduced motion, and one trigger per item",()=>{
 const src=readFileSync(new URL("../src/components/lesson/PracticeCelebration.jsx",import.meta.url),"utf8");
 assert.match(src,/fired.current.has\(scope\)/);
 assert.match(src,/prefers-reduced-motion: reduce/);
 assert.match(src,/if\(!enabled\).*return true/);
 assert.match(src,/kenali-sifar-kids-yeah.mp3/);
});
test("all reviewed journeys either reuse the Sifar feedback or hook validated answers",()=>{
 for(const f of ["KenaliTenJourney","KenaliTwentyJourney","TulisTwentyJourney","KenaliHundredJourney","PlaceValueMissionPreview","LebihKurangJourney","SusunanNomborPreview","PolaNomborDraftPreview","KenaliAnggaranDraftPreview"]){
  const s=readFileSync(new URL("../src/components/lesson/"+f+".jsx",import.meta.url),"utf8");
  assert.match(s,/celebration\.reward/,f);
 }
 for(const f of ["NumberChapterReview","NumberBatchReview"]){
  const s=readFileSync(new URL("../src/components/admin/"+f+".jsx",import.meta.url),"utf8");
  assert.match(s,/if\((?:c===q.answer|correct)\)\{setWaitingAudio\(true\);if\(!celebration\.reward\(\(\)=>setWaitingAudio\(false\)\)\)/,f);
 }
});
