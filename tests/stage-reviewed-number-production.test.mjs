import test from "node:test";
import assert from "node:assert/strict";
import {NUMBER_RELEASE,NUMBER_PRODUCTION_TOPIC} from "../base44/shared/reviewedNumberRelease.mjs";
import {NUMBER_MISSION_SUCCESS} from "../base44/shared/numberMissionSuccess.mjs";
import {REVIEWED_NARRATION} from "../base44/shared/reviewedNumberNarration.mjs";
import {planProductionDrafts,stageProductionDrafts} from "../base44/shared/stageReviewedNumberProduction.mjs";
const appId="6a3f271e41dc4ee0d0d5abdf";
const url="https://media.base44.com/files/public/"+appId+"/fixture.wav";
const candidate={appId,format:"studyquest-number-audio-candidate-v1",audioReferencesComplete:true,
 topics:Object.keys(NUMBER_RELEASE).filter(m=>m!=="compare").map(mission=>({mission,reviewedAudio:Object.fromEntries(
 [...Object.entries(REVIEWED_NARRATION[mission]),["mission-success",NUMBER_MISSION_SUCCESS[mission].speech]].map(([k,script])=>[k,{voice:"leda",script,url}]))}))};
const db=()=>{
 const rows={Lesson:[],LessonVersion:[],LessonBlock:[],QuestionBank:[],LessonContent:[],Flashcard:[],TeacherGuide:[],LearningActivity:[]};
 const writes=Object.fromEntries(Object.entries(rows).map(([name,rs])=>{
  const create=async x=>{const row={...x,id:name+"-"+rs.length};rs.push(row);return row;};
  return [name,{create,bulkCreate:x=>Promise.all(x.map(create)),filter:async q=>rs.filter(x=>Object.entries(q).every(([k,v])=>x[k]===v))}];
 }));
 return {rows,client:{...writes,Topic:{get:async()=>({id:NUMBER_PRODUCTION_TOPIC,form_level:"Tahun 1",subject_id:"6a3f275441dc4ee0d0d5abe9"})}}};
};
test("stages 9 drafts and exact audio plus learner materials; rerun is idempotent",async()=>{
 const {rows,client}=db();
 assert.equal(planProductionDrafts(candidate).length,9);
 const first=await stageProductionDrafts(client,candidate);
 assert.equal(first.reduce((a,x)=>a+x.slots,0),464);
 assert.deepEqual(await stageProductionDrafts(client,candidate),first);
 assert.equal(rows.QuestionBank.length,90);
 assert.equal(rows.Flashcard.length,45);
 assert.equal(rows.LessonBlock.length,9);
 assert.equal(rows.LessonVersion.every(x=>x.status==="draft"&&x.preview_status==="NOT_VIEWED"),true);
});
test("wrong voice, Test Data, and existing published lessons are not overwritten",async()=>{
 const wrong=structuredClone(candidate);wrong.topics[0].reviewedAudio["mission-success"].voice="other";
 assert.throws(()=>planProductionDrafts(wrong),/Klip/);
 const {rows,client}=db();
 await assert.rejects(()=>stageProductionDrafts({...client,Topic:{get:async()=>({id:"testing"})}},candidate),/produksi/);
 rows.Lesson.push({topic_id:NUMBER_PRODUCTION_TOPIC,topic_name:"Nombor hingga 100 — Tulis 0 hingga 10",content_status:"published",published_version_id:"live"});
 await assert.rejects(()=>stageProductionDrafts(client,candidate),/overwrite/);
 assert.equal(rows.LessonVersion.length,0);
});
