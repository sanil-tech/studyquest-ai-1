import test from 'node:test';
import assert from 'node:assert/strict';
import { openedStudentSubject, studentSubjectCatalog } from './studentSubjectCatalog.mjs';
const subjects=['Bahasa Melayu','Geografi','Sejarah','Sains','Bahasa Inggeris','Matematik'].map((name,id)=>({name,id:String(id)}));
const topics=[{id:'number',subject_id:'5',form_level:'Tahun 1'}];
const lessons=[{topic_id:'number',content_status:'published',published_version_id:'version'}];
const catalog=(level, overrides={})=>studentSubjectCatalog({subjects,level,topics,lessons,...overrides});
test('Tahun 1 shows only suitable subjects with ready mathematics first',()=>{
 const cards=catalog('Tahun 1');
 assert.deepEqual(cards.map(x=>x.key),['math','bm','english','science']);
 assert.deepEqual(cards.filter(x=>x.ready).map(x=>x.key),['math']);
 assert.equal(openedStudentSubject(cards,'5')?.key,'math');
 for(const target of ['2','3','geography','science','matematik tambahan']) assert.equal(openedStudentSubject(cards,target),null);
});
test('separates later primary, lower secondary and upper-secondary electives',()=>{
 assert.equal(catalog('Darjah 4').some(x=>x.key==='history'),true);
 assert.equal(catalog('Form 1').some(x=>x.key==='geography'),true);
 assert.equal(catalog('Tingkatan 5').some(x=>x.key==='geography'),false);
 assert.equal(catalog('Tingkatan 1').some(x=>x.ready),false);
 assert.deepEqual(catalog(''),[]);
});
test('requires exact active grade, published mathematics and valid explicit level',()=>{
 assert.equal(catalog('Tahun 1',{lessons:[{...lessons[0],content_status:'draft'}]}).some(x=>x.ready),false);
 assert.equal(catalog('Tahun 1',{topics:[{...topics[0],form_level:'All Levels'}]}).some(x=>x.ready),false);
 assert.equal(catalog('Tahun 1',{subjects:[{...subjects[5],level_id:'form1'}],levels:[{id:'form1',name:'Form 1'}]}).length,0);
 assert.equal(catalog('Tahun 1',{subjects:[{...subjects[5],is_active:false}]}).length,0);
});
