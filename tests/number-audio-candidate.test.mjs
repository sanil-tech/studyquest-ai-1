import test from "node:test";
import assert from "node:assert/strict";
import snapshots from "../src/data/numberPublishedReviewSnapshots.json" with { type:"json" };
import {buildNumberAudioCandidate} from "../src/lib/numberAudioCandidate.mjs";
import {REVIEW_NUMBER_MISSIONS,REVIEW_NUMBER_AUDIO_SCOPE,reviewedNumberEnding} from "../base44/shared/reviewedNumberEnding.mjs";
import {REVIEW_NARRATION_SCOPE,narrationScript} from "../base44/shared/reviewedNumberNarration.mjs";
import {narrationKeys} from "../src/lib/reviewedNumberNarration.js";
const appId="6a3f271e41dc4ee0d0d5abdf";
const asset=key=>"https://media.base44.com/files/public/"+appId+"/"+key.replace(":","-")+".wav";
const endingRows=REVIEW_NUMBER_MISSIONS.map(mission=>({scope:REVIEW_NUMBER_AUDIO_SCOPE,mission,script:reviewedNumberEnding(mission),voice:"leda",url:asset(mission)}));
const narrationRows=narrationKeys(REVIEW_NUMBER_MISSIONS).map(mission=>({scope:REVIEW_NARRATION_SCOPE,mission,script:narrationScript(mission),voice:"leda",url:asset(mission)}));
const candidate=(patch={})=>buildNumberAudioCandidate({appId,snapshots,endingRows,narrationRows,...patch});
test("candidate preserves 224 original slots, adds 14 reviewed endings, and excludes Selesaikan",()=>{
 const r=candidate();
 assert.equal(r.topics.length,14);
 assert.equal(r.readyToPublish,false);
 assert.equal(r.audioReferencesComplete,true);
 let stock=0, reviewed=0;
 for(const t of r.topics){
   assert.notEqual(t.mission,"solve");
   const {"mission-success":end,...rest}=t.suku_audio||t.reviewedAudio;
   assert.equal(end.script,reviewedNumberEnding(t.mission));
   if(t.suku_audio){
     const original=snapshots[t.sourceVersionId][0].payload.suku_audio;
     assert.deepEqual(rest,original);
     assert.equal(Object.hasOwn(original,"mission-success"),false);
     stock+=Object.keys(rest).length;
   }else reviewed+=Object.keys(rest).length;
 }
 assert.equal(stock,224);
 assert.equal(reviewed,narrationRows.length);
});
test("candidate flags absent endings and refuses stale script and foreign asset references",()=>{
 const r=candidate({endingRows:endingRows.filter(x=>x.mission!=="zero"),narrationRows:narrationRows.map(row=>row.mission==="compare:soalan-0"?{...row,script:"lapuk"}:row.mission==="compare:soalan-1"?{...row,url:"https://example.org/audio.wav"}:row)});
 assert.equal(r.audioReferencesComplete,false);
 assert.equal(r.topics.find(x=>x.mission==="zero").missing.includes("mission-success"),true);
 assert.deepEqual(r.topics.find(x=>x.mission==="compare").missing,["compare:soalan-0","compare:soalan-1"]);
});
