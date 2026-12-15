import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import {buildStudioDraftSpec, getDraftMissionExact, isStudioDraftJourney, standaloneDigitsToMalay} from "../src/data/kssr/draftStudioAdapter.mjs";
const path=new URL("../src/data/kssr/draf-studio-bab6.json",import.meta.url);
const drafts=JSON.parse(fs.readFileSync(path,"utf8"));
const t={topicNumber:6,topic:"Panjang, Jisim dan Isi Padu Cecair",skTitle:"Unit Bukan Piawai",diagrams:"sukatan-v1"};
const config=drafts.map(d=>buildStudioDraftSpec(d,t));
const pseudo=config.map(d=>({meta:{topic:d.topic,subtopic:d.subtopic},blocks:[{block_type:"STORY_HOOK",content:{suku_journey:d.story.sukuJourney}}]}));
const validModes=new Set(["align","height","distance","units","body","body-compare","choices","two-pans","lift","record","pan-choices","equipment","different-units","levels","different-shapes","pour","match","compare-difference","add"]);
for(const [i,d] of drafts.entries()){
 test(d.title+" · empat Teroka dan Ingat, pilihan tunggal, 5+5 dan draf dikunci",()=>{
  const c=config[i],j=c.story.sukuJourney;
  assert.equal(d.teroka.length,4);
  assert.equal(d.ingat.length,4);
  assert.ok(d.ingat.every(c=>validModes.has(c.visual?.mode)));
  assert.ok(d.teroka.every(c=>validModes.has(c.visual?.mode)));
  assert.equal(j.releaseReady,false);
  assert.equal(Object.keys(j.clips).length,0);
  assert.equal(c.questions.filter(x=>x.round==="core").length,5);
  assert.equal(c.questions.filter(x=>x.round==="practice").length,5);
  assert.match(j.scripts.opening,/^Hai, apa khabar/);
  if(d.id==="kenali-panjang"){
   assert.match(j.scripts.closing,/reben biru muat.*hujung kiri kedua-dua reben.*lebih jauh.*reben biru lebih panjang/i);
  }else if(d.id==="kenali-jisim"){
   assert.match(j.scripts.closing,/mangga ke dalam bakul.*piring betik turun.*piring mangga naik.*mangga lebih ringan/i);
  }else{
   assert.match(j.scripts.closing,/Syabas!.+Terima kasih/);
  }
  assert.equal(j.closing.action,"Kembali ke Peta");
  assert.equal(j.opening.artPrompt,j.closing.artPrompt);
  assert.equal(j.scripts.opening.includes("{{"),false);
  for(const [k,x] of [...d.core,...d.bonus].entries()){
   const q=c.questions[k];
   assert.equal(new Set(x.choices).size,x.choices.length);
   assert.equal(q.options[q.correct_index],x.answer);
   assert.ok(validModes.has(q.visual.mode),q.stem);
   for(const [k2,o] of q.options.entries())assert.equal(j.scripts["soalan-"+k+"-pilihan-"+k2],standaloneDigitsToMalay(o+"."));
   assert.ok(q.retry&&q.explanation);
  }
  for(const [k,task] of d.cuba.entries()){
   assert.equal(task.steps.at(-1).target,task.answer);
   assert.ok(task.steps.length>0);
   assert.deepEqual(task.tapOrder,task.steps.map(x=>x.target));
   for(const [n,s] of task.steps.entries()){
    assert.equal(s.options.filter(x=>x===s.target).length,1);
    assert.equal(j.scripts[`cuba-${k}-${n}`],standaloneDigitsToMalay(s.say));
   if(s.hint)assert.equal(j.scripts[`cuba-${k}-${n}-cuba`],standaloneDigitsToMalay(s.hint));
   }
   assert.ok(validModes.has(task.visual.mode));
  }
  assert.equal(getDraftMissionExact(pseudo,{topicName:d.topic||t.topic,subtopic:d.title,spCode:d.sp[0]}),pseudo[i]);
 });
}
test("Tiada pelajaran disamakan hanya kerana SP atau nama berulang",()=>{
 assert.equal(getDraftMissionExact(pseudo,{topicName:"Wang",subtopic:"Selesaikan",spCode:"6.2.1"}),null);
 assert.equal(getDraftMissionExact(pseudo,{topicName:t.topic,subtopic:"Selesaikan",spCode:"6.1.1"}),null);
 assert.equal(getDraftMissionExact(pseudo,{topicName:t.topic,subtopic:"",spCode:"6.1.1"}),null);
 assert.equal(new Set(config.map(x=>x.id)).size,7);
 assert(pseudo.every(isStudioDraftJourney));
});
test("Panjang: jarak berkongsi titik mula; saiz unit dan bilangan saling seimbang",()=>{
 const [l,m]=drafts;
 const distance=l.core.find(q=>q.visual.mode==="distance");
 assert.equal(distance.visual.origin,"Pondok");
 assert.equal(distance.visual.rows.reduce((a,b)=>a.amount<b.amount?a:b).label,distance.answer);
 assert.equal(l.teroka[0].visual.offsets.length,2);
 const hand=m.teroka.find(x=>x.visual.mode==="body-compare").visual;
 assert.equal(new Set(hand.rows.map(x=>x.amount*x.unitSize)).size,1);
 assert(hand.rows[0].unitSize<hand.rows[1].unitSize&&hand.rows[0].amount>hand.rows[1].amount);
 assert.deepEqual(m.teroka.find(x=>x.visual.mode==="body").visual.symbols,["jengkal","langkah","depa"]);
});
test("Neraca: tanda condong betul; berhenti selepas bilangan kiub yang menyeimbangkan",()=>{
 const j=drafts[2],m=drafts[3]; const q=j.core[0];
 assert.equal(q.visual.tilt,1);assert.equal(q.visual.left,q.answer);
 const task=m.cuba[0]; const count=task.tapOrder.filter(x=>x==="Tambah satu kiub").length;
 assert.equal(task.visual.total,count);assert.equal(task.tapOrder.at(-1),"Sudah seimbang");
});
test("Isi padu: suku hingga penuh; banding paras hanya pada bekas sama",()=>{
 const c=drafts[4],v=drafts[5];
 assert.deepEqual(c.teroka.map(x=>x.visual.rows.find(row=>row.label===x.visual.focus).amount),[0,1,2,4]);
 for(const question of c.core)assert.equal(question.visual.identical,true);
 assert.match(v.teroka[0].say,/satu cawan/);
 const task=v.cuba[0], count=task.tapOrder.filter(x=>x===task.visual.source).length;
 assert.deepEqual(v.teroka.slice(0,2).map(x=>[x.visual.source,x.visual.placed]),[["Bekas A",1],["Bekas B",1]]);
 assert.match(v.teroka[1].say,/cawan yang sama.+tanda yang sama/);
 assert.deepEqual(v.teroka[2].visual.rows.map(x=>x.amount),[4,6]);
 assert.deepEqual(v.core[2].visual.labels,v.core[2].choices);
 assert.equal(v.core[3].ask,"Cawan manakah penuh?");
 assert.equal(v.core[3].visual.rows.find(x=>x.amount===v.core[3].visual.quarters).label,v.core[3].answer);
 assert.match(c.cuba[0].steps[1].say,/butang Tanda setengah/);
 assert.match(v.closing.text,/Enam cawan lebih daripada empat cawan/);
 assert.equal(task.visual.total,count);assert.equal(task.tapOrder.at(-1),"Sudah kosong");
});
test("Selesaikan: beza dan jumlah dikira dengan unit yang sama",()=>{
 const c=drafts[6];
 const q=c.core.find(x=>x.visual.mode==="compare-difference");
 assert.equal(q.visual.total-q.visual.removed,q.visual.remaining);
 assert.match(q.answer,new RegExp(String(q.visual.remaining)));
 const add=c.core.find(x=>x.visual.mode==="add");
 assert.equal(add.visual.rows.reduce((a,b)=>a+b.amount,0),Number(add.answer.split(" ")[0]));
 assert.match(add.ask,/sama saiz/);
 assert.equal(c.cuba[0].steps[1].target,"Lima klip");
 for(const [label,amount] of [["Tali A","lima klip"],["Beg D","tiga kiub"],["Jag B","empat cawan"]]){
  assert.match(c.closing.text,new RegExp(label+"[^.]*"+amount));
 }
});
test("Pratonton belum boleh simpan atau terbit ke rekod murid",()=>{
 const read=path=>fs.readFileSync(new URL(path,import.meta.url),"utf8");
 const admin=read("../src/components/AdminContentStudio.jsx");
 assert.match(admin,/if \(isStudioDraftJourney\(activeLesson\)\)/);
 assert.match(admin,/if \(isStudioDraftJourney\(lessonToSave\)\)/);
 assert.match(read("../src/components/lesson/LessonShellRenderer.jsx"),/if\(isStudioDraftJourney\(candidate\)\)return props.enableVisualDiagnostics\?/);
 assert.doesNotMatch(read("../src/components/lesson/StudioDraftJourney.jsx"),/base44Client|onLessonComplete/);
 assert.match(read("../src/components/lesson/StudioDraftJourney.jsx"),/if\(live\)\{[\s\S]+rewardActions.onBonusComplete:rewardActions.onCoreComplete/);
});
test("Misi dan Misi Berjaya berkongsi hero yang sama bagi semua tujuh draf",()=>{
 const read=path=>fs.readFileSync(new URL(path,import.meta.url),"utf8");
 const hero=read("../src/components/lesson/SukatanStoryHero.jsx");
 const shell=read("../src/components/lesson/StudioDraftJourney.jsx");
 for(const m of drafts){
  assert.ok(hero.includes('"' + m.id + '":{'),'Tiada kapsyen draf: '+m.id);
  assert.ok(hero.includes('kind==="' + m.id + '"'),'Tiada prop draf: '+m.id);
 }
 assert.match(hero,/suku_penyu_mascot/);
 assert.match(hero,/data-sukatan-story-layout/);
 assert.match(shell,/media\.diagrams==="sukatan-v1"\?<SukatanStoryHero kind=\{media\.kind\} ending=\{ending\}/);
 assert.match(shell,/draftChoices=\{!live\?closing\.visualChoices:undefined\}/);
 assert.equal((shell.match(/\{hero\}/g)||[]).length,2);
});

test("Visual tuang ialah opt-in draf sahaja; label keputusan ikut pilihan Cuba",()=>{
 const liquids=drafts[5], solved=drafts[6];
 assert.deepEqual(liquids.teroka.filter(x=>x.visual.pourDemo).map(x=>[x.visual.pourDemo,x.visual.source,x.visual.placed]),
  [["tall","Bekas A",1],["wide","Bekas B",1]]);
 assert.equal(drafts.filter(m=>m.teroka.some(x=>x.visual.pourDemo)).length,1);
 const renderer=fs.readFileSync(new URL("../src/components/lesson/SukatanDiagram.jsx",import.meta.url),"utf8");
 assert.match(renderer,/const receivingJugCapacity=6;/);
 assert.match(renderer,/const capacity=demonstration&&i===1\?receivingJugCapacity:max/);
 assert.match(renderer,/const rise=\(r\.amount\/capacity\)\*h;/);
 assert.deepEqual(liquids.teroka.slice(0,2).map(({visual})=>visual.total),[4,6]);
 assert.equal(liquids.cuba[0].visual.pourDemo,undefined);
 assert.deepEqual(solved.closing.visualChoices.map(x=>x.object),solved.cuba.map(x=>x.answer));
 assert.deepEqual(solved.closing.visualChoices.map(x=>x.measure),solved.cuba.map((p,i)=>{
  const qty=p.visual.rows.find(x=>x.label===solved.closing.visualChoices[i].object).amount;
  return qty+' '+p.visual.unit;
 }));
});

test("Klip Leda 3.8 yang sepadan tersedia untuk draf Bab 6 sahaja; kelulusan terbit tidak berubah",()=>{
 const assets=JSON.parse(fs.readFileSync(new URL("../src/data/kssr/bab6Leda38DraftClips.json",import.meta.url)));
 for(const m of drafts.slice(4)){
  const original=assets[m.id], accepted=Object.entries(original).filter(([,a])=>a.review==="owner-listening-pass");
  const j=buildStudioDraftSpec(m,{...t,draftPreviewAssets:original}).story.sukuJourney;
  assert.equal(j.releaseReady,false);
  assert(accepted.length>0);
  for(const [k,a] of accepted){assert.equal(j.clips[k],a.url);assert.equal(j.scripts[k],a.text);}
  const [k,a]=accepted[0];
  for(const bad of [{text:"Teks tidak sama"},{voice:"Swara"},{model:"gemini_2_5_flash_tts"},{url:"https://example.org/clip.wav"}]){
   const jj=buildStudioDraftSpec(m,{...t,draftPreviewAssets:{[k]:{...a,...bad}}}).story.sukuJourney;
   assert.equal(jj.clips[k],undefined);
  }
  assert.deepEqual(buildStudioDraftSpec(m,{...t,clips:{[k]:a}}).story.sukuJourney.clips,{});
 }
 assert.deepEqual(buildStudioDraftSpec(drafts[4],{...t,topicNumber:5,draftPreviewAssets:assets["kenali-cecair"]}).story.sukuJourney.clips,{});
});
test("Kumpulan pilihan draf mesti sah pada turutan dan masa; arahan pilot kekal berasingan",async()=>{
 const {spokenChoiceMasterOption,spokenChoiceState}=await import("../src/lib/spokenChoicePlan.mjs");
 const assets=JSON.parse(fs.readFileSync(new URL("../src/data/kssr/bab6Leda38DraftClips.json",import.meta.url)))["kenali-cecair"];
 const m=drafts[4], prefix="cuba-0-1", original=buildStudioDraftSpec(m,t).story.sukuJourney;
 const segments=[0,1,2].map(i=>original.scripts[prefix+"-pilihan-"+i]);
 const url=assets[prefix].url;
 const take={voice:"Leda",model:"gemini_3_8_flash_tts",url,pilot_stem:true,segments,windows:[[.1,.9],[1,2],[2.2,3]],duration_seconds:3.2};
 const get=(x,v=assets)=>buildStudioDraftSpec(m,{...t,draftPreviewAssets:v,draftPreviewTakes:{[prefix]:x}}).story.sukuJourney;
 const accepted=get(take).choiceTakes[prefix];
 assert.equal(accepted.intro,url);
 assert.equal(accepted.stemKey,prefix);
 assert.equal(spokenChoiceMasterOption(accepted,.5,true),0);
 assert.equal(spokenChoiceMasterOption(accepted,.95,true),null);
 assert.equal(spokenChoiceMasterOption(accepted,1.2,true),1);
 assert.equal(spokenChoiceMasterOption(accepted,2.4,true),2);
 assert.equal(spokenChoiceMasterOption(accepted,2.4,false),null);
 assert.deepEqual(spokenChoiceState({step:0,status:"playing"},{step:0,status:"ended"},2),{step:1,status:"loading"});
 assert.equal(get({...take,segments:segments.slice().reverse()}).choiceTakes,undefined);
 assert.equal(get({...take,windows:[[.1,1.5],[1,2],[2.2,3]]}).choiceTakes,undefined);
 assert.equal(get({...take,windows:[[.1,.9],[1,2],[2.2,4]]}).choiceTakes,undefined);
 assert.equal(get(take,{}).choiceTakes,undefined);
});

test("Kenali Panjang teaches one origin, then compares ends without applying old narration",()=>{
 const d=drafts[0], [first,next]=d.teroka;
 assert.equal(first.visual.ribbonStage,"align");
 assert.equal(next.visual.ribbonStage,"compare");
 assert.deepEqual(first.visual.rows,next.visual.rows);
 assert.ok(first.visual.rows[1].amount+first.visual.offsets[1]>first.visual.rows[0].amount+first.visual.offsets[0]);
 assert.ok(first.visual.rows[1].amount<first.visual.rows[0].amount);
 assert.match(first.say,/tersalah pilih.*garisan mula yang sama/);
 assert.match(next.say,/hujung kanan.*lebih jauh.*lebih panjang/);
 const old=JSON.parse(fs.readFileSync(new URL("../src/data/kssr/sukatanLedaClips.json",import.meta.url)))[d.id];
 const spec=buildStudioDraftSpec(d,{...t,clips:old});
 const media=spec.story.sukuJourney;
 assert.deepEqual(media.pendingRibbonAudio,["teroka-0","teroka-1"]);
 assert.equal(media.clips.closing,undefined);
 assert.ok(old.closing?.url);
 assert.notEqual(media.scripts.closing,old.closing.text);
 assert.deepEqual(Object.keys(media.clips).sort(),Object.keys(old).filter(key=>media.scripts[key]===old[key]?.text&&old[key]?.url).sort());
 assert.equal(media.clips["teroka-2"],old["teroka-2"].url);
 assert.equal(media.clips.opening,old.opening.url);
 assert.match(media.scripts["teroka-0"],/Sentuh Rapatkan reben\.$/);
 assert.equal(media.releaseReady,false);
});

test("Kenali Jisim menyimpan klip sepadan tetapi menahan penutup sebelum pembaikan narasi",()=>{
 const d=drafts.find(x=>x.id==="kenali-jisim");
 const old=JSON.parse(fs.readFileSync(new URL("../src/data/kssr/sukatanLedaClips.json",import.meta.url)))[d.id];
 const {story:{sukuJourney:media}}=buildStudioDraftSpec(d,{...t,clips:old});
 assert.ok(old.closing?.url);
 assert.notEqual(media.scripts.closing,old.closing.text);
 assert.equal(media.clips.closing,undefined);
 assert.ok(Object.keys(media.clips).length>0);
 assert.equal(media.clips.opening,old.opening.url);
 assert.deepEqual(Object.keys(media.clips).sort(),Object.keys(old).filter(key=>media.scripts[key]===old[key]?.text&&old[key]?.url).sort());
});
