import {test} from "node:test";
import assert from "node:assert/strict";
import {FRAC_CHAPTER} from "../src/data/kssr/pecahanTahun1.mjs";
import {pecahanLedaById} from "../src/data/kssr/pecahanLedaPlan.mjs";
import {PECAHAN_LIVE_AUDIO as audio} from "../src/data/kssr/pecahanLiveAudio.mjs";
import {PECAHAN_CHOICE_CUES as cues,pecahanChoiceWindows as windowsFor,pecahanSpokenChoice as choiceAt} from "../src/data/kssr/pecahanChoiceCues.mjs";
test("all 30 core and bonus recordings retain their exact script and cue order",()=>{
 let covered=0;
 for (const lesson of FRAC_CHAPTER)for(const [mode,prefix] of [["core","teras"],["bonus","bonus"]])lesson[mode].forEach((q,i)=>{
  const slot=prefix+"-"+(i+1), id=lesson.id+"--"+slot, cue=cues[id];
  assert.equal(cue.script,pecahanLedaById[id]);
  const windows=windowsFor(lesson.id,slot,audio[id],q.options.length);
  assert.equal(windows.length,q.options.length);
  let last=0;
  for(const [index,[a,b]] of windows.entries()){
   assert.ok(last<a && a<b && b<cue.duration);
   assert.equal(choiceAt(windows,a-.01,true),-1);
   assert.equal(choiceAt(windows,a+.01,true),index);
   assert.equal(choiceAt(windows,a+.01,false),-1);
   last=b;
  }
  assert.equal(windowsFor(lesson.id,slot,"wrong.wav",q.options.length),null);
  assert.equal(windowsFor(lesson.id,slot+"-betul",audio[id],q.options.length),null);
  assert.equal(windowsFor(lesson.id,slot+"-petunjuk",audio[id],q.options.length),null);
  covered++;
 });
 assert.equal(covered,30);
 assert.equal(Object.keys(cues).length,covered);
});
