import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {buildBentukStudioSpec,bentukSpeech,bentukTaskAudioState,exactBentukDraftClips} from "../../src/data/kssr/bentukStudioSpec.mjs";
import {bentukTaskReducer,emptyBentukTask,isCreativeBentuk} from "../../src/data/kssr/bentukTask.mjs";
import {spokenChoicePlan,spokenChoiceState} from "../../src/lib/spokenChoicePlan.mjs";
const json=name=>JSON.parse(readFileSync(new URL("../../src/data/kssr/"+name,import.meta.url)));
const missions=json("draf-studio-bab7.json"), visual=json("draf-visual-bab7.json");
const fixtureUrl="https://assets.example.org/author-only-fixture.wav";
const act=(t,s,type,value)=>bentukTaskReducer(t,s,{type,value});
test("narasi kuantiti, nombor ordinal dan 2D/3D dalam Bahasa Melayu",()=>{
 assert.equal(bentukSpeech("Dalam 3D, pilih bentuk ke-8 daripada 12. Dalam 2D, pilih 2."),"Dalam tiga dimensi, pilih bentuk kelapan daripada dua belas. Dalam dua dimensi, pilih dua.");
 assert.equal(bentukSpeech("Ada 0 bucu dan 1 sisi."),"Ada sifar bucu dan satu sisi.");
});
test("pemetaan klip gagal selamat apabila teks lama, slot asing atau URL tidak sah",()=>{
 const scripts={a:"Teks A",b:"Teks B",c:"Teks C"};
 const records={a:{text:"Teks A",url:fixtureUrl},b:{text:"Teks lama",url:fixtureUrl},c:{text:"Teks C",url:"http://invalid.test/audio.wav"},d:{text:"D",url:fixtureUrl}};
 assert.deepEqual(exactBentukDraftClips(scripts,records),{a:fixtureUrl});
});
for(const m of missions) test(m.title+": semua slot audio bersambung dengan interaksi dan kekal draf",()=>{
 const opts=visual[m.id], j=buildBentukStudioSpec(m,opts).story.sukuJourney;
 assert.equal(j.releaseReady,false);
 assert.deepEqual(j.clips,{});
 const records=Object.fromEntries(Object.entries(j.scripts).map(([slot,text])=>[slot,{text,url:fixtureUrl}]));
 const fixture=buildBentukStudioSpec(m,opts,records).story.sukuJourney;
 assert.equal(fixture.releaseReady,false);
 assert.equal(Object.keys(fixture.clips).length,Object.keys(j.scripts).length);
 function check(t,s,key){
  const {stem,optionsPrefix}=bentukTaskAudioState(t,s,key);
  assert.ok(fixture.clips[stem],stem);
  if(optionsPrefix){
   const narration=spokenChoicePlan(fixture.clips,optionsPrefix,t.items,stem);
   assert.deepEqual(narration.map(step=>step.option),[null,...t.items.map((_,i)=>i)]);
  }
 }
 for(const [i,t] of j.practice.entries()){
  let s=emptyBentukTask(),key="cuba-"+i;
  check(t,s,key);check(t,{...s,wrong:true},key);
  if(isCreativeBentuk(t)){
   for(let n=0;n<t.completion.minPlaced;n++){
    s=act(t,s,"pick",t.items[n]);check(t,s,key);s=act(t,s,"place",n);check(t,s,key);
   }
   s=act(t,s,"finish");
  }else{
   const order=t.mode==="accepted-pairs"?t.completion.acceptedPairs[0]:t.tapOrder;
   for(const o of order){s=act(t,s,"pick",o);check(t,s,key);}
  }
  assert.equal(s.done,true);
  check(t,s,key);
 }
 for(let i=0;i<10;i++){
  const base="soalan-"+i;
  const plan=spokenChoicePlan(fixture.clips,base,[...m.core,...m.bonus][i].choices);
  assert.ok(plan);
  assert.equal(plan[0].option,null);
  assert.ok(fixture.clips[base+"-cuba"]&&fixture.clips[base+"-betul"]);
 }
 assert.ok(j.scripts.opening&&j.scripts.closing&&j.scripts["bonus-intro"]&&j.scripts["bonus-done"]);
 assert.ok(!Object.values(j.scripts).some(s=>/[0-9]|https?:|@/.test(s)));
});
test("sorotan ikut indeks ketika mula dan tamat, bukan pilihan betul",()=>{
 const a={step:0,status:"playing"};
 const b=spokenChoiceState(a,{step:0,status:"ended"},4);
 assert.deepEqual(b,{step:1,status:"loading"});
 assert.deepEqual(spokenChoiceState(b,{step:0,status:"playing"},4),b);
 const c=spokenChoiceState(b,{step:1,status:"playing"},4);
 assert.deepEqual(c,{step:1,status:"playing"});
});

test("slot narasi yang diperbetul tidak boleh memainkan teks sebelum semakan",()=>{
 const records=json("bentukLedaClips.json"), takes=json("bentukGroupedTakes.json");
 const changed={
  "ciri-bentuk-3d":{closing:"Adam menunjukkan permukaan rata dan bucu pada kubus."},
  "pola-bentuk-3d":{opening:"Adam menyusun blok di tepi laluan.",closing:"Adam menjemput Suku berjalan menuju pondok."},
  "bina-bentuk-3d":{opening:"Di atas meja ada blok untuk badan, bumbung dan tiang.","teroka-1":"Sentuh blok, kemudian sentuh tempatnya."},
  "corak-bentuk-2d":{closing:"Aina dan Adam menggantung corak mereka di sebelah poster contoh."},
 };
 for (const [id,slots] of Object.entries(changed)){
  const mission=missions.find(m=>m.id===id), originals=records[id]??{};
  const current=buildBentukStudioSpec(mission,visual[id],originals,takes[id]).story.sukuJourney;
  const stale=Object.fromEntries(Object.entries(slots).map(([k,text])=>[k,{text,url:fixtureUrl}]));
  const guarded=buildBentukStudioSpec(mission,visual[id],{...originals,...stale},takes[id]).story.sukuJourney;
  for(const k of Object.keys(slots)){
   if(current.clips[k])assert.equal(originals[k].text,current.scripts[k]);
   assert.equal(guarded.clips[k],undefined,k);
   assert.ok(!Object.keys(guarded.groupedTakes).some(p=>k===p||k===p+"-stem"||k.startsWith(p+"-pilihan-")),k);
  }
 }
});
