import { test } from "node:test";
import assert from "node:assert/strict";
import { holdTenCountAudio } from "../src/lib/tenFeedbackAdvance.mjs";
test("count unlocks once if playback ends, errors or reaches the safety timeout",()=>{
 for (const signal of ["ended","error","timeout"]) {
   const media=new EventTarget(); let handle, released=0;
   holdTenCountAudio(media,()=>released++,{setTimer:fn=>(handle=fn,1),clearTimer:id=>assert.equal(id,1)});
   if(signal==="timeout")handle();else media.dispatchEvent(new Event(signal));
   media.dispatchEvent(new Event("ended"));handle();
   assert.equal(released,1);
 }
});
test("mute or navigation can cancel a previous count without releasing a newer one",()=>{
 const media=new EventTarget(); let handle, released=0;
 const cancel=holdTenCountAudio(media,()=>released++,{setTimer:fn=>(handle=fn,1),clearTimer:()=>{}});
 cancel();media.dispatchEvent(new Event("ended"));handle();
 assert.equal(released,0);
});
