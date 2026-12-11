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
    const {opening,challenge}=ADD_SUB_STORIES[t.id];
    assert.ok(opening.trim()&&challenge.trim()&&(opening+" "+challenge).length>80,t.id);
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

test("pupils see the same ten pencils move into a bundle; 24 and 13 are not shown at once",async()=>{
  const {buildPencilPlaceIntro}=await import("../src/data/kssr/tambahTolakDemo.mjs");
  const frames=buildPencilPlaceIntro();
  assert.equal(frames[0].layout,"pencilSpread");
  assert.equal(frames[1].layout,"pencilGather");
  assert.deepEqual(frames[0].groups[0].tokens.map(t=>t.id),frames[1].groups[0].tokens.map(t=>t.id));
  assert.deepEqual(totals(frames),[[10],[10],[20],[20,4],[10,3]]);
  assert.equal(frames[3].eq,"20 + 4 = 24");
  assert.equal(frames[4].eq,"10 + 3 = 13");
});
test("each application check uses a new example; numeric Cuba can replay its own method",async()=>{
  const {buildPracticeDemo}=await import("../src/data/kssr/tambahTolakDemo.mjs");
  const {ADD_SUB_TRANSFER}=await import("../src/data/kssr/tambahTolakSemakTahun1.mjs");
  for(const l of ADD_SUB_CHAPTER){
    assert.equal(ADD_SUB_TRANSFER[l.id].length,2);
    if(l.id==="cerita-tambah-tolak")continue;
    const frames=buildPracticeDemo(l.practice,l.id);
    assert.ok(frames.length>=3,l.id);
    assert.equal(frames.at(-1).eq.split("=")[1].trim(),l.practice.answer,l.id);
  }
});

test("three strawberries and the two added keep visible grouping on the same plate",()=>{
  const frames=demo("kenali-tambah",1);
  for(const step of frames.slice(1)){
    const plate=step.groups[0];
    assert.equal(plate.total,5);
    assert.equal(plate.splitAfter,3);
    assert.deepEqual(plate.parts,[3,2]);
    assert.deepEqual(plate.tokens.map(t=>t.id),["a0","a1","a2","b0","b1"]);
  }
  assert.equal(frames.at(-1).eq,"3 + 2 = 5");
});

test("the named dishes are drawn while the number and movement of fruit stay exact",()=>{
  const berry=demo("kenali-tambah",1);
  assert.deepEqual(berry[0].groups.map(g=>[g.shape,g.total]),[["plate",3],["tray",2]]);
  assert.deepEqual(berry[1].groups.map(g=>[g.shape,g.total]),[["plate",5],["tray",0]]);
  assert.deepEqual(berry[2].groups.map(g=>[g.shape,g.total,g.splitAfter]),[["plate",5,3]]);
  const cakes=demo("tolak-berturut",1).at(-1);
  assert.deepEqual(cakes.groups.map(g=>[g.shape,g.total]),[["tray",0],["plate",2],["plate",2],["plate",2]]);
});

test("27 + 8 demonstrates 15 in Sa, then carries 1 above 2 while keeping 5 Sa",async()=>{
  const frames=demo("tambah-lagi",2);
  const columns=frames.map(f=>f.columnCarry);
  assert.deepEqual(columns.map(f=>f.phase),["start","ones","carry","total","total"]);
  assert.equal(columns[1].saTotal,15);
  assert.equal(columns[2].saDigit,5);
  assert.equal(columns[2].carry,1);
  assert.equal(columns[2].puluhA,2);
  assert.equal(columns[3].puluhTotal,3);
  assert.equal(frames.at(-1).eq,"27 + 8 = 35");
  const {buildPracticeDemo}=await import("../src/data/kssr/tambahTolakDemo.mjs");
  const practice=buildPracticeDemo(lesson("tambah-lagi").practice,"tambah-lagi");
  assert.equal(practice[1].columnCarry.saTotal,13);
  assert.equal(practice[2].columnCarry.saDigit,3);
  assert.equal(practice[3].columnCarry.puluhTotal,4);
});
