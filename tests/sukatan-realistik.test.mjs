import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bodyUnitArt } from '../src/components/lesson/sukatanBodyArt.mjs';
import { independentMeasureMove } from '../src/lib/sukatanIndependentMeasure.mjs';
const all=JSON.parse(readFileSync(new URL('../src/data/kssr/draf-studio-bab6.json',import.meta.url)));
const lesson=all.find(d=>d.id==='ukur-panjang');

test("three realistic examples preserve the ends of both points on each crop",()=>{
 assert.deepEqual(Object.keys(bodyUnitArt),['jengkal','langkah','depa']);
 for(const [unit,{frame,source,points,span}] of Object.entries(bodyUnitArt)){
  const [x,y,w,h]=frame;
  assert.ok(x>=0&&y>=0&&x+w<=source[0]&&y+h<=source[1]);
  for(const [px,py] of [...points,...span])assert.ok(px>=x+15&&py>=y+15&&px<=x+w-15&&py<=y+h-15,unit);
 }
 assert.equal(bodyUnitArt.depa.points[0][1],bodyUnitArt.depa.points[1][1]);
});

test("separate desk-length examples use smaller hands more often without changing the measured length",()=>{
 const v=lesson.teroka.at(-1).visual;
 assert.equal(v.rows.length,2);
 assert.deepEqual(v.rows.map(x=>x.amount*x.unitSize),[v.total,v.total]);
 assert.ok(v.rows[0].unitSize<v.rows[1].unitSize&&v.rows[0].amount>v.rows[1].amount);
});

test("independent practice requires 4 and 6 manual placements before accepting full",()=>{
 const task=lesson.cuba[1];
 assert.equal(task.interaction,'measure-build-compare');
 for(const [i,row] of task.visual.rows.entries()){
  assert.equal(task.steps[i].target,'Sudah penuh');
  let count=0;
  for(let j=0;j<row.amount;j++){
   assert.deepEqual(independentMeasureMove(count,row.amount,'Sudah penuh'),{result:'retry',next:count});
   const m=independentMeasureMove(count,row.amount,'Tambah satu klip');
   assert.equal(m.result,'place'); assert.equal(m.next,count+1);
   count=m.next;
  }
  assert.deepEqual(independentMeasureMove(count,row.amount,'Tambah satu klip'),{result:'retry',next:count});
  assert.deepEqual(independentMeasureMove(count,row.amount,'Sudah penuh'),{result:'finish',next:count});
 }
 assert.equal(task.steps[2].target,'Jalur hijau');
});

test("all four memory diagrams in Ukur Panjang are tappable and the audio instructs pupils to touch the picture",()=>{
 const ui=readFileSync(new URL("../src/components/lesson/StudioDraftJourney.jsx",import.meta.url),"utf8");
 const clips=JSON.parse(readFileSync(new URL("../src/data/kssr/sukatanLedaClips.json",import.meta.url)))["ukur-panjang"];
 assert.match(ui,/pictureReveal=media.kind==="ukur-panjang"&&Boolean\(flash.visual\)/);
 assert.match(ui,/aria-label=\{revealed\?"Sembunyikan jawapan":"Sentuh gambar untuk semak"\}/);
 assert.match(ui,/aria-expanded=\{revealed\}/);
 assert.match(ui,/onClick=\{\(\)=>reveal\(value=>!value\)\}/);
 assert.equal(lesson.ingat.length,4);
 for(const [i,c] of lesson.ingat.entries()){
  assert.ok(c.visual);
  assert.equal(clips["ingat-"+i+"-teka"].text,c.front+" Sentuh gambar untuk semak.");
 }
 assert.equal(Object.values(clips).filter(a=>a.pronunciation_input?.includes("i-ma")).length,9);
});

test("Misi Berjaya menjawab mengapa jalur biru dipilih, using the same units as Teroka",()=>{
 const proof=lesson.teroka[1].visual;
 assert.equal(proof.unit,"klip");
 assert.deepEqual(Object.fromEntries(proof.rows.map(r=>[r.label,r.amount])),{"Jalur kuning":4,"Jalur biru":5});
 assert.match(lesson.closing.text,/Jalur biru panjangnya lima klip\. Jalur kuning empat klip\. Semua klip sama saiz\. Jadi jalur biru lebih panjang\./);
 assert.match(lesson.closing.text,/Kita pilih jalur biru untuk jambatan/);
 const clips=JSON.parse(readFileSync(new URL("../src/data/kssr/sukatanLedaClips.json",import.meta.url)))["ukur-panjang"];
 assert.equal(clips.closing.text,lesson.closing.text);
 assert.match(clips.closing.pronunciation_input,/li-ma/);
});
