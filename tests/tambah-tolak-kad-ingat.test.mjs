import test from "node:test";
import assert from "node:assert/strict";
import {ADD_SUB_CHAPTER} from "../src/data/kssr/tambahTolakTahun1.mjs";
import {ADD_SUB_MEMORY_CARDS} from "../src/data/kssr/tambahTolakKadIngat.mjs";

test("picture-aided recall covers all 12 units without a uniform card limit",()=>{
  assert.equal(Object.keys(ADD_SUB_MEMORY_CARDS).length,12);
  const lengths=[];
  for(const lesson of ADD_SUB_CHAPTER){
    const cards=ADD_SUB_MEMORY_CARDS[lesson.id];
    lengths.push(cards.length);
    assert.equal(new Set(cards.map(c=>c.id)).size,cards.length,lesson.id);
    for(const c of cards){
      assert.ok(c.cue&&c.front&&c.back&&c.visual?.kind,lesson.id+":"+c.id);
      assert.notEqual(c.front,c.back);
      const v=c.visual.values;
      if(c.visual.kind==="equation")assert.equal(v[1]==="+"?v[0]+v[2]:v[0]-v[2],v[3],c.id);
      if(c.visual.kind==="balance"||c.visual.kind==="balance-reverse")assert.equal(v[0]+v[1],v[2],c.id);
      if(c.visual.kind==="balance-pairs")assert.equal(v[0]+v[1],v[2]+v[3],c.id);
    }
  }
  assert.deepEqual([...new Set(lengths)].sort(),[4,5,6]);
  assert.equal(lengths.reduce((x,y)=>x+y,0),58);
});
test("equals card has a symbol-only front cue and illustrates equality on reveal",()=>{
  const c=ADD_SUB_MEMORY_CARDS["kenali-tambah"][1];
  assert.equal(c.cue,"＝");
  assert.deepEqual(c.visual.values,[2,3,5]);
  assert.equal(c.visual.icon,"🍓");
});
