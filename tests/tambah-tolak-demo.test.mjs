import assert from "node:assert/strict";
import test from "node:test";
import { ADD_SUB_CHAPTER } from "../src/data/kssr/tambahTolakTahun1.mjs";
import { buildAddSubDemo } from "../src/data/kssr/tambahTolakDemo.mjs";
import { ADD_SUB_STORIES } from "../src/data/kssr/tambahTolakCeritaTahun1.mjs";
const lesson=(id)=>ADD_SUB_CHAPTER.find(l=>l.id===id);
const demo=(id,k)=>buildAddSubDemo(lesson(id).worked[k].visual,id);
const totals=(frames)=>frames.map(s=>s.groups.map(g=>g.total));
test("all 12 lessons offer at least one guided, replayable operation and a distinct narrative",()=>{
  let n=0;
  assert.equal(Object.keys(ADD_SUB_STORIES).length,12);
  for(const t of ADD_SUB_CHAPTER){
    assert.ok(ADD_SUB_STORIES[t.id].opening.length>80,t.id);
    assert.notEqual(ADD_SUB_STORIES[t.id].opening,ADD_SUB_STORIES[t.id].closing);
    const plans=t.worked.map(w=>buildAddSubDemo(w.visual,t.id)).filter(Boolean);
    assert.ok(plans.length,t.id);
    n+=plans.length;
    plans.flat().forEach(f=>{
      assert.ok(f.lead.length>8);
      if(!f.groups)return;
      const tokens=f.groups.flatMap(g=>g.tokens);
      assert.equal(new Set(tokens.map(t=>t.id)).size,tokens.length);
      for(const g of f.groups){assert.equal(g.total,g.tokens.reduce((r,t)=>r+t.value,0));assert.ok(g.tokens.length<=15);}
    });
  }
  assert.equal(n,19);
});
test("joining and removal move stable objects without inventing quantities",()=>{
  assert.deepEqual(totals(demo("kenali-tambah",1)),[[3,2],[5,0],[5]]);
  assert.deepEqual(totals(demo("kenali-tolak",1)),[[7,0],[6,1],[5,2],[4,3]]);
  assert.equal(demo("kenali-tolak",3).at(-1).pairs,2);
});
test("regrouping preserves quantity and both operations end with mathematically correct boards",()=>{
  assert.deepEqual(totals(demo("tambah-lagi",1)),[[15,0],[5,10],[5,10]]);
  assert.deepEqual(totals(demo("tolak-lagi",1)),[[40,2],[30,10,2],[30,12]]);
  assert.deepEqual(totals(demo("tambah-mudah",2)),[[24,13],[20,10,7],[30,7],[30,7]]);
  assert.deepEqual(totals(demo("tolak-mudah",2)).at(-1),[20,3]);
  assert.deepEqual(totals(demo("tambah-lagi",2)).at(-1),[30,5]);
  assert.deepEqual(totals(demo("tolak-lagi",2)).at(-1),[30,5]);
});
test("number lines and repeated operations are not off by one",()=>{
  for(const [id,path] of [["tambah-cepat",[6,7,8,9,10]],["tolak-cepat",[13,12,11,10,9,8]],["selesaikan",[25,20,16]]]){
    const frames=demo(id,1);
    assert.deepEqual(frames.map(f=>f.path[f.at]),path);
  }
  assert.deepEqual(totals(demo("tambah-berulang",1)),[[0,6],[2,4],[4,2],[6,0]]);
  assert.deepEqual(totals(demo("tolak-berturut",1)),[[6,0,0,0],[4,2,0,0],[2,2,2,0],[0,2,2,2]]);
});
