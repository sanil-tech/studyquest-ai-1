import test from "node:test";
import assert from "node:assert/strict";
import {inspectBentukProductionReadiness} from "../base44/shared/bentukProductionReadiness.mjs";
import {BENTUK_ANCHOR_YEAR_TOPIC,BENTUK_SUBJECT,BENTUK_DISPLAY,BENTUK_MARKER,bentukExpectedBlocks} from "../base44/shared/bentuk3dReleaseAuthority.mjs";
const pin={topicId:"prod-bentuk",lessonId:"prod-mission",versionId:"prod-v1"};
const anchor={id:BENTUK_ANCHOR_YEAR_TOPIC,subject_id:BENTUK_SUBJECT,name:"Masa dan Waktu",form_level:"Tahun 1"};
const shape={...anchor,id:pin.topicId,name:"Bentuk"};
const lesson={id:pin.lessonId,topic_id:pin.topicId,topic_name:BENTUK_DISPLAY,subject_name:"Matematik",sp_code:"7.1.1",source_textbook_version:BENTUK_MARKER,content_status:"draft"};
const version={id:pin.versionId,lesson_id:pin.lessonId,sp_code:"7.1.1",year_level:"Tahun 1",status:"draft"};
const student=(id,extra={})=>({id,is_child_account:true,app_role:"student",school_year:"Tahun 1",status:"active",...extra});
const progress=(s,extra={})=>({id:"row-"+s,student_id:s,lesson_id:pin.lessonId,sp_code:"7.1.1",completion_status:"in_progress",...extra});
function fixture(){
 const t={User:[student("a"),student("b"),student("c",{account_locked:true}),student("d",{status:"inactive"}),student("e",{school_year:"Tahun 2"})],
  Topic:[anchor,shape],Lesson:[lesson],LessonVersion:[version],LessonBlock:bentukExpectedBlocks().map(x=>({...x,lesson_version_id:pin.versionId,status:"draft"})),
  QuestionBank:[],LessonProgress:[progress("a"),progress("b")]};
 const db=Object.fromEntries(Object.entries(t).map(([k,rows])=>[k,{
 get:async id=>rows.find(x=>x.id===id),
 filter:async(q,_sort,limit)=>rows.filter(x=>Object.entries(q).every(([a,b])=>b?.$gt?x[a]>b.$gt:x[a]===b)).slice(0,limit??rows.length),
 create:async()=>assert.fail("Readiness must not create"),update:async()=>assert.fail("Readiness must not update")
 }]));
 return {t,db};
}
test("readiness includes every eligible pupil but excludes locked, inactive and wrong school year",async()=>{
 const {db}=fixture();
 assert.deepEqual(await inspectBentukProductionReadiness(db,pin),{ready:true,reason:"data_ready",eligible:2,prepared:2,missing:0,invalid:0});
});
test("a missing, duplicate, or partially settled row blocks the cohort",async()=>{
 const {db,t}=fixture();
 t.LessonProgress.splice(1,1);
 assert.deepEqual(await inspectBentukProductionReadiness(db,pin),{ready:false,reason:"pupil_rows_not_ready",eligible:2,prepared:1,missing:1,invalid:0});
 t.LessonProgress.push(progress("b"),progress("b",{id:"extra-row"}));
 assert.equal((await inspectBentukProductionReadiness(db,pin)).invalid,1);
 t.LessonProgress.splice(1,2,progress("b",{completion_reward_state:"processing"}));
 assert.equal((await inspectBentukProductionReadiness(db,pin)).invalid,1);
});
test("a test anchor, absent pin or incomplete snapshot cannot pass",async()=>{
 const {db,t}=fixture(); 
 assert.equal((await inspectBentukProductionReadiness(db,null)).reason,"production_pin_missing");
 t.LessonBlock.pop();
 assert.equal((await inspectBentukProductionReadiness(db,pin)).reason,"approved_snapshot_unverified");
 t.Topic.splice(0,1,{...anchor,id:"6b1e0226738336d3a97a6083",subject_id:"6b151e90593edb261e84dc83"});
 assert.equal((await inspectBentukProductionReadiness(db,pin)).reason,"not_production");
});
test("new enrolment requires its own verified row and a failed read stays closed",async()=>{
 const {db,t}=fixture();t.User.push(student("f"));
 assert.equal((await inspectBentukProductionReadiness(db,pin)).missing,1);
 db.User.filter=async()=>{throw Error("temporary read failure");};
 assert.deepEqual(await inspectBentukProductionReadiness(db,pin),{ready:false,reason:"read_failed"});
});
