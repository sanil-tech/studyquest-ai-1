import assert from "node:assert/strict";
import test from "node:test";
import {TULIS_TOUCH_STROKES,TULIS_TOUCH_CLIPS,tulisTouchTap} from "../src/lib/tulisZeroTouchFlow.mjs";
test("sifar is not complete until the learner touches its starting point again",()=>{
 const z=TULIS_TOUCH_STROKES[0];
 let s={progress:0};
 for (const n of [0,1,2,3]) s=tulisTouchTap(z,s.progress,n);
 assert.equal(s.progress,4);
 assert.equal(tulisTouchTap(z,s.progress,0).progress,z.order.length);
});
test("tujuh has an independent two-stroke-direction path; early out-of-order touch resets for the spoken correction",()=>{
 const seven=TULIS_TOUCH_STROKES[7];
 assert.deepEqual(tulisTouchTap(seven,0,2),{progress:0,wrong:true});
 let s={progress:0};
 for (const n of [0,1,2]) s=tulisTouchTap(seven,s.progress,n);
 assert.equal(s.progress,seven.order.length);
 assert.match(TULIS_TOUCH_CLIPS.retry.text,/Sentuh titik mula dahulu/);
});
test("feedback names each exact next action and uses app-owned WAV clips",()=>{
 assert.match(TULIS_TOUCH_CLIPS.zero.text,/Sentuh Cuba angka tujuh/);
 assert.match(TULIS_TOUCH_CLIPS.seven.text,/Sentuh Teruskan ke Ingat/);
 for (const item of Object.values(TULIS_TOUCH_CLIPS)) assert.match(item.url,/^https:\/\/media\.base44\.com\/files\/public\/6a3f271e41dc4ee0d0d5abdf\/[\w.]+\.audio$/);
});
