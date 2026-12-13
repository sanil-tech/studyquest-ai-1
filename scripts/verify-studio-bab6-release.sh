#!/usr/bin/env bash
# Run from the Base44 project root. Uses fixture users and records, never production.
set -euo pipefail
temp=$(mktemp "$PWD/.studio-b6-release.XXXXXX.mjs")
trap 'rm -f -- "$temp"' EXIT
./node_modules/.bin/esbuild --bundle --packages=external --platform=node --format=esm --outfile="$temp" --loader:.jpg=dataurl --loader:.jpeg=dataurl --loader:.png=dataurl --loader:.webp=dataurl --loader:.svg=dataurl --loader:.mp3=dataurl --loader:.wav=dataurl --sourcefile=verify-bab6-release.mjs --loader=js --log-level=warning <<'JS'
import fs from "node:fs";
import assert from "node:assert/strict";
import {buildKssrLesson} from "./src/data/kssr/matematikTahun1.js";
import {buildStudioDraftSpec as adapt} from "./src/data/kssr/draftStudioAdapter.mjs";
import {buildVerifiedStudioAuthorPayload} from "./src/lib/studioVerifiedAuthor.mjs";
import {SUKATAN_SCOPE,STUDIO_SUKATAN_NAME,STUDIO_VERIFIED_APP_ID,STUDIO_VERIFIED_COMPLETION,studioMedia} from "./base44/shared/studioVerifiedContracts.mjs";
import {validateStudioDraftBody} from "./base44/shared/studioVerifiedAuthority.mjs";
import {studioCoreProofSigner,studioVerifiedProgressOperation as operation} from "./base44/shared/studioVerifiedProgress.mjs";
import {sukatanIslandCatalog} from "./src/lib/adventureIslandMaps.mjs";
const drafts=JSON.parse(fs.readFileSync("src/data/kssr/draf-studio-bab6.json","utf8"));
const real=JSON.parse(fs.readFileSync("src/data/kssr/sukatanLedaClips.json","utf8"));
const clone=structuredClone, key=drafts[0].id, qa="qa-pupil", other="other-pupil", lessonId="studio-lesson", versionId="studio-published";
const hasMatch=(row,q)=>Object.entries(q).every(([k,v])=>v===null?row[k]==null:row[k]===v);
let counter=0, realCount=0;
for(const m of drafts){
 const scope=SUKATAN_SCOPE[m.id];
 const spec=adapt(m,{topicNumber:6,topic:STUDIO_SUKATAN_NAME,skTitle:"Unit Bukan Piawai",diagrams:"sukatan-v1",clips:real[m.id]||{}});
 const full=buildKssrLesson(spec);
 assert.equal(full.meta.subtopic,m.title);
 const audio=studioMedia(full).scripts;
 const assets=Object.fromEntries(Object.entries(audio).map(([slot,text])=>[slot,{text,url:"https://media.base44.com/files/public/"+STUDIO_VERIFIED_APP_ID+"/"+slot+".wav"}]));
 assert.equal(buildVerifiedStudioAuthorPayload(full,{}),null);
 if(real[m.id]){
   const realBody=buildVerifiedStudioAuthorPayload(full,real[m.id]);
   assert.ok(realBody,m.id+" real clip map");
   assert.ok(await validateStudioDraftBody(realBody),m.id+" exact real clip body");
   realCount++;
 }
 const body=buildVerifiedStudioAuthorPayload(full,assets);
 assert.ok(await validateStudioDraftBody(body),m.id);
 const media=studioMedia({blocks:body.package.blocks});
 assert.equal(media.scripts,undefined);
 const rows=body.package.blocks.find(b=>b.block_type==="KNOWLEDGE_CHECK").content.questions;
 assert(rows.every(q=>q.correct_index===undefined&&q.explanation===undefined&&q.visual.description===undefined));
 const tampered=clone(body);
 tampered.studio_release_assets.opening.text+=" ?";
 assert.equal(await validateStudioDraftBody(tampered),null);
 const wrongLesson=clone(body);
 wrongLesson.topic_id="topic-spoof";
 assert.equal(await validateStudioDraftBody(wrongLesson),null);
 const wrongDisplay=clone(body);
 wrongDisplay.package.blocks.find(b=>b.block_type==="KNOWLEDGE_CHECK").content.questions[0].stem+=" tampered";
 assert.equal(await validateStudioDraftBody(wrongDisplay),null);
 const wrongArt=clone(body);
 wrongArt.package.blocks.find(b=>b.block_type==="STORY_HOOK").content.suku_journey.opening.artPrompt+=" tampered";
 assert.equal(await validateStudioDraftBody(wrongArt),null);
 const wrongFile=clone(body);
 wrongFile.studio_release_assets.opening.url="https://fake.invalid/audio.wav";
 assert.equal(await validateStudioDraftBody(wrongFile),null);
 if(m.id!==key)continue;
 const tables={
   User:[qa,other].map(id=>({id,app_role:"student",is_child_account:true,school_year:"Tahun 1"})),
   Lesson:[{id:lessonId,topic_id:scope.topicId,topic_name:scope.displayName,subject_name:"Matematik",sp_code:scope.sp,content_status:"published",published_version_id:versionId,source_textbook_version:STUDIO_VERIFIED_COMPLETION}],
   LessonVersion:[{id:versionId,lesson_id:lessonId,year_level:"Tahun 1",sp_code:scope.sp,status:"published"}],
   LessonBlock:body.package.blocks.map(b=>({block_type:b.block_type,payload:b.content,lesson_version_id:versionId,status:"published"})),
   LessonProgress:[],Progress:[],Wallet:[],CoinTransaction:[],
 };
 const db=Object.fromEntries(Object.entries(tables).map(([table,rows])=>[table,{
  async get(id){return clone(rows.find(r=>r.id===id));},
  async filter(q){return clone(rows.filter(row=>hasMatch(row,q)));},
  async create(data){const row={id:"fixture-"+ ++counter,...data};rows.push(row);return clone(row);},
  async update(id,data){const row=rows.find(x=>x.id===id);Object.assign(row,data);return clone(row);},
  async updateMany(q,data){const hit=rows.filter(x=>hasMatch(x,q));for(const row of hit){Object.assign(row,data.$set);for(const [k,n] of Object.entries(data.$inc||{}))row[k]=(row[k]||0)+n;}return {success:true,updated:hit.length};}
 }]));
 const proof=await studioCoreProofSigner("synthetic-proof-secret-which-is-not-used-outside-tests");
 const invoke=(mode,fields={},pupil=qa)=>operation(db,pupil,{mode,mission_key:key,lesson_id:lessonId,lesson_version_id:versionId,...fields},proof);
 const core=spec.questions.slice(0,5).map(q=>q.correct_index),bonus=spec.questions.slice(5).map(q=>q.correct_index);
 assert.equal((await invoke("read")).body.lesson_status,"not_started");
 tables.LessonProgress.push({id:"forged-row",student_id:qa,lesson_id:lessonId,completion_status:"completed",completion_reward_state:"settled"});
 assert.equal((await invoke("read")).body.lesson_status,"not_started");
 assert.equal((await invoke("bonus",{answers:bonus})).status,409);
 tables.LessonProgress.pop();
 assert.equal((await invoke("check",{index:0,choice:(core[0]+1)%3})).body.correct,false);
 assert.equal((await invoke("check",{index:0,choice:core[0]})).body.correct,true);
 assert.equal((await invoke("check",{index:5,choice:bonus[0]})).status,409);
 assert.equal((await invoke("complete",{mission_key:"kenali-jisim",answers:core})).status,404);
 assert.equal((await invoke("complete",{lesson_version_id:"older-version",answers:core})).status,404);
 assert.equal((await invoke("complete",{answers:[7,7,7,7,7]})).status,422);
 assert.equal(tables.LessonProgress.length,0);
 const settlement=await Promise.all([invoke("complete",{answers:core}),invoke("complete",{answers:core})]);
 assert.deepEqual(settlement.map(r=>r.body.reward.status).sort(),["already_completed","awarded"]);
 assert.equal((await invoke("read")).body.lesson_status,"completed");
 assert.equal((await invoke("read",{},other)).body.lesson_status,"not_started");
 assert.equal((await invoke("check",{index:5,choice:bonus[0]})).body.correct,true);
 const bonusSettlement=await Promise.all([invoke("bonus",{answers:bonus}),invoke("bonus",{answers:bonus})]);
 assert.deepEqual(bonusSettlement.map(r=>r.body.reward.status).sort(),["already_claimed","awarded"]);
 assert.equal(tables.Progress[0].total_xp,15);
 assert.equal(tables.Wallet[0].balance,10);
 assert.equal(tables.CoinTransaction.length,2);
 assert.equal(tables.LessonProgress.length,1);
 assert.equal(sukatanIslandCatalog([...tables.Lesson,{...tables.Lesson[0],id:"fake",source_textbook_version:"legacy"}]).length,1);
}
console.log("Seven trusted draft packages; exact audio manifests from real branch: "+realCount+"; one strict verified reward flow, wrong/stale/cross-mission rejection, core/bonus idempotency and map admission passed.");
JS
node "$temp"
