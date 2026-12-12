import test from 'node:test';
import assert from 'node:assert/strict';
import {trailWindow} from '../src/lib/adventureTrailWindow.mjs';

const groups=[{min:1,max:5},{min:6,max:10},{min:11,max:14}];
const all=Array.from({length:14},(_,i)=>({stop:i+1,status:i===8?'in_progress':i===0?'completed':'not_started'}));
test('opens the group and page containing the mission the pupil was doing',()=>{
 const result=trailWindow(groups,all);
 assert.equal(result.active.min,6);
 assert.equal(result.recommended.stop,9);
 assert.deepEqual(result.cards.map(c=>c.stop),[9,10]);
});
test('each stop is accessible with at most three cards per page',()=>{
 const read=[];
 for(const g of groups){
  for(let page=0;page<=trailWindow(groups,all,{min:g.min,page:0}).last;page++){
   const x=trailWindow(groups,all,{min:g.min,page});
   assert.ok(x.cards.length<=3);
   read.push(...x.cards.map(v=>v.stop));
  }
 }
 assert.deepEqual(read,all.map(v=>v.stop));
});
test('keep published order even if input is reversed; unavailable stops are not linked',()=>{
 const x=trailWindow(groups,[...all].reverse().filter(s=>![2,3,4,5].includes(s.stop)),{min:1,page:1});
 assert.deepEqual(x.cards.map(v=>v.stop),[1]);
 assert.equal(x.page,0);
});
