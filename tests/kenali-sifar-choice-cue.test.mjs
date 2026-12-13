import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {matchZeroChoiceCue,zeroChoiceAt} from '../src/lib/kenaliSifarChoiceCue.mjs';
const ledger=JSON.parse(fs.readFileSync(new URL('../src/data/kssr/kenaliSifarChoiceCues.json',import.meta.url)));
test('keeps each of the 5+5 published master clips and matches exact stem and order',()=>{
 assert.equal(Object.keys(ledger).length,10);
 for(const [key,row] of Object.entries(ledger)){
  assert.equal(matchZeroChoiceCue(ledger,key,row.url,{prompt:row.stem,choices:row.choices}),row);
  assert.equal(matchZeroChoiceCue(ledger,key,row.url,{prompt:row.stem,choices:[...row.choices].reverse()}),null);
  assert.equal(matchZeroChoiceCue(ledger,key,row.url,{prompt:row.stem+'?',choices:row.choices}),null);
  assert.equal(matchZeroChoiceCue(ledger,key,row.url+'?x',{prompt:row.stem,choices:row.choices}),null);
  assert.equal(zeroChoiceAt(row,null),-1);
  assert.equal(zeroChoiceAt(row,{time:0,duration:row.duration}),-1);
  row.times.forEach(([a,b],i)=>{
   if(i)assert.ok(a>row.times[i-1][1]);
   assert.equal(zeroChoiceAt(row,{time:(a+b)/2,duration:row.duration}),i);
   assert.equal(zeroChoiceAt(row,{time:(a+b)/2,duration:row.duration+1}),-1);
  });
 }
});
