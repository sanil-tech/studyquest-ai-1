import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import {TEN_DRAFT_SCOPE,TEN_IDENTITY,TEN_LESSON_NAME,readStudioDraftVersion,findExistingStudioLesson,validateTenDraftBlocks,isTenDraft} from '../base44/shared/studioSubtopicDraft.mjs';

const types=["STORY_HOOK","LEARNING_OBJECTIVE","CONCEPT_CPA","WORKED_EXAMPLE","INTERACTIVE_PRACTICE","KNOWLEDGE_CHECK","KEY_TAKEAWAY","MISSION_COMPLETE"];
const questions=Array.from({length:10},(_,i)=>({stem:"Berapa biji guli dalam kumpulan "+(i+1)+"?",options:["0","1","2","3"],correct_index:1,explanation:"Bilangan guli ialah satu.", visual:{type:"object_array",count:1}}));
const blocks=types.map(block_type=>({block_type,content:block_type==="KNOWLEDGE_CHECK"?{questions}:{example:"Bahan ujian sahaja",flashcards:[{term:"satu",definition:"1"}]}}));
const zero={id:"zero",topic_id:"topic",topic_name:"Nombor hingga 100 — Kenali Sifar",sp_code:"1.2.1",content_status:"published"};
test("same SP never redirects named subtopic to Kenali Sifar",()=>{
 assert.equal(findExistingStudioLesson([zero],TEN_LESSON_NAME,"1.2.1",true),null);
 assert.equal(isTenDraft({...TEN_IDENTITY,subtopic:"Kenali Sifar"}),false);
 const ten={...zero,topic_name:TEN_LESSON_NAME,id:"ten"};
 assert.equal(findExistingStudioLesson([zero,ten],TEN_LESSON_NAME,"1.2.1",true),ten);
 assert.throws(()=>findExistingStudioLesson([ten,ten],TEN_LESSON_NAME,"1.2.1",true),/bertindih/);
});
test("request rejects fewer than 10 questions",()=>{
 const broken=structuredClone(blocks); broken[5].content.questions.length=2;
 assert.equal(validateTenDraftBlocks(broken),false);
});
test("handler keeps Sifar untouched and saves an independently reopenable unpublished version",async()=>{
 const state={Subject:[{id:"subject",name:"Matematik"}],Topic:[{id:"topic",subject_id:"subject",name:TEN_IDENTITY.topic,form_level:"Tahun 1"}],Lesson:[structuredClone(zero)],LessonVersion:[],LessonBlock:[],QuestionBank:[],QuestionOption:[],Assessment:[]};
 const entities=Object.fromEntries(Object.entries(state).map(([k,rows])=>[k,{
   filter:async(q)=>rows.filter(item=>Object.keys(q).every(prop=>item[prop]===q[prop])),
   list:async()=>rows,
   create:async(data)=>{const row={...structuredClone(data),id:k+"_"+rows.length}; rows.push(row);return row;},
   update:async(id,data)=>Object.assign(rows.find(row=>row.id===id),structuredClone(data)),
 }]));
 let code=readFileSync(new URL("../base44/functions/saveGeneratedLesson/entry.ts",import.meta.url),"utf8");
 code=code.replace(/^import .*;\r?$/gm,"");
 const handler=new Function("createClientFromRequest","requireRole","TEN_DRAFT_SCOPE","isTenDraft","findExistingStudioLesson","validateTenDraftBlocks",stripTypeScriptTypes(code,{mode:"transform"}).replace("export default async function","return async function"))(
  ()=>({asServiceRole:{entities}}),async()=>({user:{id:"test-admin"},errorResponse:null}),TEN_DRAFT_SCOPE,isTenDraft,findExistingStudioLesson,validateTenDraftBlocks);
 const invoke=body=>handler(new Request("https://test.invalid/draft",{method:"POST",body:JSON.stringify(body)}));
 assert.equal((await (await invoke({studio_draft_check:true})).json()).scope,TEN_DRAFT_SCOPE);
 assert.equal(state.LessonVersion.length,0);
 let r=await invoke({studio_draft_scope:TEN_DRAFT_SCOPE,subject:"Matematik",year_level:"Tahun 1",topic:TEN_IDENTITY.topic,
   subtopic:TEN_IDENTITY.subtopic,sp_code:"1.2.1",sk_code:"1.2",package:{version:"2.0",title:"Kenali 1 hingga 10: Draf ujian",blocks}});
 assert.equal(r.status,200,JSON.stringify(await r.clone().json()));
 assert.deepEqual(state.Lesson[0],zero);
 assert.equal(state.Lesson.length,2);
 assert.equal(state.Lesson[1].topic_name,TEN_LESSON_NAME);
 assert.equal(state.LessonVersion[0].preview_status,"NOT_VIEWED");
 assert.equal(state.LessonVersion[0].review_status,"draft");
 assert.equal(state.LessonVersion[0].content_completion_percentage,100);
 const restored=readStudioDraftVersion(state.LessonVersion[0],state.LessonBlock,state.QuestionBank);
 assert.equal(restored.metadata.title,"Kenali 1 hingga 10: Draf ujian");
 assert.deepEqual(restored.blocks[5].content.questions,questions);
 assert.throws(()=>readStudioDraftVersion(state.LessonVersion[0],state.LessonBlock,[{...state.QuestionBank[0],correct_answer:"C"},...state.QuestionBank.slice(1)]),/tidak sepadan/);
});
