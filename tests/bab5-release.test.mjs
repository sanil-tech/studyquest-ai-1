import {test} from "node:test";
import assert from "node:assert/strict";
import {KALENDAR_DRAFT,SOLVE_TIME_DRAFT} from "../src/data/kssr/bab5KalendarDraf.mjs";
import {BAB5_RELEASE_TOPIC,BAB5_RELEASE_READY,bab5ReleaseForKind,approvedBab5Media,approvedBab5Questions,bab5PublishProblems} from "../base44/shared/bab5Release.mjs";
import {calendarProgressOperation,solveTimeProgressOperation,sebutWaktuProgressOperation} from "../base44/shared/kenaliWaktuProgress.mjs";

const testMedia=(d,p)=>({...d.story.sukuJourney,releaseState:BAB5_RELEASE_READY,completionMode:p.scope,
 clips:Object.fromEntries(Object.keys(d.story.sukuJourney.scripts).map((k,i)=>[k,"https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/test-"+i+".wav"]))});
function make(d,stage="published"){
 const p=bab5ReleaseForKind(d.story.sukuJourney.kind), version={id:p.kind+"-version",lesson_id:p.kind+"-lesson",year_level:"Tahun 1",sp_code:p.sp,status:stage};
 const lesson={id:version.lesson_id,topic_id:BAB5_RELEASE_TOPIC,topic_name:"Masa dan Waktu — "+p.title,sp_code:p.sp,subject_name:"Matematik",content_status:stage,published_version_id:version.id};
 const blocks=["STORY_HOOK","LEARNING_OBJECTIVE","CONCEPT_CPA","WORKED_EXAMPLE","INTERACTIVE_PRACTICE","KNOWLEDGE_CHECK","KEY_TAKEAWAY","MISSION_COMPLETE"].map(t=>({block_type:t,lesson_version_id:version.id,status:stage,payload:t==="STORY_HOOK"?{suku_journey:testMedia(d,p)}:t==="KNOWLEDGE_CHECK"?{questions:structuredClone(d.questions)}:{}}));
 const bank=d.questions.map(q=>({lesson_version_id:version.id,lesson_id:lesson.id,status:stage,question:q.stem,correct_answer:String.fromCharCode(65+q.correct_index),options_json:JSON.stringify(q.options)}));
 const answers=(mode)=>d.questions.filter(q=>q.round===(mode==="bonus"?"practice":"core")).map(q=>q.correct_index);
 return {p,version,lesson,blocks,bank,answers};
}
function fixture(){
 const calendar=make(KALENDAR_DRAFT),solve=make(SOLVE_TIME_DRAFT);
 const rows={User:["test","another"].map(id=>({id,app_role:"student",is_child_account:true,school_year:"Tahun 1"})),
 Lesson:[calendar.lesson,solve.lesson], LessonVersion:[calendar.version,solve.version], LessonBlock:[...calendar.blocks,...solve.blocks],
 LessonProgress:[],Progress:[],Wallet:[],CoinTransaction:[]};
 let seed=0;const match=(row,q)=>Object.entries(q).every(([k,v])=>v===null?row[k]==null:row[k]===v);
 const db=Object.fromEntries(Object.entries(rows).map(([key,table])=>[key,{
  async get(id){return structuredClone(table.find(r=>r.id===id));},
  async filter(q){return structuredClone(table.filter(row=>match(row,q)));},
  async create(data){const x={id:"fixture-"+ ++seed,...data};table.push(x);return structuredClone(x);},
  async update(id,data){const x=table.find(r=>r.id===id);Object.assign(x,data);return structuredClone(x);},
  async updateMany(q,data){const hits=table.filter(r=>match(r,q));for(const x of hits){Object.assign(x,data.$set);for(const [k,n] of Object.entries(data.$inc||{}))x[k]=(x[k]||0)+n;}return {success:true,updated:hits.length};}
 }]));
 const run=(operation,mission,mode="complete",student="test",answers=mission.answers(mode))=>operation(db,student,{mode,answers,lesson_version_id:mission.version.id,student_id:"not-the-signed-in-student"});
 return {calendar,solve,rows,run};
}
test("both canonical answer banks match server-side reviewed fixtures; Calendar audio is complete",async()=>{
 const c=bab5ReleaseForKind(KALENDAR_DRAFT.story.sukuJourney.kind);
 const s=bab5ReleaseForKind(SOLVE_TIME_DRAFT.story.sukuJourney.kind);
 assert.equal(await approvedBab5Questions(c,KALENDAR_DRAFT.questions),true);
 assert.equal(await approvedBab5Questions(s,SOLVE_TIME_DRAFT.questions),true);
 assert.equal(await approvedBab5Questions(c,SOLVE_TIME_DRAFT.questions),false);
 assert.equal(await approvedBab5Media(c,KALENDAR_DRAFT.story.sukuJourney),true);
 const solveMedia=SOLVE_TIME_DRAFT.story.sukuJourney;
 const pending=Object.keys(solveMedia.clips).length===0;
 assert.equal(await approvedBab5Media(s,solveMedia),!pending);
});
test("publication validates draft ID, 8 blocks, exact 10-row independent bank, digests and scoped audio",async()=>{
 for(const lesson of [KALENDAR_DRAFT,SOLVE_TIME_DRAFT]){
  const fresh=()=>make(lesson,"draft"), d=fresh();
  assert.deepEqual(await bab5PublishProblems(d.p,d),[]);
  for(const [mutation,field] of [
   [x=>x.version.lesson_id="elsewhere","Identiti"],[x=>x.version.status="archived","Identiti"],
   [x=>x.blocks.pop(),"Lapan blok"],[x=>x.bank[0].lesson_version_id="other-version","Bank"],
   [x=>x.bank[1]=x.bank[0],"Bank"],[x=>x.blocks.find(b=>b.block_type==="KNOWLEDGE_CHECK").payload.questions[0].correct_index=2,"Bank"],
   [x=>x.blocks[0].payload.suku_journey.clips.opening="https://other.invalid/audio.wav","klip Suku"],
   [x=>x.blocks[0].payload.suku_journey.releaseState="review-only","klip Suku"]
  ]){const variant=fresh();mutation(variant);assert.match((await bab5PublishProblems(variant.p,variant)).join(" "),new RegExp(field));}
 }
});
test("wrong answers, unsigned-role profiles, similarly named older lessons and altered banks cannot settle rewards",async()=>{
 const {calendar,solve,rows,run}=fixture();
 assert.equal((await run(calendarProgressOperation,calendar,"complete","test",[2,2,2,2,2])).status,422);
 assert.equal((await run(calendarProgressOperation,solve)).status,404);
 assert.equal((await run(solveTimeProgressOperation,calendar)).status,404);
 assert.equal((await run(sebutWaktuProgressOperation,calendar)).status,404);
 rows.User[0].app_role="parent";
 assert.equal((await run(calendarProgressOperation,calendar)).status,403);
 rows.User[0].app_role="student";
 calendar.lesson.published_version_id="newer-version";
 assert.equal((await run(calendarProgressOperation,calendar)).status,404);
 calendar.lesson.published_version_id=calendar.version.id;
 calendar.blocks.find(b=>b.block_type==="KNOWLEDGE_CHECK").payload.questions[0].correct_index=2;
 assert.equal((await run(calendarProgressOperation,calendar)).status,404);
 assert.equal(rows.LessonProgress.length,0);
 assert.equal(rows.CoinTransaction.length,0);
});
test("core and bonus awarded once per mission, independent status and no alternate-pupil writes",async()=>{
 const {calendar,solve,rows,run}=fixture();
 assert.equal((await run(calendarProgressOperation,calendar,"read")).body.lesson_status,"not_started");
 assert.equal((await run(calendarProgressOperation,calendar,"bonus")).status,409);
 const core=await Promise.all([run(calendarProgressOperation,calendar),run(calendarProgressOperation,calendar)]);
 assert.deepEqual(core.map(r=>r.body.reward.status).sort(),["already_completed","awarded"]);
 assert.equal((await run(solveTimeProgressOperation,solve,"read")).body.lesson_status,"not_started");
 assert.equal((await run(solveTimeProgressOperation,solve,"bonus")).status,409);
 assert.equal((await run(calendarProgressOperation,calendar,"bonus","another")).status,409);
 const bonus=await Promise.all([run(calendarProgressOperation,calendar,"bonus"),run(calendarProgressOperation,calendar,"bonus")]);
 assert.deepEqual(bonus.map(r=>r.body.reward.status).sort(),["already_claimed","awarded"]);
 assert.equal((await run(solveTimeProgressOperation,solve)).body.reward.status,"awarded");
 assert.equal((await run(solveTimeProgressOperation,solve,"bonus")).body.reward.status,"awarded");
 assert.equal((await run(solveTimeProgressOperation,solve,"read")).body.lesson_status,"completed");
 assert.equal(rows.LessonProgress.length,2);
 assert.ok(rows.LessonProgress.every(x=>x.student_id==="test"));
 assert.equal(rows.Progress[0].total_xp,30);
 assert.equal(rows.Wallet[0].balance,20);
 assert.equal(rows.CoinTransaction.length,4);
});
