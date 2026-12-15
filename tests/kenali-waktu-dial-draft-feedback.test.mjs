import {test} from 'node:test';
import assert from 'node:assert/strict';
import {INITIAL_TIME_DIAL,selectTimeDial,kenaliWaktuDialDraftFeedback as clip} from '../src/lib/kenaliWaktuDial.mjs';
test("draft-only feedback speaks after exact current choice's narration, one cue for each ordered index",()=>{
 let s=INITIAL_TIME_DIAL;
 const result=[];
 for(let i=0;i<4;i++){
  s=selectTimeDial(s,i);
  assert.equal(clip(s,{periodAudioDone:s.pick}),null);
  assert.equal(clip(s,{preview:true,periodAudioDone:s.pick-1}),null);
  result.push(clip(s,{preview:true,periodAudioDone:s.pick}));
 }
 assert.deepEqual(result.map(x=>x.text),["Satu daripada empat waktu. Sentuh Tengah hari.","Dua daripada empat waktu. Sentuh Petang.","Tiga daripada empat waktu. Sentuh Malam.","Syabas! Kamu sudah susun keempat-empat waktu."]);
 assert.equal(new Set(result.map(x=>x.url)).size,4);
});
test("incorrect first pick and stale assets cannot invent forward progression",()=>{
 const s=selectTimeDial(INITIAL_TIME_DIAL,2);
 assert.equal(s.ordered,0);
 assert.equal(clip(s,{preview:true,periodAudioDone:s.pick}),null);
 const next=selectTimeDial(s,0);
 assert.equal(clip(next,{preview:true,periodAudioDone:next.pick,records:{1:{input:"Other"}}}),null);
});
