import { test } from "node:test";
import assert from "node:assert/strict";
import { afterTenFeedback, TEN_FEEDBACK_PAUSE_MS } from "../src/lib/tenFeedbackAdvance.mjs";

function harness() {
  const audio=new EventTarget();
  audio.ended=false;
  let tick, delay, moves=0;
  const cancel=afterTenFeedback(audio,()=>moves++,{setTimer:(fn,ms)=>{tick=fn;delay=ms;return 0},clearTimer:()=>{tick=undefined}});
  return {audio,cancel,get moves(){return moves},get delay(){return delay},tick:()=>tick?.(),end:()=>{audio.ended=true;audio.dispatchEvent(new Event("ended"))}};
}
test("auto-next waits for real media end and then pauses before moving exactly once",()=>{
  const h=harness();
  h.audio.dispatchEvent(new Event("ended"));h.tick();
  assert.equal(h.moves,0);
  h.end();assert.equal(h.delay,TEN_FEEDBACK_PAUSE_MS);
  assert.equal(h.moves,0);
  h.tick();h.end();h.tick();assert.equal(h.moves,1);
});
test("mute, replay, manual next and unmount can cancel before or during the pause",()=>{
  for(const ended of [false,true]) {
    const h=harness();
    if(ended) h.end();
    h.cancel();h.end();h.tick();
    assert.equal(h.moves,0);
  }
});
test("media failure keeps the manual route",()=>{
  const h=harness();
  h.audio.dispatchEvent(new Event("error"));h.end();h.tick();assert.equal(h.moves,0);
});

