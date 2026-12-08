import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {stripTypeScriptTypes} from "node:module";
import {TEN_REVISION} from "../base44/shared/kenaliTenLearning.mjs";
import {studioBlockContent} from "../base44/shared/studioSubtopicDraft.mjs";
import {kenaliTenPublishedVersion,readKenaliTenCatalogStatus,TEN_LESSON_ID} from "../src/lib/kenaliTenCatalogStatus.mjs";

const source=readFileSync(new URL("../base44/functions/completeKenaliTenPractice/entry.ts",import.meta.url),"utf8").replace(/^import .*;\n/gm,"");
const build=new Function("Deno","createClientFromRequest","verifyChildSessionToken","studioBlockContent","TEN_REVISION",stripTypeScriptTypes(source));
const answers=[3,0,1,2,3];
const lesson={id:TEN_LESSON_ID,topic_id:"6a67751abb108f8219842e83",topic_name:"Nombor hingga 100 — Kenali 1 hingga 10",subject_name:"Matematik",content_status:"published",published_version_id:"reviewed"};
function make({target=lesson}={}) {
 let handler, writes=0, rows=[];
 const db={
  User:{get:async id=>({id,app_role:"student",school_year:"Tahun 1",is_child_account:true,status:"active"})},
  LessonVersion:{get:async id=>({id,lesson_id:target.id,sp_code:"1.2.1",year_level:"Tahun 1",status:"published"})},
  Lesson:{get:async()=>target},
  LessonBlock:{filter:async()=>[
   {block_type:"STORY_HOOK",payload:{ten_revision:TEN_REVISION}},
   {block_type:"KNOWLEDGE_CHECK",payload:{questions:[...answers.map(correct_index=>({correct_index,round:"core"})),...Array.from({length:5},()=>({round:"practice"}))]}}
  ]},
  LessonProgress:{
   filter:async q=>rows.filter(row=>row.student_id===q.student_id&&row.lesson_id===q.lesson_id),
   create:async row=>{writes++;const saved={id:"row",...row};rows.push(saved);return saved;},
   update:async()=>{throw Error("unexpected update");}
  }
 };
 build({env:{get:()=>"s".repeat(40)},serve:fn=>{handler=fn}},
  ()=>({asServiceRole:{entities:db}}),
  async token=>["pupil-a","pupil-b"].includes(token)?{sub:token,role:"student"}:null,studioBlockContent,TEN_REVISION);
 const call=(mode,token="pupil-a",extra={})=>handler(new Request("https://unit.invalid",{method:"POST",body:JSON.stringify({mode,lesson_version_id:"reviewed",child_session_token:token,...extra})}));
 return {call,writes:()=>writes,rows:()=>rows};
}
test("five core answers save an idempotent personal completion without score or rewards",async()=>{
 const t=make();
 assert.deepEqual(await (await t.call("read")).json(),{success:true,completed:false});
 const a=await Promise.all([t.call("complete","pupil-a",{answers}),t.call("complete","pupil-a",{answers})]);
 assert.equal(a[0].status,200);assert.equal(a[1].status,200);assert.equal(t.writes(),1);
 assert.deepEqual(await (await t.call("read")).json(),{success:true,completed:true});
 assert.deepEqual(await (await t.call("read","pupil-b")).json(),{success:true,completed:false});
 assert.deepEqual(Object.keys(t.rows()[0]).sort(),["completed_at","completion_status","id","lesson_id","sp_code","student_id"]);
});
test("incomplete or wrong core, invalid session and other same-SP lesson are rejected",async()=>{
 const t=make();
 assert.equal((await t.call("complete","pupil-a",{answers:answers.slice(0,4)})).status,400);
 assert.equal((await t.call("complete","pupil-a",{answers:[...answers.slice(0,4),0]})).status,422);
 assert.equal((await t.call("complete","anonymous",{answers})).status,401);
 assert.equal((await make({target:{...lesson,id:"some-other-id"}}).call("complete","pupil-a",{answers})).status,404);
 assert.equal(t.writes(),0);
});
test("catalog uses a read-only request only for Kenali 1 hingga 10",async()=>{
 assert.equal(kenaliTenPublishedVersion(lesson),"reviewed");
 assert.equal(kenaliTenPublishedVersion({...lesson,id:"another-lesson"}),null);
 let request;
 const call=async (...args)=>{request=args;return {data:{success:true,completed:true}};};
 assert.equal(await readKenaliTenCatalogStatus(call,"pupil-a","reviewed"),"completed");
 assert.deepEqual(request,["completeKenaliTenPractice",{mode:"read",lesson_version_id:"reviewed",child_session_token:"pupil-a"}]);
 assert.equal(await readKenaliTenCatalogStatus(async()=>{throw Error();},"pupil-a","reviewed"),"unknown");
});
