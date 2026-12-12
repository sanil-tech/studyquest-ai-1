import assert from "node:assert/strict";
import test from "node:test";
import {WANG_MISSIONS} from "../src/data/kssr/wangTahun1.mjs";
import {wangProgressOperation as run,WANG_BANK as keys,WANG_TOPIC} from "../base44/shared/wangProgress.mjs";
const pins=Object.fromEntries(Object.entries(keys).map(([key,row])=>[key,{...row,lessonId:"lesson-"+key,versionId:"version-"+key}]));
const first="kenali-wang", qa="qa-test-pupil", second="second-test-pupil";
function fixture(){
 const rows={User:[qa,second].map(id=>({id,app_role:"student",is_child_account:true,school_year:"Tahun 1"})),Lesson:[],LessonVersion:[],LessonProgress:[],Progress:[],Wallet:[],CoinTransaction:[]};
 for(const x of Object.values(pins)){
  rows.Lesson.push({id:x.lessonId,topic_id:WANG_TOPIC,source_textbook_version:"wang-tahun1-leda-1",topic_name:x.title,sp_code:x.sp,content_status:"published",published_version_id:x.versionId});
  rows.LessonVersion.push({id:x.versionId,lesson_id:x.lessonId,year_level:"Tahun 1",quality_feedback:"wang-tahun1-leda-1",sp_code:x.sp,status:"published"});
 }
 let id=0;
 const matches=(record,q)=>Object.entries(q).every(([key,value])=>value?.$in?value.$in.includes(record[key]):value===null?record[key]==null:record[key]===value);
 const db=Object.fromEntries(Object.entries(rows).map(([k,table])=>[k,{
  async get(id){return structuredClone(table.find(r=>r.id===id));},
  async filter(query){return structuredClone(table.filter(r=>matches(r,query)));},
  async create(data){const row={id:"qa-row-"+ ++id,...data};table.push(row);return structuredClone(row);},
  async update(id,data){const row=table.find(r=>r.id===id);Object.assign(row,data);return structuredClone(row);},
  async updateMany(query,data){
   const hit=table.filter(r=>matches(r,query));
   for(const row of hit){Object.assign(row,data.$set||{});for(const [k,v] of Object.entries(data.$inc||{}))row[k]=(row[k]||0)+v;}
   return {success:true,updated:hit.length};
  },
 }]));
 const apply=(params,pupil=qa)=>run(db,pupil,{mission:first,...params});
 return {rows,apply};
}
test("all question indices match the five reviewed banks",()=>{
 assert.equal(WANG_MISSIONS.length,5);
 for(const m of WANG_MISSIONS)for(const group of ["core","bonus"])assert.deepEqual(keys[m.id][group],m[group].map(q=>q.choices.indexOf(q.answer)));
});
test("checkpoints resume the right mission and stop, are private per pupil and prohibit skipping",async()=>{
 const {apply,rows}=fixture();
 assert.equal((await apply({mode:"save",stage:4})).status,409);
 for(const stage of [1,2,3])assert.equal((await apply({mode:"save",stage})).status,200);
 await apply({mode:"save",stage:2});
 const read=(await apply({mode:"catalog"})).body.statuses;
 assert.deepEqual(read[first].checkpoint,{stage:2,furthest:3});
 assert.equal((await apply({mode:"catalog"},second)).body.statuses[first].checkpoint,null);
 assert.equal(rows.LessonProgress.length,1);
 rows.User[1].school_year="Tahun 2";
 assert.equal((await apply({mode:"catalog"},second)).status,403);
});
test("completion and bonus pay only once; history contains the correct lesson ID",async()=>{
 const {apply,rows}=fixture();
 assert.equal((await apply({mode:"bonus",answers:keys[first].bonus})).status,409);
 for(const stage of [1,2,3,4])await apply({mode:"save",stage});
 assert.equal((await apply({mode:"complete",answers:[0,1]})).status,422);
 const core=await Promise.all([apply({mode:"complete",answers:keys[first].core}),apply({mode:"complete",answers:keys[first].core})]);
 assert.deepEqual(core.map(x=>[x.body.reward.status,x.body.reward.xp,x.body.reward.coins]),[["awarded",15,5],["already_completed",0,0]]);
 const bon=await Promise.all([apply({mode:"bonus",answers:keys[first].bonus}),apply({mode:"bonus",answers:keys[first].bonus})]);
 assert.deepEqual(bon.map(x=>x.body.reward.coins),[5,0]);
 assert.equal(rows.Wallet[0].balance,10);
 assert.equal(rows.Progress[0].total_xp,15);
 assert.equal(rows.CoinTransaction.length,2);
 assert.deepEqual(rows.LessonProgress.map(x=>[x.lesson_id,x.completion_status,x.completion_reward_state,x.bonus_reward_state]),[[pins[first].lessonId,"completed","settled","settled"]]);
 assert.equal((await apply({mode:"catalog"})).body.statuses[first].bonusClaimed,true);
});
test("wrong version or duplicate progress records are rejected without awarding",async()=>{
 const {apply,rows}=fixture();
 rows.LessonVersion[0].status="draft";
 assert.equal((await apply({mode:"save",stage:1})).status,404);
 rows.LessonVersion[0].status="published";
 await apply({mode:"save",stage:1});
 rows.LessonProgress.push({...rows.LessonProgress[0],id:"duplicate"});
 assert.equal((await apply({mode:"complete",answers:keys[first].core})).status,409);
 assert.equal(rows.CoinTransaction.length,0);
});
