import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
registerHooks({load(url,ctx,next){ if(url.endsWith('/src/api/base44Client.js')) return {format:'module',source:'export const base44 = {}; export default base44;',shortCircuit:true}; return next(url,ctx); },resolve(specifier,context,next){
 if(specifier.startsWith('@/')) return next(new URL('../src/'+specifier.slice(2)+(specifier.endsWith('.js')?'':'.js'), import.meta.url).href,context);
 return next(specifier,context);
}});
const {buildLessonShell}=await import('../src/services/lessonShellBuilder.js');
import {fillKenaliWangPilot, wangQuestions, checkWangQuestions, isKenaliWang, WANG_VOICE} from '../src/services/studyQuestKenaliWangPilot.mjs';
const metadata={subject:'Matematik',grade:'Tahun 1',topic:'Wang',subtopic:'Kenali Wang',sk_code:'4.1',sp_code:'4.1.1'};
const draft=(raw)=>fillKenaliWangPilot(buildLessonShell(metadata),raw);
test('Hanya Kenali Wang Tahun 1 / SP 4.1.1 menerima draf percubaan',()=>{
  assert.ok(isKenaliWang(metadata));
  assert.ok(!isKenaliWang({...metadata,sp_code:'4.1.2'}));
  assert.ok(!isKenaliWang({...metadata,subtopic:'Nilai Wang'}));
});
test('Draf sebenar menggunakan lapan blok Studio',()=>{
  const lesson=draft();
  assert.deepEqual(lesson.blocks.map(b=>b.block_type),['STORY_HOOK','LEARNING_OBJECTIVE','CONCEPT_CPA',
    'WORKED_EXAMPLE','INTERACTIVE_PRACTICE','KNOWLEDGE_CHECK','KEY_TAKEAWAY','MISSION_COMPLETE']);
  assert.ok(lesson.blocks.every(b=>b.status==='filled'));
  assert.deepEqual(lesson.blocks[2].content.concrete.visual.items,['5sen','10sen','20sen','50sen']);
  assert.deepEqual(lesson.blocks[2].content.pictorial.visual.items,['RM1','RM5','RM10']);
  assert.equal(lesson.blocks[6].content.flashcards.length,7);
});
test('Lima utama dan lima bonus, setiap jawapan sepadan sendiri dengan rajah',()=>{
  const q=wangQuestions();
  const readings={'5sen':'lima sen','10sen':'sepuluh sen','20sen':'dua puluh sen','50sen':'lima puluh sen',RM1:'satu ringgit',RM5:'lima ringgit',RM10:'sepuluh ringgit'};
  assert.deepEqual(q.map(x=>x.round),[...Array(5).fill('core'),...Array(5).fill('bonus')]);
  for (const [i,x] of q.entries()) {
    const [code]=x.visual.items;
    const correct=i<7?readings[code]:(code.startsWith('RM')?'Wang kertas':'Duit syiling');
    assert.equal(x.options[x.correct_index],correct);
    assert.equal(x.visual.caption,'');
    assert.equal(new Set(x.options).size,x.options.length);
  }
  assert.equal(new Set(q.map(x=>x.visual.items[0])).size,7);
  assert.ok(checkWangQuestions(q));
});
test('Gagal jika kunci jawapan, rajah, kapsyen, penerangan atau pembahagian soalan berubah',()=>{
  for(const change of [
    q=>{q[0].correct_index='0';}, q=>{q[0].visual.items=['RM1'];}, q=>{q[0].visual.caption='Lima sen';},
    q=>{q[0].explanation='Satu ringgit';}, q=>{q[0].round='bonus';}, q=>{q.pop();},
  ]) {const q=wangQuestions();change(q);assert.equal(checkWangQuestions(q),false);}
});
test('Variasi AI tidak boleh menggantikan fakta atau kunci jawapan',()=>{
  const lesson=draft({story_hook:{story_text:'Aina singgah di kedai buku sekolah. Suku mengajak kita mengecam wang.'},
    quiz:{questions:[{correct_index:80}]}, concept_cpa:{concrete:{explanation:'RM99'}}});
  assert.ok(lesson.studio_pilot.aiStoryAccepted);
  assert.ok(checkWangQuestions(lesson.blocks[5].content.questions));
  assert.doesNotMatch(JSON.stringify(lesson.blocks[2]), /RM99/);
  assert.equal(draft({story_hook:{story_text:'Aina membeli buku RM20 di kedai buku.'}}).studio_pilot.aiStoryAccepted,false);
});
test('Draf diserialkan, dengan pilihan Leda tetap dan kandungan kekal selepas buka',()=>{
  const reopened=JSON.parse(JSON.stringify(draft()));
  assert.deepEqual(reopened.studio_pilot.voice,WANG_VOICE);
  assert.equal(reopened.studio_pilot.voice.status,'not_generated');
  assert.ok(checkWangQuestions(reopened.blocks[5].content.questions));
  assert.ok(!reopened.blocks[0].content.tts_script.includes('{student_name}'));
});
