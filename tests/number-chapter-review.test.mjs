import test from "node:test";
import assert from "node:assert/strict";
import {NUMBER_REVIEW,NUMBER_CHAPTER,NUMBER_YEAR,numberReviewEntry,practiceQuestions,publishedReviewPath} from "../src/lib/numberChapterReview.mjs";
import {readFileSync} from "node:fs";
const code=p=>readFileSync(new URL(p,import.meta.url),"utf8");
test("15 chapter reviews route by exact year, chapter and subtopic, not shared SP",()=>{
 const rows=Object.entries(NUMBER_REVIEW);
 assert.equal(rows.length,15);
 for(const [subtopic_name,meta] of rows){
   const input={year:NUMBER_YEAR,topic_name:NUMBER_CHAPTER,subtopic_name};
   assert.equal(numberReviewEntry(input),meta);
   assert.equal(numberReviewEntry({...input,year:"Tahun 2"}),null);
   assert.equal(numberReviewEntry({...input,topic_name:"Tambah dan Tolak"}),null);
 }
 assert.equal(numberReviewEntry({year:NUMBER_YEAR,topic_name:NUMBER_CHAPTER,subtopic_name:"constructor"}),null);
 assert.deepEqual(Object.fromEntries(["published","batch","branch","curated"].map(mode=>[mode,rows.filter(([,v])=>v.mode===mode).length])),{published:4,batch:3,branch:6,curated:2});
 for(const [,record] of rows.filter(([,r])=>r.mode==="published")){
   const u=new URL(publishedReviewPath(record),"https://studyquest.example");
   assert.equal(u.searchParams.get("lessonId"),record.id);
   assert.equal(u.searchParams.get("lesson_version_id"),record.version);
   assert.equal(u.searchParams.get("published_preview"),"1");
 }
});
test("the two curated adaptations have five core and five optional questions with one correct choice",()=>{
 for (const kind of ["compare","round"]){
   const questions=practiceQuestions(kind);
   assert.equal(questions.slice(0,5).length,5); assert.equal(questions.slice(5).length,5);
   for (const q of questions) {
     assert.equal(new Set(q.choices).size,3);
     assert.equal(q.choices.filter(x=>x===q.answer).length,1);
     if (kind==="compare"){
       let n=q.visual.topCount-q.visual.bottomCount;if(q.stem.startsWith("Bandingkan kumpulan B"))n=-n;
       assert.equal(q.answer,n===0?"sama banyak":n>0?"lebih banyak":"lebih sedikit");
       assert.equal(q.visual.showPairing,false);
     }else{
       assert.equal(+q.answer,Math.round(q.visual.target/10)*10);
       assert.equal(q.visual.showArrow,false);
     }
   }
 }
});
test("every reviewed journey uses the shared visual trail",()=>{
 for(const f of ["KenaliSifarJourney","KenaliTenJourney","KenaliTwentyJourney","TulisTwentyJourney","KenaliHundredJourney","PlaceValueMissionPreview","LebihKurangJourney","SusunanNomborPreview","PolaNomborDraftPreview","KenaliAnggaranDraftPreview"]) assert.match(code("../src/components/lesson/"+f+".jsx"),/<SukuTrail /,f);
 for(const f of ["NumberChapterReview","NumberBatchReview"])assert.match(code("../src/components/admin/"+f+".jsx"),/<SukuTrail /,f);
});

test("pre-Leda review checklist reloads valid marks without writing Base44 data", async () => {
 const {readNumberReviewMarks,saveNumberReviewMarks}=await import("../src/lib/numberChapterReview.mjs");
 const items=new Map();
 const storage={getItem:key=>items.get(key),setItem:(key,value)=>items.set(key,value)};
 assert.deepEqual(readNumberReviewMarks(storage),[]);
 assert.equal(saveNumberReviewMarks(storage,["Kenali Sifar","Kenali Sifar","injected","Kenali Bundar"]),true);
 assert.deepEqual(readNumberReviewMarks(storage),["Kenali Sifar","Kenali Bundar"]);
 assert.equal(saveNumberReviewMarks(null,[]),false);
 assert.deepEqual(readNumberReviewMarks(null),[]);
});

test("four live notes have all eight ordered blocks for read-only review without a branch API lookup",async()=>{
 const fs=await import("node:fs");
 const {readTwentyJourney}=await import("../base44/shared/kenaliTwentyLearning.mjs");
 const {readTulisRows}=await import("../base44/shared/tulisTwentyRelease.mjs");
 const snapshots=JSON.parse(fs.readFileSync(new URL("../src/data/numberPublishedReviewSnapshots.json",import.meta.url),"utf8"));
 const entries=Object.values(NUMBER_REVIEW).filter(entry=>entry.mode==="published");
 assert.equal(entries.length,4);
 for(const entry of entries){
  const rows=snapshots[entry.version];
  assert.deepEqual(rows.map(row=>row.order_number),[1,2,3,4,5,6,7,8]);
  assert.equal(rows[0].block_type,"STORY_HOOK");
  assert.equal(rows[5].payload.questions.length,10);
  if(entry.mission==="twenty")assert.ok(readTwentyJourney(rows));
  if(entry.mission==="writeTwenty")assert.ok(readTulisRows(rows));
 }
});

test("Kenali 11 hingga 20 preview shows Suku before Start, without replaying the old opening audio",async()=>{
 const fs=await import("node:fs");
 const view=fs.readFileSync(new URL("../src/components/lesson/KenaliTwentyJourney.jsx",import.meta.url),"utf8");
 assert.match(view,/stage<0&&\(preview\?<SukuWelcome action=\{button\("Mula pengembaraan",\(\)=>go\(0\)\)\}>Jom ke meja guli!/);
 assert.match(view,/copy.greeting[\s\S]*?go\(0,0,"misi"\)/);
 assert.match(view,/stage===0&&<>[\s\S]*?<KenaliTwentyStory\/>[\s\S]*?copy.mission/);
});

test("Kenali 21 hingga 100 welcomes children with Suku before opening the seed mission",()=>{
 const shared=code("../src/components/lesson/SukuWelcome.jsx");
 const hundred=code("../src/components/lesson/KenaliHundredJourney.jsx");
 assert.match(shared,/src=\{sukuPortrait\}[^>]*alt="Suku Penyu"/);
 assert.match(hundred,/step<0&&<SukuWelcome[\s\S]*?Mula pengembaraan[\s\S]*?Jom ke kebun!/);
 assert.match(hundred,/step===0&&<div className="kh-story">[\s\S]*?<MissionStoryFrame/);
});

test("the seed diagrams keep ten seeds per tray and highlight only the added seed or new tray",()=>{
 const hundred=code("../src/components/lesson/KenaliHundredJourney.jsx");
 const css=code("../src/components/lesson/kenaliHundred.css");
 assert.match(hundred,/list\(10\)\.map/);
 assert.match(css,/grid-template-columns:repeat\(5,minmax\(0,1fr\)\)/);
 assert.match(hundred,/highlightSeed=\{phase===1\?before.loose:-1\}/);
 assert.match(hundred,/highlightTray=\{phase===2\?after.trays-1:-1\}/);
 assert.match(hundred,/Garis biru: dulang baharu yang diisi/);
});

test("only the first full-tray model labels the two five-seed rows and their total",()=>{
 const hundred=code("../src/components/lesson/KenaliHundredJourney.jsx");
 const first=hundred.slice(hundred.indexOf("function OneTrayIntro"),hundred.indexOf("function CountAlong"));
 const board=hundred.slice(hundred.indexOf("function Board"),hundred.indexOf("function OneTrayIntro"));
 assert.match(first,/\[0,1\]\.map/);
 assert.match(first,/list\(5\)\.map[^\n]*kh-pocket/);
 assert.match(first,/kh-row-count[^\n]*5 benih/);
 assert.match(first,/1 dulang penuh = 10 benih/);
 assert.doesNotMatch(board,/kh-row-count|1 dulang penuh = 10 benih/);
});

test("regrouping animates just the newly added seed and keeps a static reduced-motion explanation",()=>{
 const view=code("../src/components/lesson/KenaliHundredJourney.jsx");
 const css=code("../src/components/lesson/kenaliHundred.css");
 assert.match(view,/i===highlightSeed\?" kh-new kh-seed-added"/);
 assert.match(view,/reserveSeedSpace=\{phase===0\}/);
 assert.match(view,/99 \+ 1 = 100/);
 assert.match(view,/Jumlah kekal 100 · seratus/);
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)\{\.kh-seed-added>span\{animation:none/);
});

test("Lebih atau Kurang has a visual Suku invitation before the two-basket mission",()=>{
 const view=code("../src/components/lesson/LebihKurangJourney.jsx");
 assert.match(view,/step<0&&[\s\S]*?<SukuWelcome[\s\S]*?Mula pengembaraan[\s\S]*?dua bakul benih/);
 assert.match(view,/step===0&&<div className="lk-story">[\s\S]*?BANDING_MISSION/);
});
