import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {waitForTenGreeting} from "../src/lib/tenGreeting.mjs";
const source=readFileSync(new URL("../src/components/lesson/KenaliTenJourney.jsx",import.meta.url),"utf8");
test("the welcome card shows Suku with only the saved greeting and no early lesson narration",()=>{
  assert.match(source,/alt="Suku Penyu"/);
  assert.match(source,/Dengar sapaan/);
  assert.match(source,/if\(!playingGreeting\)play\("mission"\)/);
  assert.doesNotMatch(source,/go\(0,"mission"\)/);
  assert.match(source,/Ke Teroka: kira bersama Suku/);
});
for(const event of ["ended","error"]){
  test("greeting "+event+" advances once and removes listeners",()=>{
    const audio=new EventTarget();let calls=0,timer;
    waitForTenGreeting(audio,()=>calls++,{setTimer:cb=>{timer=cb;return 1},clearTimer:()=>{}});
    assert.equal(calls,0);
    audio.dispatchEvent(new Event(event));audio.dispatchEvent(new Event("ended"));timer();
    assert.equal(calls,1);
  });
}
test("skip removes the timer and prevents a second transition",()=>{
  const audio=new EventTarget();let calls=0,timer,cleared=0;
  const cancel=waitForTenGreeting(audio,()=>calls++,{setTimer:cb=>{timer=cb;return 1},clearTimer:()=>cleared++});
  cancel();timer();audio.dispatchEvent(new Event("ended"));
  assert.equal(calls,0);assert.equal(cleared,1);
});
