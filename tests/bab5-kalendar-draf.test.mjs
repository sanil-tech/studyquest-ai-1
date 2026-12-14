import {test} from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {DAYS,MONTHS,KALENDAR_DRAFT,SOLVE_TIME_DRAFT,moveCalendarCursor} from "../src/data/kssr/bab5KalendarDraf.mjs";
import {isReviewedStudioLesson,advanceReviewedStop} from "../src/lib/reviewedStudioJourney.mjs";
import {spokenChoicePlan} from "../src/lib/spokenChoicePlan.mjs";
import {calendarTrailVoice} from "../src/lib/calendarTrailVoice.mjs";
function asStudio(d){
 const pair=(block_type,content)=>({block_type,content});
 return {blocks:[pair("STORY_HOOK",{suku_journey:d.story.sukuJourney}),pair("KNOWLEDGE_CHECK",{questions:d.questions}),pair("INTERACTIVE_PRACTICE",{seed_data:d.practice.seed_data}),pair("KEY_TAKEAWAY",{flashcards:d.takeaway.flashcards})]};
}
const content=d=>d.story.sukuJourney;
test("next two lessons use canonical Studio journey, held for audio and real release checks",()=>{
 for(const [d,code] of [[KALENDAR_DRAFT,"5.1.3"],[SOLVE_TIME_DRAFT,"5.3.1"]]){
  assert.equal(d.spCode,code);assert.ok(isReviewedStudioLesson(asStudio(d))); assert.equal(content(d).releaseState,Object.keys(content(d).clips).length===Object.keys(content(d).scripts).length?"media-complete-v1":"review-only");
  assert.equal(d.questions.filter(q=>q.round==="core").length,5); assert.equal(d.questions.filter(q=>q.round==="practice").length,5);
  const broken=asStudio(d);broken.blocks[1].content.questions=d.questions.slice(0,-1);assert.equal(isReviewedStudioLesson(broken),false);
 }
 const registry=fs.readFileSync(new URL("../src/data/kssr/matematikTahun1.js",import.meta.url),"utf8");
 for(const name of ["KALENDAR_DRAFT","SOLVE_TIME_DRAFT"])assert.ok(registry.includes("buildKssrLesson("+name+")"));
});
test("canonical calendar and solve-time key banks have unique choices and exact intended answer",()=>{
 const expected1=["Jumaat","Ahad","Khamis","Dua belas","Julai","Jumaat","Isnin","Mac","Januari","Sabtu"];
 const expected2=["pukul 10 suku pagi","pukul 8 setengah malam","Khamis","Oktober","pukul 9 pagi","pukul 7 setengah","Selasa, Rabu dan Khamis","Sabtu","Disember","pukul 5 petang"];
 for(const [d,expected] of [[KALENDAR_DRAFT,expected1],[SOLVE_TIME_DRAFT,expected2]]){
  assert.deepEqual(d.questions.map(q=>q.options[q.correct_index]),expected);
  for(const q of d.questions){assert.equal(new Set(q.options).size,3);assert.ok(q.visual&&q.retry);}
  for(const x of d.practice.seed_data.items)assert.ok(x.correct>=0&&x.correct<x.options.length);
 }
});
test("Tahun 1 calendar supports boundary and follows a two-step touch, not a jump",()=>{
 assert.deepEqual(DAYS,["Isnin","Selasa","Rabu","Khamis","Jumaat","Sabtu","Ahad"]);
 assert.equal(MONTHS.length,12);assert.equal(MONTHS[0],"Januari");assert.equal(MONTHS.at(-1),"Disember");
 const x=KALENDAR_DRAFT.practice.seed_data.items[1];
 assert.deepEqual(x.visual.items,["Sabtu","Ahad","Isnin"]);
 let cursor=0;cursor=moveCalendarCursor(cursor,2,2);assert.equal(cursor,0);
 cursor=moveCalendarCursor(cursor,1,2);assert.equal(cursor,1);
 cursor=moveCalendarCursor(cursor,0,2);assert.equal(cursor,1);
 cursor=moveCalendarCursor(cursor,2,2);assert.equal(cursor,2);
 assert.equal(moveCalendarCursor(cursor,3,2),2);
});
test("full script manifest includes synchronized names, options, retry cues and timed next actions",()=>{
 for(const d of [KALENDAR_DRAFT,SOLVE_TIME_DRAFT]){
  const journey=content(d), scripts=journey.scripts;
  assert.match(scripts.opening,/Hai, apa khabar/);assert.match(scripts.closing,/Terima kasih/);
  journey.explore.forEach((demo,i)=>demo.beats.forEach((beat,j)=>{
   const prefix="teroka-"+i+"-"+j;assert.ok(scripts[prefix]);
   if(Array.isArray(beat.visual.focus))beat.visual.focus.forEach((k,z)=>assert.equal(scripts[prefix+"-sebut-"+z],beat.visual.items[k]+"."));
  }));
  const mockClips=Object.fromEntries(Object.keys(scripts).map(key=>[key,"test://"+key]));
  d.questions.forEach((q,i)=>{assert.equal(spokenChoicePlan(mockClips,"soalan-"+i,q.options).length,4);assert.ok(scripts["cuba-soalan-"+i]);assert.ok(scripts["betul-"+i]);});
  d.practice.seed_data.items.forEach((x,i)=>{
   assert.equal(spokenChoicePlan(mockClips,"cuba-"+i,x.options).length,4);assert.ok(scripts["cuba-cuba-"+i]);assert.ok(scripts["cuba-betul-"+i]);
   if(x.steps)assert.ok(scripts["cuba-"+i+"-langkah"]);
  });
  assert.match(scripts["betul-4"],/Tekan Selesai/);
  assert.match(scripts["betul-9"],/Tekan Selesai Bonus/);
  assert.ok(!Object.values(scripts).some(x=>/\d/.test(x)));
 }
});
test("calendar mission foregrounds day, week and month and keeps the timetable as application",()=>{
 const m=content(KALENDAR_DRAFT);
 assert.deepEqual(m.missionCards,[["Hari","Isnin hingga Ahad"],["Minggu","7 hari"],["Bulan","12 bulan"]]);
 assert.equal(m.storyTitle,"Rahsia Peta Kalendar");
 assert.match(m.scripts.opening,/tiga kad ini: hari, minggu dan bulan/);
 assert.match(m.scripts.opening,/peta akan tunjukkan jalan/);
 assert.match(m.scripts.closing,/peta sudah menunjukkan jalan ke pondok seterusnya/);
 assert.match(m.scripts.closing,/Satu minggu ada tujuh hari. Satu tahun ada dua belas bulan/);
 assert.match(m.storyArt.opening.alt,/Hari, Minggu dan Bulan/);
 assert.notEqual(m.storyArt.opening.url,m.storyArt.ending.url);
 assert.match(m.storyArt.opening.alt,/masih berlipat/);
 assert.match(m.storyArt.ending.alt,/Peta terbuka/);
 assert.equal(KALENDAR_DRAFT.practice.seed_data.items.at(-1).visual.kind,"timetable");
});
test("Teroka trail follows only the ordered spoken day, marks what pupils heard and can restart",()=>{
 const positions=[4,5,6], run=(step,status,byWord=true)=>calendarTrailVoice({positions,step,status,byWord,fallback:positions});
 assert.deepEqual(run(0,"playing"),{focus:null,heard:[]});
 assert.deepEqual(run(1,"playing"),{focus:4,heard:[]});
 assert.deepEqual(run(2,"loading"),{focus:null,heard:[4]});
 assert.deepEqual(run(2,"playing"),{focus:5,heard:[4]});
 assert.deepEqual(run(3,"playing"),{focus:6,heard:[4,5]});
 assert.deepEqual(run(4,"ended"),{focus:null,heard:positions});
 assert.deepEqual(run(0,"loading"),{focus:null,heard:[]});
 assert.deepEqual(run(2,"blocked"),{focus:positions,heard:[]});
 assert.deepEqual(run(0,"disabled",false),{focus:positions,heard:[]});
});
test("Misi Berjaya cannot activate before core questions complete",()=>{
 const s={stop:4,furthest:4,done:false};assert.equal(advanceReviewedStop(s),s);
 assert.equal(advanceReviewedStop(s,{coreSolved:true}).done,true);
});
test("calendar draft includes all verified Base44 Leda assets, reusing exact text only",()=>{
 const {scripts,clips}=content(KALENDAR_DRAFT);
 assert.deepEqual(Object.keys(clips).sort(),Object.keys(scripts).sort());
 assert.equal(Object.keys(clips).length,141);
 const e=JSON.parse(fs.readFileSync("docs/studyquest/bab5-leda/hari-minggu-bulan-take-masters.json","utf8"));
 const preserved=Object.values(e).filter(g=>!["soalan-0","soalan-9"].includes(g.prefix));
 const selected=preserved.flatMap(g=>g.parts.map(p=>p.slot));
 assert.equal(selected.length,44);
 assert.equal(new Set(selected.map(k=>clips[k])).size,44);
 for(const g of preserved)assert.deepEqual(g.parts.map(p=>clips[p.slot]),g.verified_slices.parts.map(p=>p.url));
 const captions=new Map();
 for(const [key,clip] of Object.entries(clips)){
  assert.match(clip,/^https:\/\/media\.base44\.com\/files\/public\//);
  assert.equal(captions.get(clip)??scripts[key],scripts[key]);
  captions.set(clip,scripts[key]);
 }
 KALENDAR_DRAFT.questions.forEach((q,i)=>assert.equal(spokenChoicePlan(clips,"soalan-"+i,q.options).length,4));
});
