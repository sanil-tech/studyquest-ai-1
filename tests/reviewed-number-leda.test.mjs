import test from "node:test";
import assert from "node:assert/strict";
import {File} from "node:buffer";
import {NUMBER_REVIEW} from "../src/lib/numberChapterReview.mjs";
import {savedMissionSuccessUrl} from "../base44/shared/numberMissionSuccess.mjs";
import {findReviewedEnding,withReviewedMissionEnding,reviewedNumberEnding,REVIEW_NUMBER_MISSIONS,REVIEW_NUMBER_AUDIO_SCOPE} from "../base44/shared/reviewedNumberEnding.mjs";
import {prepareReviewEndings} from "../src/lib/reviewedNumberLeda.js";
globalThis.File??=File;
const appId="studyquest";
const saved=mission=>({scope:REVIEW_NUMBER_AUDIO_SCOPE,mission,script:reviewedNumberEnding(mission),voice:"leda",url:"https://media.base44.com/files/public/"+appId+"/"+mission+".wav"});
test("number review scopes exactly 14 checked learning items, excludes final assessment and unsafe IDs",()=>{
 assert.deepEqual(REVIEW_NUMBER_MISSIONS.toSorted(),Object.values(NUMBER_REVIEW).map(x=>x.mission||x.id).filter(x=>x!=="solve").toSorted());
 for(const k of ["solve","constructor","__proto__",[],null])assert.equal(reviewedNumberEnding(k),"");
});
test("only reuses original voice, exact current script and same app asset",()=>{
 const entry=saved("zero");
 assert.equal(findReviewedEnding([entry],"zero",appId),entry);
 for(const diff of [{voice:"sunny"},{script:"old script"},{scope:"other"},{url:"https://media.base44.com/files/public/other/z.wav"},{url:"https://elsewhere.test/file.wav"}]){
  assert.equal(findReviewedEnding([{...entry,...diff}],"zero",appId),null);
 }
});
test("stops on failed Leda, retains completed entries and resumes without generating them again",async()=>{
 const rows=[saved("zero")],calls=[];
 let blocked=true;
 const wav=Buffer.alloc(48);wav.write("RIFF");wav.write("WAVE",8);
 const base44={entities:{ReviewLedaClip:{filter:async()=>[...rows],create:async row=>{rows.push(row);return row;}}},
 functions:{invoke:async(_,{review_number_ending:m})=>{
  calls.push(m);if(m==="twenty"&&blocked)throw Error("limit");
  return {data:{voiceVariant:"leda",script:reviewedNumberEnding(m),audioBase64:wav.toString("base64"),mimeType:"audio/wav"}};
 }},integrations:{Core:{UploadPublicFile:async({file})=>({file_url:"https://media.base44.com/files/public/"+appId+"/"+file.name})}}};
 const opts={base44, appId, missions:["zero","ten","twenty","solve","ten"]};
 await assert.rejects(()=>prepareReviewEndings(opts),/limit/);
 assert.deepEqual(rows.map(r=>r.mission),["zero","ten"]);
 blocked=false;
 const out=await prepareReviewEndings(opts);
 assert.deepEqual(calls,["ten","twenty","twenty"]);
 assert.equal(out.reused,2);assert.equal(out.generated,1);assert.equal(out.total,3);
});

test("stored endings survive conversion to each of the two pupil test manifests",()=>{
 const prior=Object.freeze({opening:Object.freeze({url:"existing-unchanged"})});
 for(const mission of ["ten","round"]){
   const url="https://base44.app/api/apps/"+appId+"/files/mp/public/"+appId+"/"+mission+".wav";
   const rows=[{...saved(mission),url}];
   const clips=withReviewedMissionEnding(prior,rows,mission,appId);
   assert.equal(savedMissionSuccessUrl(mission,clips,appId),url);
   assert.equal(clips.opening,prior.opening);
   assert.equal(withReviewedMissionEnding(clips,rows,mission,appId),clips);
   assert.equal(withReviewedMissionEnding(prior,[{...rows[0],script:"old"}],mission,appId),prior);
 }
 assert.equal(withReviewedMissionEnding(prior,[saved("solve")],"solve",appId),prior);
});
