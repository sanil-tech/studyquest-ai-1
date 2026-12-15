import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { buildStudioDraftSpec } from '../src/data/kssr/draftStudioAdapter.mjs';
import { validateStoryDiagramPreflight, decideStoryDiagramReview } from '../src/lib/storyDiagramPreflight.mjs';
import { bodyUnitArt } from '../src/components/lesson/sukatanBodyArt.mjs';
import { independentMeasureMove } from '../src/lib/sukatanIndependentMeasure.mjs';
const all=JSON.parse(readFileSync(new URL('../src/data/kssr/draf-studio-bab6.json',import.meta.url)));
const lesson=all.find(d=>d.id==='ukur-panjang');
const clips=JSON.parse(readFileSync(new URL("../src/data/kssr/sukatanLedaClips.json",import.meta.url)))["ukur-panjang"];
const evidence=JSON.parse(readFileSync(new URL("../docs/studyquest/evidence/ukur-panjang-audio-regression-2026-12-15.json",import.meta.url)));
const specFor = clips=>buildStudioDraftSpec(lesson,{topicNumber:6,topic:"Panjang, Jisim dan Isi Padu Cecair",skTitle:"Unit Bukan Piawai",diagrams:"sukatan-v1",clips});
const spec=specFor(clips), media=spec.story.sukuJourney;
const sha=text=>createHash("sha256").update(text).digest("hex");
function exactClip(slot,text){
 const active=clips[slot], audited=evidence.slots[slot];
 assert.equal(active.text,text,slot);
 assert.equal(media.scripts[slot],text,slot);
 assert.equal(media.clips[slot],active.url,slot);
 assert.equal(audited.url,active.url,slot);
 assert.equal(audited.scriptSha256,sha(text),slot);
 assert.match(audited.clipSha256,/^[a-f0-9]{64}$/,slot);
 assert.equal(audited.pcm,"PCM16 mono 24000 Hz",slot);
 assert.ok(audited.duration>0&&audited.bytes>44,slot);
 assert.equal(audited.model,active.model,slot);
 assert.equal(audited.voice,active.voice,slot);
}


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
 assert.match(ui,/pictureReveal=media.kind==="ukur-panjang"&&Boolean\(flash.visual\)/);
 assert.match(ui,/aria-label=\{revealed\?"Sembunyikan jawapan":"Sentuh gambar untuk semak"\}/);
 assert.match(ui,/aria-expanded=\{revealed\}/);
 assert.match(ui,/onClick=\{\(\)=>reveal\(value=>!value\)\}/);
 assert.equal(lesson.ingat.length,4);
 for(const [i,c] of lesson.ingat.entries()){
  assert.ok(c.visual);
  exactClip("ingat-"+i+"-teka",c.front+" Sentuh gambar untuk semak.");
 }
 assert.equal(evidence.memorySlots.length,4);
 assert.equal(evidence.retiredCorrectionSlots.length,9);
 for(const slot of evidence.retiredCorrectionSlots){
  exactClip(slot,clips[slot].text);
  assert.equal(evidence.slots[slot].differentFromArchivedCorrection,true);
  assert.equal(evidence.slots[slot].pronunciationInputStatus,"not-recorded");
  assert.equal(evidence.slots[slot].listeningStatus,"not-reviewed");
 }
 assert.equal(evidence.voiceApproval,false);
});

test("Misi Berjaya menjawab mengapa jalur biru dipilih, using the same units as Teroka",()=>{
 const proof=lesson.teroka[1].visual;
 assert.equal(proof.unit,"klip");
 assert.deepEqual(Object.fromEntries(proof.rows.map(r=>[r.label,r.amount])),{"Jalur kuning":4,"Jalur biru":5});
 assert.match(lesson.closing.text,/Jalur biru panjangnya lima klip\. Jalur kuning empat klip\. Semua klip sama saiz\. Jadi jalur biru lebih panjang\./);
 assert.match(lesson.closing.text,/Kita pilih jalur biru untuk jambatan/);
 exactClip("closing",lesson.closing.text);
 assert.ok(evidence.retiredCorrectionSlots.includes("closing"));
 const stale=specFor({...clips,closing:{...clips.closing,text:"Jalur biru panjangnya empat klip."}});
 assert.equal(stale.story.sukuJourney.clips.closing,undefined);
 const check=validateStoryDiagramPreflight(media,spec.questions);
 assert.equal(check.authoring,true,JSON.stringify(check.errors));
 assert.ok(check.audioPending.some(a=>a.slot==="closing"&&a.reason==="Hash fail belum disahkan"));
 assert.equal(decideStoryDiagramReview({...check,audioPending:[],audioVoiceReview:"not_verified"},{scope:"full"}).canReview,false);
});
