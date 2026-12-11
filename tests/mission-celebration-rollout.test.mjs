import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {NUMBER_TEXTBOOK_STOPS,nextPublishedNumberSibling} from "../src/lib/numberLiveCatalog.mjs";
import {NUMBER_REVIEW} from "../src/lib/numberChapterReview.mjs";
import {NUMBER_RELEASE} from "../base44/shared/reviewedNumberRelease.mjs";
import {ADD_SUB_PUBLISHED_IDS} from "../base44/shared/reviewedAddSubPublishedIds.mjs";
import {ADD_SUB_CHAPTER} from "../src/data/kssr/tambahTolakTahun1.mjs";
import {REWARD_TRANSFER_TIMING} from "../src/lib/studentRewardArt.mjs";
const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");

test("14 ready Number routes and 12 pinned Add/Sub missions, excluding end PBD and Pecahan",()=>{
 const legacy=Object.entries(NUMBER_REVIEW).filter(([,entry])=>entry.mode==="published");
 assert.equal(legacy.length,4);
 assert.equal(Object.keys(NUMBER_RELEASE).length,10);
 assert.deepEqual(new Set([...Object.values(NUMBER_RELEASE).map(([name])=>name),...legacy.map(([name])=>name)]),new Set(NUMBER_TEXTBOOK_STOPS));
 assert.equal(NUMBER_TEXTBOOK_STOPS.includes("Selesaikan"),false);
 assert.equal(Object.keys(ADD_SUB_PUBLISHED_IDS).length,12);
 assert.deepEqual(new Set(Object.values(ADD_SUB_PUBLISHED_IDS).map(x=>x.mission)),new Set(ADD_SUB_CHAPTER.map(x=>x.id)));
});

test("next number opens only the immediate published sibling and never jumps or opens PBD",()=>{
 const rows=NUMBER_TEXTBOOK_STOPS.map((name,i)=>({id:NUMBER_REVIEW[name].mode==="published"?NUMBER_REVIEW[name].id:"no"+i,title:"Nombor hingga 100 — "+name,student_ready:true}));
 assert.equal(nextPublishedNumberSibling(rows,rows[0].id).id,rows[1].id);
 assert.equal(nextPublishedNumberSibling(rows.filter((_,i)=>i!==1),rows[0].id),null);
 assert.equal(nextPublishedNumberSibling(rows.map((x,i)=>i===1?{...x,student_ready:false}:x),rows[0].id),null);
 assert.equal(nextPublishedNumberSibling([...rows,{id:"pbd",title:"Nombor hingga 100 — Selesaikan",student_ready:true}],rows.at(-1).id),null);
 assert.match(read("base44/functions/getLearningPackage/entry.ts"),/student_ready: l.content_status === "published" && Boolean\(l.published_version_id\)/);
});

test("legacy and reviewed Number journeys hand their core award to the same post-story template",()=>{
 for(const name of ["KenaliTenJourney","KenaliTwentyJourney","TulisTwentyJourney","KenaliSifarJourney","BanyakSedikitStudent"]){
   assert.match(read("src/components/lesson/"+name+".jsx"),/<SukuMissionSuccess mission=/);
 }
 const shared=read("src/components/lesson/SukuMissionSuccess.jsx");
 assert.match(shared,/onEnded=\{\(\)=>setEndedClip\(clip\)\}/);
 assert.ok(shared.indexOf("data-mission-recap")<shared.indexOf("<MissionEndReward"));
 assert.match(read("src/components/lesson/ReviewedNumberStudent.jsx"),/NumberClosingRewardContext.Provider/);
 assert.match(read("src/components/lesson/MissionEndReward.jsx"),/core=reward\?\.status==="awarded"&&reward.xp>0/);
 assert.match(read("src/components/lesson/MissionEndReward.jsx"),/<SubtopicRewardNotice reward=\{reward\} preview=\{preview\} pace="adventure"/);
});

test("XP departs after the fifth coin lands and arrives before the egg meter updates",()=>{
 const t=REWARD_TRANSFER_TIMING;
 assert.ok(t.firstCoinMs+4*t.coinSpacingMs+t.coinFallMs<=t.xpStartMs);
 assert.equal(t.xpStartMs+t.xpFlightMs,t.eggUpdateMs);
});
