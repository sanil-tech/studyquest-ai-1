import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildBentukStudioSpec,bentukTaskAudioState} from '../../src/data/kssr/bentukStudioSpec.mjs';
import {dataTakeFrame,dataTakeParts,validateDataTakes} from '../../src/lib/dataGroupedTake.mjs';
import {emptyBentukTask} from '../../src/data/kssr/bentukTask.mjs';
const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url)));
const drafts=read('../../src/data/kssr/draf-studio-bab7.json');
const visuals=read('../../src/data/kssr/draf-visual-bab7.json');
const clips=read('../../src/data/kssr/bentukLedaClips.json');
const grouped=read('../../src/data/kssr/bentukGroupedTakes.json');
const plan=read('./audio/bab7-group-plan.json');
for(const draft of drafts)test(draft.id+' keeps the actual quiz and practice order',()=>{
 const built=buildBentukStudioSpec(draft,visuals[draft.id],clips[draft.id],grouped[draft.id]);
 const j=built.story.sukuJourney;
 const rows=plan.filter(row=>row.id===draft.id);
 assert.equal(rows.filter(row=>row.key.startsWith('soalan-')).length,10);
 for(const {key,parts} of rows)assert.deepEqual(dataTakeParts(key,j.scripts),parts);
 for(const [key,t] of Object.entries(grouped[draft.id]??{})){
  assert.deepEqual(j.groupedTakes[key],t);
  assert.equal(validateDataTakes({[key]:{...t,parts:[...t.parts.slice(0,1),...t.parts.slice(1).reverse()]}},j.scripts)[key],undefined);
  assert.equal(dataTakeFrame(t,0).option,null);
  for(const [i,[,start,end]] of t.windows.entries()){
   assert.equal(dataTakeFrame(t,(start+end)/2).option,i);
   assert.equal(dataTakeFrame(t,(start+end)/2,[i]).option,null);
  }
 }
 for(const [i,task] of j.practice.entries()){
  const key='cuba-'+i;
  assert.equal(bentukTaskAudioState(task,emptyBentukTask(),key).optionsPrefix,key+'-0');
  assert.equal(bentukTaskAudioState(task,{...emptyBentukTask(),wrong:true},key).optionsPrefix,null);
  assert.equal(bentukTaskAudioState(task,{...emptyBentukTask(),done:true},key).optionsPrefix,null);
 }
});
test('there are 90 core/bonus groups and 67 guided practice groups',()=>{
 assert.equal(plan.length,157);
 assert.equal(new Set(plan.map(x=>x.id+':'+x.key)).size,157);
 assert.equal(plan.filter(row=>row.key.startsWith('soalan-')).length,90);
});
