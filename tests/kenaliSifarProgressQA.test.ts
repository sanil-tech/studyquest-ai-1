import { QA_STUDENT, QA_LESSON, gradeRound, persistKenaliSifarQA } from '../base44/shared/kenaliSifarProgressQA.ts';
import assert from 'node:assert/strict';
const versionId = '6b151e90e3fcf55fcdc61bc4';
const quiz = { questions: Array.from({length:10},()=>({options:['a','b','c'],correct_index:1})) };
const answers = Array.from({length:10},(_,i)=>({question_index:9-i,option_index:i===0?1:0}));
const body = {lesson_id:QA_LESSON,lesson_version_id:versionId,student_id:'different',score:100,answers};
function fixture() {
  const student = {id:QA_STUDENT,app_role:'student',school_year:'Tahun 1',is_child_account:true};
  const lesson = {id:QA_LESSON,topic_id:'6b151e90e37d81c8912552ee',content_status:'published',published_version_id:versionId};
  const version = {id:versionId,lesson_id:QA_LESSON,status:'published'};
  const row: any[] = [];
  const db = {
    User:{ get: async (id: string) => { assert.equal(id,QA_STUDENT); return student; } },
    Lesson:{get:async()=>lesson}, LessonVersion:{get:async()=>version},
    LessonBlock:{filter:async()=>[{lesson_version_id:versionId,status:'published',block_type:'KNOWLEDGE_CHECK',payload:quiz}]},
    LessonProgress:{
      filter:async(scope:any)=>{assert.deepEqual(scope,{student_id:QA_STUDENT,lesson_id:QA_LESSON});return row;},
      create:async(data:any)=>{const record={id:'progress',...data}; row.push(record);return record;},
      update:async(id:string,data:any)=>{assert.equal(id,'progress');return Object.assign(row[0],data);},
    }
  };
  return {db,row,student,version};
}
Deno.test('grade source order, 10%, 0%, and valid shorter round',()=>{
  assert.equal(gradeRound(quiz,answers),10);
  assert.equal(gradeRound(quiz,answers.map(a=>({...a,option_index:0}))),0);
  assert.equal(gradeRound(quiz,answers.slice(0,5)),20);
});
Deno.test('reject duplicate, missing, invalid options',()=>{
  for(const round of [[...answers.slice(0,9),answers[0]],answers.slice(0,4),[{...answers[0],option_index:3},...answers.slice(1)]])
    assert.equal(gradeRound(quiz,round),null);
});
Deno.test('persist the derived score to signed owner, ignore claimed score and student, retry same row',async()=>{
  const {db,row}=fixture();
  assert.deepEqual(await persistKenaliSifarQA(db,QA_STUDENT,body),{score:10});
  assert.deepEqual(await persistKenaliSifarQA(db,QA_STUDENT,body),{score:10});
  assert.equal(row.length,1); assert.equal(row[0].score,10); assert.equal(row[0].student_id,QA_STUDENT);
  assert.deepEqual(await persistKenaliSifarQA(db,QA_STUDENT,{...body,answers:answers.map(a=>({...a,option_index:0}))}),{score:0});
  assert.equal(row.length,1);
});
Deno.test('never write for a different student, lesson, stale or draft version',async()=>{
  const {db,row,student,version}=fixture();
  assert.deepEqual(await persistKenaliSifarQA(db,'not-qa',body),{status:403});
  assert.deepEqual(await persistKenaliSifarQA(db,QA_STUDENT,{...body,lesson_id:'not-qa'}),{status:404});
  assert.deepEqual(await persistKenaliSifarQA(db,QA_STUDENT,{...body,lesson_version_id:'0'.repeat(24)}),{status:404});
  version.status='draft';
  assert.deepEqual(await persistKenaliSifarQA(db,QA_STUDENT,body),{status:404});
  student.app_role='parent';
  assert.deepEqual(await persistKenaliSifarQA(db,QA_STUDENT,body),{status:403});
  assert.equal(row.length,0);
});

Deno.test('legacy filter fallback writes only for the isolated fixture',async()=>{
  const {db,row}=fixture();
  db.LessonProgress.filter=async()=>{throw {status:400};};
  const fallback = Object.assign(db.LessonProgress,{
    list: async (sort: string, limit: number) => {
      assert.equal(sort,'-created_date'); assert.equal(limit,2); return row;
    }
  });
  assert.deepEqual(await persistKenaliSifarQA({...db,LessonProgress:fallback},QA_STUDENT,body),{score:10});
  assert.deepEqual(await persistKenaliSifarQA({...db,LessonProgress:fallback},QA_STUDENT,body),{score:10});
  assert.equal(row.length,1);
  row[0].student_id='different';
  await assert.rejects(()=>persistKenaliSifarQA({...db,LessonProgress:fallback},QA_STUDENT,body),/Unexpected progress rows/);
  assert.equal(row.length,1);
});
