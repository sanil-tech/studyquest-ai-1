import test from "node:test";
import assert from "node:assert/strict";
import {READ_DEMOS,READ_CARDS,READ_TASKS,READ_QUESTIONS,READ_SCRIPTS,READ_CLIPS,SEBUT_WAKTU_DRAFT,reading,clockReadingAngles,readingDescription,writeTime,sayTime} from "../src/data/kssr/sebutTulisWaktuDraft.mjs";

test("Rujukan buku teks: tepat, setengah, suku, dan kedua-dua jarum bertindih",()=>{
 assert.deepEqual(READ_DEMOS.map(d=>[d.time.hour,d.time.minute]),[[2,0],[4,30],[10,15],[12,0]]);
 assert.deepEqual(clockReadingAngles(reading(4,30)),{short:135,long:180});
 assert.deepEqual(clockReadingAngles(reading(10,15)),{short:307.5,long:90});
 assert.deepEqual(clockReadingAngles(reading(12,0)),{short:0,long:0});
 assert.match(readingDescription(reading(12,30)),/12 dengan 1/);
 assert.equal(writeTime(reading(4,30)),"pukul 4 setengah");
 assert.equal(sayTime(reading(4,30)),"pukul empat setengah");
});
test("Arahan Suku menyebut tindakan sebelum menyorot jarum pendek",()=>{
 for(const d of READ_DEMOS){
  assert.deepEqual(d.beats.map(s=>s.target),["long","short",null]);
  assert.match(d.beats[0].copy,/tekan Lihat jarum pendek/i);
  assert.match(d.beats[1].copy,/tekan Sebut dan tulis/i);
  assert.equal(d.beats[2].written,writeTime(d.time));
 }
});
test("Latihan set jam dan lengkapkan tulisan, empat kad, lima teras dan lima bonus tanpa klip palsu",()=>{
 assert.deepEqual(READ_TASKS.map(t=>t.mode),["set","write","write","set"]);
 assert.equal(READ_CARDS.length,4);
 assert.equal(SEBUT_WAKTU_DRAFT.spCode,"5.2.3");
 assert.equal(READ_QUESTIONS.filter(q=>q.round==="core").length,5);
 assert.equal(READ_QUESTIONS.filter(q=>q.round==="practice").length,5);
 for(const [i,q] of READ_QUESTIONS.entries()){
  const time=q.clock_view.reading;
  assert.ok([writeTime(time),sayTime(time)].includes(q.options[q.correct_index]));
  for(let j=0;j<q.options.length;j++)assert.ok(READ_SCRIPTS["soalan-"+i+"-pilihan-"+j]);
 }
 assert.equal(Object.keys(READ_CLIPS).length,0);
});
