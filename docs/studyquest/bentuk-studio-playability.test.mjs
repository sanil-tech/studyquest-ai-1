import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bentukTaskReducer as reduce,emptyBentukTask as initial,isCreativeBentuk} from '../../src/data/kssr/bentukTask.mjs';
import {buildStudioDraftSpec} from '../../src/data/kssr/draftStudioAdapter.mjs';
const json=path=>JSON.parse(readFileSync(new URL('../../src/data/'+path,import.meta.url)));
const content=json('kssr/draf-studio-bab7.json');
const media=json('kssr/draf-visual-bab7.json');
const taxonomy=json('officialCurriculumTaxonomy.json').find(x=>x.level==="Tahun 1"&&x.subject==="Matematik").domains.flatMap(x=>x.topics).find(x=>x.topic_name==="Bentuk");
const pick=(t,s,value)=>reduce(t,s,{type:'pick',value});
test("semua 9 draf mematuhi SP taksonomi, ada lapan blok mengikut shell & sedia untuk pratonton sahaja",()=>{
 assert.equal(content.length,9);
 for(const [i,l] of content.entries()){
  assert.equal(l.title,taxonomy.subtopics[i].name);
  assert.deepEqual(l.sp,[taxonomy.subtopics[i].standard_learning[0].sp_code]);
  const d={...l,...Object.fromEntries(['teroka','cuba','core','bonus'].map(k=>[k,l[k].map((x,i)=>({...x,visual:media[l.id][k][i]}))]))};
  const spec=buildStudioDraftSpec(d,{topicNumber:7,topic:'Bentuk',skTitle:'Bentuk 2D dan 3D',diagrams:'bentuk-v1'});
  assert.equal(spec.story.sukuJourney.releaseReady,false);
  assert.equal(Object.keys(spec.story.sukuJourney.clips).length,0);
  assert.equal(spec.questions.length,10);
  assert.equal(spec.story.sukuJourney.practice.length,4);
 }
});
for(const l of content) for(const [i,t] of l.cuba.entries()) test(l.title+' · Cuba '+(i+1),()=>{
 let s=initial();
 if(isCreativeBentuk(t)){
  assert.equal(reduce(t,s,{type:'finish'}).done,false);
  for(let j=0;j<t.completion.minPlaced;j++){
   s=pick(t,s,t.items[j]);s=reduce(t,s,{type:'place',value:j});
  }
  s=reduce(t,s,{type:'finish'});assert.equal(s.done,true);return;
 }
 if(t.mode==='accepted-pairs'){
  for(const [a,b] of t.completion.acceptedPairs){
   assert.ok(pick(t,pick(t,initial(),a),b).done);
   assert.ok(pick(t,pick(t,initial(),b),a).done);
  }
  assert.ok(pick(t,pick(t,initial(),t.items[0]),t.items[1]).wrong);return;
 }
 const order=t.tapOrder;
 const expected=t.tapMode==='unordered'?[...order].reverse():t.tapMode==='first-then-unordered'?[order[0],...order.slice(1).reverse()]:order;
 const wrong=t.items.find(x=>!expected.includes(x));
 if(wrong)assert.equal(pick(t,s,wrong).wrong,true);
 for(const e of expected)s=pick(t,s,e);
 assert.equal(s.done,true);
});
