import test from "node:test";
import assert from "node:assert/strict";
import {TEN_IDENTITY,validateTenDraftBlocks} from "../base44/shared/studioSubtopicDraft.mjs";
import {TEN_REVISION,NUMBER_WORDS,prepareTenLesson,readTenQuizSpecs} from "../base44/shared/kenaliTenLearning.mjs";
const types=["STORY_HOOK","LEARNING_OBJECTIVE","CONCEPT_CPA","WORKED_EXAMPLE","INTERACTIVE_PRACTICE","KNOWLEDGE_CHECK","KEY_TAKEAWAY","MISSION_COMPLETE"];
const original={metadata:TEN_IDENTITY,lesson_version_id:"earlier",blocks:types.map(block_type=>({block_type,content:{text:"Versi awal"}}))};
test("revisi guru ialah versi baharu tanpa mengubah draf terdahulu",()=>{
 const lesson=prepareTenLesson(original);
 assert.equal(lesson.lesson_version_id,undefined);
 assert.equal(original.lesson_version_id,"earlier");
 assert.equal(lesson.blocks[0].content.ten_revision,TEN_REVISION);
 assert.equal(validateTenDraftBlocks(lesson.blocks),true);
 assert.deepEqual(lesson.blocks[7].content.total_xp,0);
 assert.deepEqual(lesson.blocks[7].content.total_coins,0);
 assert.throws(()=>prepareTenLesson({...original,metadata:{...TEN_IDENTITY,subtopic:"Kenali Sifar"}}));
});
test("bank rujukan ada 5+5, angka/rajah sepadan dan nama 1 hingga 10 lengkap",()=>{
 const quiz=prepareTenLesson(original).blocks[5].content.questions;
 assert.equal(quiz.filter(q=>q.round==="core").length,5);
 assert.equal(quiz.filter(q=>q.round==="practice").length,5);
 assert.equal(quiz.filter(q=>q.visual?.layout==="scatter").length,2);
 for(const q of quiz.filter(q=>q.visual))assert.equal(q.options[q.correct_index],String(q.visual.count));
 assert.equal(NUMBER_WORDS[7],"tujuh");
 const f=prepareTenLesson(original).blocks[6].content.flashcards;
 for(const card of f)assert.equal(card.definition,card.count+" · "+NUMBER_WORDS[card.visual.count]);
});
test("pelan model mengandungi 1..10 tanpa ulang dan tanpa soalan banding",()=>{
 const spec=[[3,"count"],[6,"word"],[8,"match"],[1,"match"],[10,"count"],[7,"scatter"],[2,"word"],[4,"match"],[5,"scatter"],[9,"match"]].map(([count,skill])=>({count,skill}));
 assert.deepEqual(readTenQuizSpecs(spec),spec);
 assert.equal(readTenQuizSpecs(spec.map((x,i)=>i===1?{...x,skill:"compare"}:x)),null);
 assert.equal(readTenQuizSpecs(spec.map((x,i)=>i===1?{...x,count:0}:x)),null);
 assert.equal(readTenQuizSpecs(spec.map((x,i)=>i===1?{...x,count:3}:x)),null);
});
