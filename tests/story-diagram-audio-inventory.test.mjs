import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {preflightProfiles} from "../src/lib/storyDiagramProfiles.mjs";
import {auditStoryDiagramAudio} from "../src/lib/storyDiagramAudioInventory.mjs";
import {decideStoryDiagramReview,preflightVersion} from "../src/lib/storyDiagramPreflight.mjs";
import {readStudioPreflight,studioPreflightVersion} from "../scripts/check-story-diagram-preflight.mjs";
const json=p=>JSON.parse(readFileSync(new URL("../"+p,import.meta.url),"utf8"));
const data=p=>json("src/data/kssr/"+p+".json");
const records=data("bab6Leda38DraftTakes"), mass=data("storyDiagramAudioEvidence"), length=data("ukurPanjangStoryAudioEvidence");
const receipts=data("storyDiagramRenderEvidence"), build=data("storyDiagramBuildEvidence");
const read=mission=>readStudioPreflight({chapter:6,mission});
const categories=["verifiedSingletons","matchingHashPending","groupedSlots","unmatchedSlots","voiceHeldSlots","groupedRecordings"];
const values=(x,keys=categories)=>keys.map(k=>x.audioInventory[k]);
test("all 723 baseline slots reconcile, and seven historical visual receipts cannot be reused for the new renderer",async ()=>{
 const historical=readFileSync(new URL("../docs/studyquest/evidence/bab6-studio-renderer-visual-baseline.jsx.txt",import.meta.url),"utf8");
 assert.equal(createHash("sha256").update(historical).digest("hex"),"8201d9b0a074568f4f10a76ffac80b623a69d6ac91038a4c056c106e88dceb9f");
 const archivedBySource={"src/components/lesson/StudioDraftJourney.jsx":historical};
 archivedBySource["src/components/lesson/SukatanDiagram.jsx"]=readFileSync(new URL("../docs/studyquest/evidence/bab6-sukatan-diagram-visual-baseline.jsx.txt",import.meta.url),"utf8");
 assert.equal(createHash("sha256").update(archivedBySource["src/components/lesson/SukatanDiagram.jsx"]).digest("hex"),"8b31c8b8c2f3faf216e442aec6cfcd9d52a4bd240c090aa1fb79f4eaf76fd7f3");
 archivedBySource["src/components/lesson/sukatanVisualCue.css"]=readFileSync(new URL("../docs/studyquest/evidence/bab6-sukatan-cue-visual-baseline.css.txt",import.meta.url),"utf8");
 assert.equal(createHash("sha256").update(archivedBySource["src/components/lesson/sukatanVisualCue.css"]).digest("hex"),"9319d7e6d09c03d089dd8e5a441e3583f5a9e7449b007e3e27e8a76b2e481cb9");
 archivedBySource["src/components/lesson/Jisim3DProps.jsx"]=readFileSync(new URL("../docs/studyquest/evidence/bab6-jisim-3d-props-visual-baseline.jsx.txt",import.meta.url),"utf8");
 assert.equal(createHash("sha256").update(archivedBySource["src/components/lesson/Jisim3DProps.jsx"]).digest("hex"),"6cb993ee14bad402de76287bd67270e2583b556876f12d581b5c84db4b2b39ee");
 const baselineSources=preflightProfiles[6].renderer.map(p=>archivedBySource[p]??readFileSync(new URL("../"+p,import.meta.url),"utf8"));
 const expected={
  "kenali-panjang":[0,91,0,3,0,0],"ukur-panjang":[13,96,0,0,0,0],
  "kenali-jisim":[0,102,0,1,0,0],"ukur-jisim":[96,0,0,12,0,0],
  "kenali-cecair":[0,42,52,0,0,13],"sukat-cecair":[0,69,40,0,0,10],
  "selesaikan-sukatan":[0,66,40,0,0,10]
 };
 const total=[0,0,0,0,0,0];
 for(const [mission,row] of Object.entries(expected)){
  const check=read(mission), result=await auditStoryDiagramAudio(check,{singleton:mission==="ukur-panjang"?length:mass,grouped:records[mission]});
  assert.deepEqual(values(result),row,mission);
  assert.equal(Object.keys(result.audioInventorySlots).length,row.slice(0,5).reduce((x,y)=>x+y),mission);
  assert.equal(result.audioInventory.total,Object.keys(result.audioInventorySlots).length,mission);
  assert.equal(result.audioInventory.groupVoiceFlags,mission==="kenali-cecair"?2:0,mission);
  const key=Object.hasOwn(receipts,"6/"+mission)?"6/"+mission:mission;
  const p={version:await studioPreflightVersion(check),receipt:receipts[key],buildEvidence:build[key]};
  const baseline=await preflightVersion({content:check.packet,rendererSources:baselineSources});
  assert.equal(decideStoryDiagramReview(result,{...p,version:baseline,scope:"visual"}).canReview,true,mission);
  assert.notEqual(p.version,baseline,mission);
  assert.equal(decideStoryDiagramReview(result,{...p,scope:"visual"}).canReview,false,mission);
  assert.equal(decideStoryDiagramReview(result,{...p,scope:"full"}).canReview,false,mission);
  values(result).forEach((x,i)=>{total[i]+=x;});
 }
 assert.deepEqual(total,[109,466,132,16,0,33]);
});
test("the 13 current Ukur Panjang receipts bind exact archived proof; stale URL/text cannot count",async ()=>{
 const proof=json("docs/studyquest/evidence/ukur-panjang-audio-regression-2026-12-15.json");
 for(const [k,v] of Object.entries(proof.slots)){
  assert.deepEqual(length.slots[k],{url:v.url,scriptSha256:v.scriptSha256,clipSha256:v.clipSha256,byteSize:v.bytes,durationSeconds:v.duration});
 }
 let changed=structuredClone(length);
 changed.slots.closing.scriptSha256="0".repeat(64);
 assert.equal((await auditStoryDiagramAudio(read("ukur-panjang"),{singleton:changed})).verifiedAudioSlots,12);
 changed=structuredClone(length);changed.slots.closing.url="https://media.base44.com/files/public/old.audio";
 assert.equal((await auditStoryDiagramAudio(read("ukur-panjang"),{singleton:changed})).audioInventorySlots.closing.status,"matchingHashPending");
 assert.equal((await auditStoryDiagramAudio(read("ukur-panjang"),{singleton:mass})).verifiedAudioSlots,0);
});
test("grouped validation rejects stale segments/windows; explicit voice rejection remains blocked",async ()=>{
 const d=read("kenali-cecair"), manifest=records["kenali-cecair"], prefix="cuba-0-0";
 const baseline=await auditStoryDiagramAudio(d,{grouped:manifest});assert.equal(baseline.audioInventory.groupedSlots,52);
 const changed=structuredClone(manifest);changed[prefix].segments[0]+="!";
 const stale=await auditStoryDiagramAudio(d,{grouped:changed});assert.equal(stale.audioInventory.groupedSlots,47);
 assert.equal(stale.audioInventory.unmatchedSlots,5);
 const shifted=structuredClone(manifest);shifted[prefix].windows[1][0]+=.1;
 assert.equal((await auditStoryDiagramAudio(d,{grouped:shifted} )).audioInventory.groupedSlots,47);
 const held=structuredClone(manifest);held[prefix].review="voice-rejected";
 const result=await auditStoryDiagramAudio(d,{grouped:held});
 assert.deepEqual(values(result),[0,42,47,0,5,12]);
 assert.equal(result.audioVoiceReview,"not_verified");
 assert.ok(result.audioPending.length>0);
});

test("a directly matched slot with the same grouped text counts in only one category",async ()=>{
 const d=read("kenali-cecair"), a=d.ledger.find(r=>r.id==="cuba-0").audio["cuba-0-0-pilihan-0"];
 a.clip=records["kenali-cecair"]["cuba-0-0"].url;
 const result=await auditStoryDiagramAudio(d,{grouped:records["kenali-cecair"]});
 assert.deepEqual(values(result),[0,43,51,0,0,13]);
 assert.equal(result.audioInventory.total,94);
});
