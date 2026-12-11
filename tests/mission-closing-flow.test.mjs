import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {missionClosingGate,previewMissionAward} from "../src/lib/missionClosingFlow.mjs";
import {rewardPresentation} from "../src/lib/subtopicRewardPresentation.mjs";
import {ADD_SUB_CHAPTER} from "../src/data/kssr/tambahTolakTahun1.mjs";
import {FRAC_CHAPTER} from "../src/data/kssr/pecahanTahun1.mjs";

test("does not open celebration until the closing image is ready and voice ends",()=>{
 const base={active:true,artReady:true,hasClip:true,voiceEnabled:true,voiceStatus:"waiting"};
 for(const voiceStatus of ["waiting","playing","paused"])assert.equal(missionClosingGate({...base,voiceStatus}),"waiting");
 assert.equal(missionClosingGate({...base,voiceStatus:"ended",artReady:false}),"waiting");
 assert.equal(missionClosingGate({...base,voiceStatus:"ended"}),"auto");
 assert.equal(missionClosingGate({...base,voiceStatus:"ended",active:false}),"waiting");
});
test("muted, unavailable or blocked closing narration leaves an explicit accessible action",()=>{
 const base={active:true,artReady:true,hasClip:true,voiceEnabled:true,voiceStatus:"waiting"};
 assert.equal(missionClosingGate({...base,voiceEnabled:false}),"manual");
 assert.equal(missionClosingGate({...base,hasClip:false}),"manual");
 assert.equal(missionClosingGate({...base,voiceStatus:"blocked"}),"manual");
});
test("all twelve operations and three fraction missions share a documented mock presentation",()=>{
 assert.equal(ADD_SUB_CHAPTER.length,12);
 assert.equal(FRAC_CHAPTER.length,3);
 for(const mission of [...ADD_SUB_CHAPTER,...FRAC_CHAPTER]){
  const award=previewMissionAward(mission.id);
  assert.equal(award.coins,5);
  assert.equal(award.xp,15);
  assert.equal(rewardPresentation(award).receipt,"preview:"+mission.id);
 }
});
test("both previews use a separate native dialog; operations retain live settlement and review logic",()=>{
 const read=path=>readFileSync(new URL(path,import.meta.url),"utf8");
 const add=read("../src/pages/AdminAddSubPreview.jsx");
 const fraction=read("../src/pages/AdminPecahanPreview.jsx");
 for(const page of [add,fraction]){
  assert.match(page,/Babak penutup/);
  assert.match(page,/<MissionCelebrationDialog /);
  assert.match(page,/Lihat sambutan/);
 }
 assert.match(add,/await student.finish\(bonus,next\)/);
 assert.match(add,/mainEnding=stage===4&&complete&&!bonus&&!review/);
 assert.match(add,/onClock=\{mainEnding\?closingClock/);
 const dialog=read("../src/components/lesson/MissionCelebrationDialog.jsx");
 assert.match(dialog,/current.showModal\(\)/);
 assert.match(dialog,/onCancel=/);
});
