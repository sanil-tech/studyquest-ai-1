import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {core,bonus,expected} from "../base44/shared/kp2027CompareModel.mjs";
import {BANDING_LESSON as id,BANDING_VERSION as version,BANDING_TOPIC as topic,BANDING_NAME as name,BANDING_SP as sp,BANDING_MARKER as revision,bandingBank,matchesBandingBank,correctBandingAnswers,isPublishedBanding,BANDING_PATH} from "../base44/shared/kp2027CompareRelease.mjs";
import {numberLiveCatalog,numberTextbookStop,nextPublishedNumberSibling,numberAdventureStop} from "../src/lib/numberLiveCatalog.mjs";
test("exact supported published package only; rejects stale, wrong ID, SP, topic, version and admin preview",()=>{
 const args={lesson:{id,topic_name:name,sp_code:sp,year_level:"Tahun 1",status:"published"},context:{topic_id:topic,subject_name:"Matematik"},version,topic,isPreview:false,hook:{banding_revision:revision}};
 assert.ok(isPublishedBanding(args));
 for(const patch of [{version:"legacy"},{topic:"other"},{isPreview:true},{hook:{}},{lesson:{...args.lesson,sp_code:"1.1.1"}},{lesson:{...args.lesson,id:"other"}},{lesson:{...args.lesson,status:"draft"}},{context:{...args.context,subject_name:"Sains"}}])
  assert.ok(!isPublishedBanding({...args,...patch}));
 assert.ok(BANDING_PATH.endsWith("?lessonId="+id));
});
test("published bank positions match every answer; neither legacy nor altered nor incomplete assessment passes",()=>{
 const bank=bandingBank(version,"published");
 assert.equal(bank.length,13);assert.ok(matchesBandingBank(bank));assert.ok(!matchesBandingBank(bank.slice(0,10)));
 assert.ok(!matchesBandingBank([{...bank[0],correct_answer:"wrong"},...bank.slice(1)]));
 assert.ok(!matchesBandingBank(bandingBank()));
 for(const [mode,a] of [["complete",core],["bonus",bonus]]){
   const correct=a.map(x=>x.options.indexOf(expected(x)));assert.ok(correctBandingAnswers(correct,mode));assert.ok(!correctBandingAnswers(correct.slice(1),mode));assert.ok(!correctBandingAnswers([4,...correct.slice(1)],mode));
 }
});
test("live card remains one exact slot and linked to neighboring number skills",()=>{
 const current={id,topic_id:topic,topic_name:name,content_status:"published",published_version_id:version};
 assert.equal(numberTextbookStop(current).name,"Banding Nombor hingga 100");
 assert.deepEqual(numberLiveCatalog([current]),[current]);
 assert.deepEqual(numberLiveCatalog([{...current,published_version_id:"legacy"}]),[]);
 const before={id:"before",title:"Nombor hingga 100 — Kenali 21 hingga 100",student_ready:true};
 const after={id:"after",title:"Nombor hingga 100 — Susunan Nombor",student_ready:true};
 const row={id,title:name,student_ready:true};
 assert.equal(nextPublishedNumberSibling([before,row,after],"before")?.id,id);
 assert.equal(nextPublishedNumberSibling([before,row,after],id)?.id,"after");
 assert.equal(nextPublishedNumberSibling([before,row,{...after,student_ready:false}],id),null);
});

test("KP2027 comparison moves to Misi 6 and keeps cover index independent",()=>{
 const titles=["Kenali 1 hingga 10","Kenali Sifar","Kenali 11 hingga 20","Tulis 11 hingga 20","Kenali 21 hingga 100","Banding Nombor hingga 100","Susunan Nombor"];
 const ids=["6b17fb6747998697494cbba2","6b0f56ff80badfbfdf2a8fbf","6b1809819764159d77cc0d40","6b189fbc3d6ad874a6fdb23c","before",id,"after"];
 const rows=titles.map((s,i)=>({id:ids[i], topic_id:topic,topic_name:"Nombor hingga 100 — "+s,content_status:"published",published_version_id:i===5?version:"p"+i}));
 const legacy={...rows[0],id:"support",topic_name:"Nombor hingga 100 — Kenali Nilai Tempat dan Nilai Digit"};
 assert.deepEqual(numberLiveCatalog([legacy,...rows].reverse()).map(x=>x.id),[...ids,"support"]);
 assert.deepEqual(rows.map(x=>numberAdventureStop(x,true).stop),[1,2,3,4,5,6,7]);
 assert.equal(numberAdventureStop(rows[0],true).artIndex,1);
 assert.equal(numberAdventureStop(rows[6],true).artIndex,10);
 const component=readFileSync(new URL("../src/components/student/NumberAdventureTrail.jsx",import.meta.url),"utf8");
 assert.match(component,/banding\?\[bandingArt,"Bantu Suku bandingkan tiga bekalan benih\.","0–100"\]/);
});
