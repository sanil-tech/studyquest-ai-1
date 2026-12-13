import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { transform } from "esbuild";
import { missionMapPath } from "../src/lib/missionMapNavigation.mjs";
import {
  STUDIO_SUKATAN_TOPIC, STUDIO_VERIFIED_COMPLETION, STUDIO_VERIFIED_FORMAT,
  STUDIO_BLOCK_TYPES, SUKATAN_SCOPE, publishedSukatanMission, verifiedSukatanBlocks
} from "../base44/shared/studioVerifiedContracts.mjs";

const id = "lesson-ukur";
const versionId = "version-ukur";
const scope = SUKATAN_SCOPE["ukur-panjang"];
const lesson = {id, topic_id:STUDIO_SUKATAN_TOPIC, topic_name:scope.displayName,
  sp_code:scope.sp, content_status:"published", published_version_id:versionId,
  source_textbook_version:STUDIO_VERIFIED_COMPLETION};
const version={id:versionId,lesson_id:id,status:"published",year_level:"Tahun 1"};
const url="https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/example.wav";
const rows=STUDIO_BLOCK_TYPES.map((block_type,i)=>({id:"block-"+i,block_type,order_number:i+1,status:"published",
  lesson_version_id:versionId,
  payload:JSON.stringify(block_type==="STORY_HOOK"
    ? {suku_journey:{format:STUDIO_VERIFIED_FORMAT,completionMode:STUDIO_VERIFIED_COMPLETION,kind:scope.key,diagrams:scope.diagrams,
       clips:Object.fromEntries(["opening","closing","bonus-intro","bonus-done"].map(k=>[k,url]))}}
    : block_type==="KNOWLEDGE_CHECK"?{questions:Array.from({length:10},(_,j)=>({round:j<5?"core":"practice",stem:"Soalan",options:["A","B"]}))}:{}),
}));

test("generic chapter URL redirects to the island and does not use the curated fallback", async()=>{
  const page=await readFile(new URL("../src/pages/LessonPage.jsx",import.meta.url),"utf8");
  assert.match(page,/topicId===STUDIO_SUKATAN_TOPIC[\s\S]*!exactLink[\s\S]*to=\{missionMapPath\(subjectId,topicId\)\}/);
  assert.match(page,/if \(topicId === STUDIO_SUKATAN_TOPIC\) return null/);
  assert.equal(missionMapPath("math",STUDIO_SUKATAN_TOPIC),"/study/math?bab="+STUDIO_SUKATAN_TOPIC);
});

test("an exact, verified archive can be read in any row order, but incomplete or foreign content never passes",()=>{
 const found=publishedSukatanMission(lesson);
 assert.equal(found,scope);
 assert.deepEqual(verifiedSukatanBlocks([...rows].reverse(),versionId,found).map(x=>x.block_type),STUDIO_BLOCK_TYPES);
 assert.equal(verifiedSukatanBlocks(rows.slice(1),versionId,found),null);
 assert.equal(verifiedSukatanBlocks(rows,"different",found),null);
 assert.equal(verifiedSukatanBlocks(rows,versionId,SUKATAN_SCOPE["ukur-jisim"]),null);
 assert.equal(publishedSukatanMission({...lesson,source_textbook_version:"legacy"}),null);
});

test("live backend rejects legacy and mismatched lessons instead of showing them", async()=>{
 const source=await readFile(new URL("../base44/functions/getLearningPackage/entry.ts",import.meta.url),"utf8");
 const {code}=await transform(source.replace(/^import .*\n/gm,""),{loader:"ts"});
 let handler;
 const db={entities:{
   Lesson:{get:async requested=>requested===id?lesson:requested==="legacy"?{...lesson,id:"legacy",source_textbook_version:"legacy"}:null,
     filter:async()=>[lesson]},
   LessonVersion:{get:async requested=>requested===versionId?version:null},
   LessonBlock:{filter:async()=>rows},
 }};
 new Function("Deno","createClientFromRequest","isAdminOrTeacher","NUMBER_PRODUCTION_TOPIC",
   "STUDIO_SUKATAN_TOPIC","publishedSukatanMission","verifiedSukatanBlocks",code)(
   {serve:fn=>{handler=fn;}},()=>({auth:{me:async()=>null},asServiceRole:db}),()=>false,"numbers",
   STUDIO_SUKATAN_TOPIC,publishedSukatanMission,verifiedSukatanBlocks);
 const open=body=>handler(new Request("https://example.invalid",{method:"POST",body:JSON.stringify(body)}));
 assert.equal((await open({topic_id:STUDIO_SUKATAN_TOPIC})).status,409);
 assert.equal((await open({topic_id:STUDIO_SUKATAN_TOPIC,preview:true})).status,409);
 assert.equal((await open({topic_id:STUDIO_SUKATAN_TOPIC,lesson_id:"legacy"})).status,404);
 assert.equal((await open({topic_id:"other",lesson_id:id})).status,409);
 const live=await open({topic_id:STUDIO_SUKATAN_TOPIC,lesson_id:id});
 assert.equal(live.status,200);
 const result=await live.json();
 assert.equal(result.package_type,"REVIEWED_SUKATAN_JOURNEY");
 assert.equal(result.lesson.id,id);
 assert.equal(result.version.id,versionId);
 assert.equal(result.content_blocks.length,8);
});
