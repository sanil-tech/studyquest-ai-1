import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {matchNumberChoice,numberSpokenChoice} from '../src/lib/bab1SpokenChoices.mjs';
const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url)));
const map=read('../src/data/kssr/bab1ChoiceCues.json');
const plan=read('../docs/studyquest/audio/bab1-choice-plan.json');
for(const [mission,rows] of Object.entries(map))test(mission+' only cues the exact voices and ordered choice buttons',()=>{
 for(const [slot,row] of Object.entries(rows)){
  const orig=plan.find(q=>q.m===mission&&q.k===slot);
  assert.ok(orig);assert.equal(row.version,orig.version);
  assert.equal(row.baseUrl,orig.sourceUrl);assert.equal(row.stem,orig.stem);
  assert.deepEqual(row.choices,orig.choices);
  assert.equal(row.replacement,mission==='round'&&slot==='cuba');
  assert.equal(row.url===row.baseUrl,!row.replacement);
  assert.ok(/^[\da-f]{64}$/.test(row.sha));
  assert.equal(matchNumberChoice(map,mission,slot,row.baseUrl,row.stem,row.choices),row);
  assert.equal(matchNumberChoice(map,mission,slot,row.baseUrl,row.stem,[...row.choices].reverse()),null);
  assert.equal(matchNumberChoice(map,mission,slot,row.baseUrl,row.stem+'!',row.choices),null);
  assert.equal(matchNumberChoice(map,mission,slot,null,row.stem,row.choices),null);
  assert.equal(row.times.length,row.choices.length);
  row.times.forEach(([start,end],i)=>{
   assert.ok(start>0&&end>start&&end<=row.duration);
   if(i)assert.ok(row.times[i-1][1]<start);
   const clock={status:'playing',time:(start+end)/2,duration:row.duration};
   assert.equal(numberSpokenChoice(row,clock),i);
   assert.equal(numberSpokenChoice(row,{...clock,status:'paused'}),-1);
   assert.equal(numberSpokenChoice(row,{...clock,duration:row.duration+.5}),-1);
  });
 }
});
test('113 applicable groups and no audio reads the options of the seven listening checks',()=>{
 assert.equal(Object.values(map).flatMap(Object.keys).length,113);
 const excluded=plan.filter(q=>q.excluded);
 assert.equal(excluded.length,7);
 for(const q of excluded)assert.equal(map[q.m][q.k],undefined);
 assert.equal(map.write,undefined);
 assert.equal(map.writeTwenty,undefined);
});
