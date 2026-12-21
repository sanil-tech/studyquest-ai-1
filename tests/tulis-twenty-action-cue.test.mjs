import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {tulisTwentyActionCue as cue} from "../src/lib/tulisTwentyActionCue.mjs";
test("cues wait for voice; silent/blocked mode uses a static cue",()=>{
 const active={active:true,enabled:true,hasClip:true};
 assert.equal(cue({...active,speaking:true}),undefined);
 assert.equal(cue(active),"ready");
 assert.equal(cue({...active,enabled:false}),"quiet");
 assert.equal(cue({...active,failed:true}),"quiet");
 assert.equal(cue({...active,hasClip:false}),"quiet");
 assert.equal(cue({...active,active:false}),undefined);
});
test("answer input and advance cues are mutually exclusive; individual keys are untouched",()=>{
 const file=readFileSync(new URL("../src/components/lesson/TulisTwentyJourney.jsx",import.meta.url),"utf8");
 assert.match(file,/data-tulis-field-cue=\{!result\?\.correct\?cueMode:undefined\}/);
 assert.match(file,/result\?\.correct&&<button[^>]+data-suku-next=/);
 const keypad=file.split('aria-label="Papan digit"')[1].split("</div>")[0];
 assert.doesNotMatch(keypad,/data-suku-next|data-tulis-field-cue/);
});
