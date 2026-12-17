import assert from "node:assert/strict";
import test from "node:test";
import {createSukuSpeechChannel} from "../src/lib/sukuSpeechChannel.mjs";

test("stop or pause the old Suku take before playing a new instruction, retry or feedback",async ()=>{
 const output=createSukuSpeechChannel(),events=[],active=new Set();
 const clip=name=>({
  play(){assert.equal(active.size,0,`Two narrators before ${name}`);events.push("play "+name);active.add(name);return Promise.resolve();},
  pause(){events.push("pause "+name);active.delete(name);}
 });
 const first=clip("Cuba 4 instruction"),hint=clip("wrong"),second=clip("second object"),right=clip("correct");
 await output.play(first);
 await output.play(hint);
 output.release(first); // A stale React cleanup cannot cancel a newer take.
 assert.ok(output.current(hint));
 await output.play(second);
 output.stop(); // Tapping the final answer immediately cuts the options audio.
 await output.play(right);
 output.release(second);
 assert.ok(output.current(right));
 output.release(right);
 assert.equal(active.size,0);
 assert.ok(events.indexOf("pause Cuba 4 instruction")<events.indexOf("play wrong"));
 assert.ok(events.indexOf("pause second object")<events.indexOf("play correct"));
});

test("an interrupted pending play does not remain channel owner",async ()=>{
 const output=createSukuSpeechChannel();
 let dismiss,paused=false;
 const slow={play:()=>new Promise((_,reject)=>{dismiss=reject;}),pause(){paused=true;dismiss?.(new Error("AbortError"));}};
 const next={play:()=>Promise.resolve(),pause(){}};
 const before=output.play(slow).catch(e=>e.message);
 await output.play(next);
 assert.equal(await before,"AbortError");
 assert.equal(paused,true);
 assert.ok(!output.current(slow));
 assert.ok(output.current(next));
});
