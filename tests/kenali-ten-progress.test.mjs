import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {stripTypeScriptTypes} from "node:module";
import {finishValidatedSubtopic,finishValidatedSubtopicBonus} from "../base44/shared/subtopicCompletionReward.mjs";
import {TEN_REVISION} from "../base44/shared/kenaliTenLearning.mjs";
import {studioBlockContent} from "../base44/shared/studioSubtopicDraft.mjs";
import {kenaliTenPublishedVersion,readKenaliTenCatalogStatus,TEN_LESSON_ID} from "../src/lib/kenaliTenCatalogStatus.mjs";

const source=readFileSync(new URL("../base44/functions/completeKenaliTenPractice/entry.ts",import.meta.url),"utf8").replace(/^import .*;\n/gm,"");
const build=new Function("Deno","createClientFromRequest","verifyChildSessionToken","studioBlockContent","TEN_REVISION","finishValidatedSubtopic","finishValidatedSubtopicBonus",stripTypeScriptTypes(source));
const answers=[3,0,1,2,3], bonus=[0,1,2,3,0];
const lesson={id:TEN_LESSON_ID,topic_id:"6a67751abb108f8219842e83",topic_name:"Nombor hingga 100 — Kenali 1 hingga 10",subject_name:"Matematik",content_status:"published",published_version_id:"reviewed"};
function make({target=lesson}={}) {
 let handler, writes=0, rows=[];
 const collection=()=>{
   const values=[];
   const matches=(row,query)=>Object.keys(query).every(key=>query[key]===row[key]);
   return {filter:async query=>values.filter(row=>matches(row,query)),
     get:async id=>values.find(row=>row.id===id),
     create:async row=>{const saved={id:String(values.length),...row};values.push(saved);return saved},
     update:async (id,patch)=>Object.assign(values.find(row=>row.id===id),patch),
     updateMany:async (query,{$inc})=>{
       const found=values.filter(row=>matches(row,query));
       for(const row of found)for(const [key,delta] of Object.entries($inc))row[key]+=delta;
       return {success:true,updated:found.length};
     }};
 };
 const db={Wallet:collection(),Progress:collection(),CoinTransaction:collection(),
  User:{get:async id=>({id,app_role:"student",school_year:"Tahun 1",is_child_account:true,status:"active"})},
  LessonVersion:{get:async id=>({id,lesson_id:target.id,sp_code:"1.2.1",year_level:"Tahun 1",status:"published"})},
  Lesson:{get:async()=>target},
  LessonBlock:{filter:async()=>[
   {block_type:"STORY_HOOK",payload:{ten_revision:TEN_REVISION}},
   {block_type:"KNOWLEDGE_CHECK",payload:{questions:[...answers.map(correct_index=>({correct_index,round:"core"})),...bonus.map(correct_index=>({correct_index,round:"practice"}))]}}
  ]},
  LessonProgress:{
   filter:async q=>rows.filter(row=>row.student_id===q.student_id&&row.lesson_id===q.lesson_id),
   create:async row=>{writes++;const saved={id:"row",...row};rows.push(saved);return saved;},
   update:async(id,patch)=>Object.assign(rows.find(r=>r.id===id),patch)
  }
 };
 build({env:{get:()=>"s".repeat(40)},serve:fn=>{handler=fn}},
  ()=>({asServiceRole:{entities:db}}),
  async token=>["pupil-a","pupil-b"].includes(token)?{sub:token,role:"student"}:null,studioBlockContent,TEN_REVISION,finishValidatedSubtopic,finishValidatedSubtopicBonus);
 const call=(mode,token="pupil-a",extra={})=>handler(new Request("https://unit.invalid",{method:"POST",body:JSON.stringify({mode,lesson_version_id:"reviewed",child_session_token:token,...extra})}));
 return {call,writes:()=>writes,rows:()=>rows,db};
}
test("core and bonus settle once and persist to the correct pupil",async()=>{
 const t=make(), query={student_id:"pupil-a"};
 assert.deepEqual(await (await t.call("read")).json(),{success:true,completed:false,bonusClaimed:false});
 assert.equal((await t.call("bonus","pupil-a",{answers:bonus})).status,409);
 const result=await Promise.all([t.call("complete","pupil-a",{answers}),t.call("complete","pupil-a",{answers})]);
 const credits=await Promise.all(result.map(async r=>(await r.json()).reward));
 assert.deepEqual(credits.map(r=>r.coins).sort(),[0,5]);
 assert.equal(t.writes(),1);
 assert.equal((await t.call("bonus","pupil-a",{answers:[1,...bonus.slice(1)]})).status,422);
 const first=await (await t.call("bonus","pupil-a",{answers:bonus})).json();
 const again=await (await t.call("bonus","pupil-a",{answers:bonus})).json();
 assert.equal(first.reward.coins,5);
 assert.equal(again.reward.coins,0);
 assert.deepEqual(await (await t.call("read")).json(),{success:true,completed:true,bonusClaimed:true});
 assert.deepEqual(await (await t.call("read","pupil-b")).json(),{success:true,completed:false,bonusClaimed:false});
 assert.equal((await t.db.Wallet.filter(query))[0].balance,10);
 assert.equal((await t.db.Progress.filter(query))[0].total_xp,15);
 assert.equal((await t.db.CoinTransaction.filter(query)).length,2);
});
test("core and bonus add coins to an existing wallet without losing its balance",async()=>{
 const t=make(), query={student_id:"pupil-a"};
 const original=await t.db.Wallet.create({...query,balance:11});
 const other=await t.db.Wallet.create({student_id:"pupil-b",balance:7});
 const core=await (await t.call("complete","pupil-a",{answers})).json();
 assert.deepEqual(core.reward,{status:"awarded",xp:15,coins:5});
 assert.equal(core.celebration.coinsBefore,11);
 assert.equal(core.celebration.coinsAfter,16);
 const round=await (await t.call("bonus","pupil-a",{answers:bonus})).json();
 assert.deepEqual(round.reward,{status:"awarded",xp:0,coins:5});
 assert.equal(round.celebration.coinsAfter,21);
 assert.equal((await t.db.Wallet.get(original.id)).balance,21);
 assert.equal((await t.db.Wallet.get(other.id)).balance,7);
 assert.equal((await t.db.Wallet.filter(query)).length,1);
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
