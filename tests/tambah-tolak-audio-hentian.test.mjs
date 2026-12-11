import test from "node:test";
import assert from "node:assert/strict";
import {makeAddSubHentianScripts} from "../src/data/kssr/tambahTolakAudioHentian.mjs";
import {ADD_SUB_CHAPTER} from "../src/data/kssr/tambahTolakTahun1.mjs";
import {ADD_SUB_MEMORY_CARDS} from "../src/data/kssr/tambahTolakKadIngat.mjs";
import {readFileSync} from "node:fs";

test("Leda script coverage matches all note cards and 5+5 questions with separate feedback",()=>{
  const set=makeAddSubHentianScripts();
  let count=0;
  for(const [i,{id,slots}] of set.entries()){
    const lesson=ADD_SUB_CHAPTER[i], cards=ADD_SUB_MEMORY_CARDS[id];
    assert.equal(id,lesson.id);
    assert.equal(Object.values(slots).length,lesson.worked.length+cards.length*2+(1+5+5)*3);
    for(let n=1;n<=lesson.worked.length;n++)assert.ok(slots["teroka-"+n],id);
    for(let n=1;n<=cards.length;n++)assert.ok(slots["ingat-"+n]&&slots["ingat-"+n+"-jawapan"],id);
    for(const key of ["cuba",...Array.from({length:5},(_,j)=>"teras-"+(j+1)),...Array.from({length:5},(_,j)=>"bonus-"+(j+1))]){
      assert.match(slots[key],/Pilihan jawapan\./);
      assert.match(slots[key+"-petunjuk"],/^Cuba lagi\./);
      assert.match(slots[key+"-jawapan"],/^Betul\./);
      assert.doesNotMatch(slots[key],/Cuba lagi\.|Betul\./);
    }
    for(const script of Object.values(slots))assert.doesNotMatch(script,/\d|DSKP|Penjajaran|Bukan syarat tamat/);
    count+=Object.keys(slots).length;
  }
  assert.equal(count,549);
});
test("Leda fills the active stage and feedback is never selected before a response",()=>{
  const source=readFileSync(new URL("../src/pages/AdminAddSubPreview.jsx",import.meta.url),"utf8");
  assert.match(source,/feedbackClip=answer\?noteLedaClip\(topicId,narrationSlot\+\(done\?"-jawapan":"-petunjuk"\)\):null/);
  assert.match(source,/auto=\{autoLeda&&readyForStory\}/);
  assert.match(source,/narrationSlot="cuba" autoLeda=\{autoLeda\}/);
  assert.match(source,/narrationSlot=\{activeQuestionSlot\}/);
});

test("all prerecorded note clips match the exact script revision and the CDN",async()=>{
  const {noteLedaClip}=await import("../src/data/kssr/tambahTolakLedaHentianAssets.mjs");
  const unique=new Set();
  for(const {id,slots} of makeAddSubHentianScripts()){
    for(const [slot,script] of Object.entries(slots)){
      const clip=noteLedaClip(id,slot);
      assert.equal(clip?.script,script,id+":"+slot);
      assert.match(clip.url,/^https:\/\/media\.base44\.com\/files\/public\/6a3f271e41dc4ee0d0d5abdf\//u);
      unique.add(clip.url);
    }
  }
  assert.equal(unique.size,455);
  assert.equal(noteLedaClip("kenali-tambah","tiada"),null);
});
