import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {ADD_SUB_CHAPTER} from '../src/data/kssr/tambahTolakTahun1.mjs';
import {noteLedaClip} from '../src/data/kssr/tambahTolakLedaHentianAssets.mjs';
import {matchingAddSubChoiceCue,addSubSpokenChoice} from '../src/data/kssr/tambahTolakPilihanCue.mjs';
const ledger=JSON.parse(fs.readFileSync(new URL('../src/data/kssr/tambahTolakPilihanCues.json',import.meta.url)));
for(const t of ADD_SUB_CHAPTER)test(t.id+' keeps eleven exact master recordings',()=>{
 const quiz=[['cuba',t.practice],...t.core.map((q,i)=>['teras-'+(i+1),q]),...t.bonus.map((q,i)=>['bonus-'+(i+1),q])];
 assert.equal(Object.keys(ledger[t.id]).length,11);
 for(const [slot,q] of quiz){
  const clip=noteLedaClip(t.id,slot);
  const cue=matchingAddSubChoiceCue(ledger,t.id,slot,clip,q.choices);
  assert.ok(cue,slot);
  assert.equal(matchingAddSubChoiceCue(ledger,t.id,slot,clip,[...q.choices].reverse()),null);
  assert.equal(matchingAddSubChoiceCue(ledger,t.id,slot,{url:clip.url+'?changed'},q.choices),null);
  assert.equal(cue.times.length,q.choices.length);
  cue.times.forEach(([start,end],i)=>{
   assert.ok(start>0&&end>start&&end<=cue.duration);
   if(i)assert.ok(cue.times[i-1][1]<start);
   const clock={status:'playing',time:(start+end)/2,duration:cue.duration};
   assert.equal(addSubSpokenChoice(cue,clock),i);
   assert.equal(addSubSpokenChoice(cue,{...clock,status:'paused'}),-1);
   assert.equal(addSubSpokenChoice(cue,{...clock,duration:cue.duration+1}),-1);
  });
 }
});
