import test from "node:test";
import assert from "node:assert/strict";
import {NUMBER_RELEASE,NUMBER_TEST_TOPIC,readReviewedNumberRelease,REVIEWED_NUMBER_REVISION} from "../base44/shared/reviewedNumberRelease.mjs";
import {NUMBER_MISSION_SUCCESS} from "../base44/shared/numberMissionSuccess.mjs";
import {REVIEWED_NARRATION} from "../base44/shared/reviewedNumberNarration.mjs";
import {stageReviewedNumber} from "../src/lib/stageReviewedNumber.mjs";
const appId="6a3f271e41dc4ee0d0d5abdf";
const clip=script=>({script,voice:"leda",url:"https://media.base44.com/files/public/"+appId+"/fixture.wav"});
const topics=Object.keys(NUMBER_RELEASE).map(mission=>({mission,reviewedAudio:Object.fromEntries([...Object.entries(REVIEWED_NARRATION[mission]),["mission-success",NUMBER_MISSION_SUCCESS[mission].speech]].map(([k,v])=>[k,clip(v)]))}));
const candidate={format:"studyquest-number-audio-candidate-v1",appId,audioReferencesComplete:true,topics};
const mem=(enabled=true)=>{
 const rows={Lesson:[],LessonVersion:[],LessonBlock:[]};
 const e=Object.fromEntries(Object.entries(rows).map(([key,recs])=>[key,{
  filter:async where=>recs.filter(x=>Object.entries(where).every(([k,v])=>x[k]===v)),
  create:async x=>{const saved={...x,id:key+":"+recs.length};recs.push(saved);return saved;}
 }]));
 return {rows,entities:{...e,Topic:{get:async id=>enabled?{id,name:"Nombor hingga 100",form_level:"Tahun 1"}:null}}};
};
test("all ten snapshots round trip independently and rerun without changing saved versions",async()=>{
 const db=mem();
 const first=await stageReviewedNumber(db,candidate),second=await stageReviewedNumber(db,candidate);
 assert.equal(first.length,10);
 assert.deepEqual(second,first);
 assert.equal(first.reduce((count,x)=>count+x.slots,0),505);
 assert.equal(db.rows.Lesson.length,10);
 assert.ok(db.rows.Lesson.every(x=>x.content_status==="draft"&&x.topic_id===NUMBER_TEST_TOPIC&&!x.published_version_id));
 assert.equal(db.rows.LessonBlock.length,10);
});
test("refuses an unverified host, or stale voice, before writes",async()=>{
 const db=mem(false);
 await assert.rejects(()=>stageReviewedNumber(db,candidate),/Test Data/);
 assert.equal(db.rows.Lesson.length,0);
 const ready=mem(),bad=structuredClone(candidate);
 bad.topics[0].reviewedAudio["mission-success"].script="stale";
 await assert.rejects(()=>stageReviewedNumber(ready,bad),/Klip tidak sepadan/);
 assert.equal(ready.rows.Lesson.length,0);
});
test("exact title and SP are both required, and Selesaikan is excluded",()=>{
 const {mission,reviewedAudio}=topics[0], [name,sp]=NUMBER_RELEASE[mission];
 const payload={number_release_revision:REVIEWED_NUMBER_REVISION,mission,suku_audio:reviewedAudio};
 assert.ok(readReviewedNumberRelease(payload,{title:"Nombor hingga 100 — "+name,sp}));
 assert.equal(readReviewedNumberRelease(payload,{title:name,sp,appId}),null);
 assert.equal(readReviewedNumberRelease({...payload,mission:"solve"},{title:"Nombor hingga 100 — "+name,sp,appId}),null);
});

test("publication preflight rejects missing bank and preview; never treats Test Data as production", async () => {
 const {NUMBER_PRODUCTION_TOPIC,NUMBER_TEST_TOPIC,reviewedNumberMissionForLesson,reviewedNumberPublishProblems} =
   await import("../base44/shared/reviewedNumberRelease.mjs");
 const lesson={id:"compare",subject_name:"Matematik",topic_id:NUMBER_PRODUCTION_TOPIC,topic_name:"Nombor hingga 100 — Banyak dan Sedikit",sp_code:"1.1.1"};
 const v={id:"v",lesson_id:lesson.id,status:"draft",year_level:"Tahun 1",sp_code:"1.1.1",preview_status:"NOT_VIEWED"};
 assert.equal(reviewedNumberMissionForLesson(lesson),"compare");
 assert.equal(reviewedNumberMissionForLesson({...lesson,topic_id:NUMBER_TEST_TOPIC}),null);
 assert.equal(reviewedNumberMissionForLesson({...lesson,topic_name:"Nombor hingga 100 — Selesaikan"}),null);
 assert.deepEqual(reviewedNumberPublishProblems(lesson,v,[],[]),[
  "Manifest audio Leda tidak lengkap atau tidak sepadan dengan skrip.",
  "Bank draf perlu 10 soalan sah dan terikat pada versi ini.",
  "Pratonton versi dan senarai semak belum diluluskan."
 ]);
});
