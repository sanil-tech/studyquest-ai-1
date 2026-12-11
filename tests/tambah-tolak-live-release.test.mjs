import assert from "node:assert/strict";
import test from "node:test";
import {ADD_SUB_TOPIC,ADD_SUB_REV,addSubLiveCatalog,addSubTitle,verifiedAddSubMarker,validAddSubAnswers,validateAddSubCheckpoint} from "../base44/shared/reviewedAddSubRelease.mjs";
import {ADD_SUB_CHAPTER} from "../src/data/kssr/tambahTolakTahun1.mjs";
const marker=id=>({add_sub_revision:ADD_SUB_REV,add_sub_mission:id});
const lessons=ADD_SUB_CHAPTER.map(q=>({topic_id:ADD_SUB_TOPIC,subject_name:"Matematik",topic_name:addSubTitle(q.id),sp_code:q.dskp[0],content_status:"published",published_version_id:"v-"+q.id}));
test("chapter is tied to the exact Tahun 1 topic, marker and textbook order",()=>{
 const ids=ADD_SUB_CHAPTER.map(m=>m.id);
 assert.deepEqual(addSubLiveCatalog([...lessons].reverse()),lessons);
 ids.forEach((id,i)=>{
  assert.equal(verifiedAddSubMarker(lessons[i],marker(id)),id);
  assert.equal(verifiedAddSubMarker({...lessons[i],topic_id:"tahun-dua"},marker(id)),null);
  assert.equal(verifiedAddSubMarker(lessons[i],marker(ids[(i+1)%ids.length])),null);
 });
});
test("completion accepts only the five correct answers from the matching mode",()=>{
 for(const t of ADD_SUB_CHAPTER){
   for(const [mode,list] of [["core",t.core],["bonus",t.bonus]]){
      const valid=list.map(q=>q.answer);
      assert.ok(validAddSubAnswers(t.id,mode,valid));
      assert.ok(!validAddSubAnswers(t.id,mode,valid.slice(1)));
      assert.ok(!validAddSubAnswers(t.id,mode,[...valid.slice(0,4),"not-an-answer"]));
   }
 }
});
test("progress checkpoints enforce bounds and preserve only verified answer prefixes",()=>{
 const sample={stage:2,furthest:2,index:0,flipped:false,bonus:false,answers:[]};
 assert.deepEqual(validateAddSubCheckpoint("tolak-lagi",sample),sample);
 assert.equal(validateAddSubCheckpoint("tolak-lagi",{...sample,stage:4,index:3}),null);
 assert.equal(validateAddSubCheckpoint("tolak-lagi",{...sample,answers:["45"]}),null);
});
import {addSubCatalogStatuses} from "../base44/shared/addSubProgressCatalog.mjs";
test("catalog keeps first completion visible and avoids using another pupil's rows",()=>{
 const pinned={l1:{versionId:"v1"},l2:{versionId:"v2"},l3:{versionId:"v3"},l4:{versionId:"v4"}};
 const rows=[
  {student_id:"a",lesson_id:"l1",completion_status:"completed"},
  {student_id:"a",lesson_id:"l1",completion_status:"in_progress",journey_checkpoint_version:"v1"},
  {student_id:"b",lesson_id:"l3",completion_status:"completed"},
  {student_id:"a",lesson_id:"l2",journey_checkpoint_version:"v2",journey_checkpoint_json:"{}"},
  {student_id:"a",lesson_id:"l4",journey_checkpoint_version:"old",journey_checkpoint_json:"{}"},
 ];
 assert.deepEqual(addSubCatalogStatuses(pinned,rows,"a"),{v1:"completed",v2:"in_progress",v3:"new",v4:"new"});
});
