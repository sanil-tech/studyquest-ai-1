import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {FRAC_CHAPTER, CORE_FRAC_CHAPTER, FRAC_ARCHIVED_ACTIVITIES, FRAC_STOPS, fracNames, figureTitle, sceneReading} from "../src/data/kssr/pecahanTahun1.mjs";

test("three short missions, with reference activities excluded from the map",()=>{
  assert.deepEqual(FRAC_CHAPTER.map(l=>l.id),["satu-perdua","satu-perempat","dua-tiga-perempat"]);
  assert.deepEqual(FRAC_STOPS,["Misi","Teroka","Cuba","Ingat","Pengukuhan"]);
  assert.deepEqual(CORE_FRAC_CHAPTER.map(l=>l.sp),["3.1.1","3.1.1","3.1.1"]);
  assert.deepEqual(FRAC_ARCHIVED_ACTIVITIES.map(l=>l.id),["projek-saya","selesaikan-pecahan","cerdas-ria-pecahan"]);
  for(const l of FRAC_CHAPTER){
    assert.ok(l.story&&l.challenge&&l.result&&l.skill);
    assert.ok(l.opening&&l.ending);
    assert.equal(sceneReading(l).story,sceneReading(l,"Ari").story);
    assert.equal(sceneReading(l).challenge,sceneReading(l,"Ari").challenge);
    assert.notEqual(sceneReading(l).greet,sceneReading(l,"Ari").greet);
  }
});
test("all 30 items have a diagram, unique options, answer and feedback; endings label the correct region",()=>{
  const titles=new Set();
  for(const l of CORE_FRAC_CHAPTER){
    assert.equal(l.core.length,5); assert.equal(l.bonus.length,5);
    assert.ok(l.teach.length>=3&&l.teach.every(t=>t.steps.length>=2));
    assert.ok(l.cards.length>3);
    assert.equal(l.opening.paint.length,0);
    assert.equal(l.endLabel,l.ending.paint.length+"/"+l.ending.n);
    assert.equal(l.practice.fraction,l.practice.target+"/"+l.practice.board.n);
    for(const q of [...l.core,...l.bonus]){
      assert.ok(q.diagram.length>0&&q.hint&&q.feedback&&q.prompt&&q.options.includes(q.answer));
      assert.equal(new Set(q.options).size,q.options.length);
      for(const v of q.diagram){
        assert.ok([1,2,4].includes(v.n)&&v.paint.every(i=>i>=0&&i<v.n));
        assert.equal(new Set(v.paint).size,v.paint.length);
        if(v.unequal)assert.match(figureTitle(v),/tidak sama besar/);
      }
      for(const opt of q.options)if(opt.includes("/"))assert.ok(fracNames[opt]);
    }
    titles.add(l.title);
  }
  assert.equal(titles.size,3);
});
test("admin route only; no write, audio renderer or live reward path",()=>{
  const app=readFileSync(new URL("../src/App.jsx",import.meta.url),"utf8");
  const page=readFileSync(new URL("../src/pages/AdminPecahanPreview.jsx",import.meta.url),"utf8");
  assert.match(app,/<Route element={<AdminRoute \/>}\s*>[\s\S]*?content-studio\/pecahan/);
  assert.doesNotMatch(page,/base44\.|speechSynthesis|localStorage|sessionStorage/);
  assert.match(page,/<StudyQuestPreviewTrail [^>]*furthest={test\?furthest:4}/);
  assert.match(page,/<AddSubDemonstration /);
  assert.match(page,/<StudyQuestMemoryCard /);
  assert.ok(CORE_FRAC_CHAPTER.every(lesson=>/\bSentuh\b/.test(lesson.practice.prompt)));
  assert.match(page,/demo&&success&&<Demonstration/);
});

test("Pengukuhan and bonus use immediate feedback and gate Next on a correct choice",()=>{
  const page=readFileSync(new URL("../src/pages/AdminPecahanPreview.jsx",import.meta.url),"utf8");
  const section=page.slice(page.indexOf("function CheckQuestions("),page.indexOf("function LessonPreview("));
  assert.doesNotMatch(section,/Semak jawapan/);
  assert.match(section,/onClick={\(\)=>pickAnswer\(v\)}/);
  assert.match(section,/disabled={!correct}/);
  assert.match(section,/Cuba lagi/);
});

test("same highlighted side compares an unequal cut to a precise halfway cut",()=>{
 const frames=FRAC_CHAPTER[0].teach[1].steps;
 assert.equal(frames.length,3);
 assert.deepEqual(frames[0].diagram,frames[1].diagram);
 assert.equal(frames[1].diagram[0].unequal,true);
 assert.match(frames[1].say,/bukan separuh.*tidak sama besar/);
 assert.equal(frames[2].diagram[0].unequal,false);
 assert.deepEqual(frames[2].diagram[0].paint,[0]);
 assert.match(frames[2].say,/garisan berada di tengah.*Itulah satu perdua/);
});

test("fraction feedback counts what the question asks, including blank regions",()=>{
 for(const lesson of FRAC_CHAPTER){
  for(const q of [...lesson.core,...lesson.bonus]){
   if(!q.count) continue;
   const [numerator,denominator]=q.answer.split("/").map(Number);
   assert.equal(q.diagram.length,1);
   const v=q.diagram[0];
   assert.equal(v.unequal,false,q.prompt);
   assert.equal(v.n,denominator,q.prompt);
   assert.equal(q.count==="berwarna"?v.paint.length:v.n-v.paint.length,numerator,q.prompt);
   assert.match(q.feedback,new RegExp(numerator+" "+q.count));
  }
 }
 assert.match(FRAC_CHAPTER[0].bonus[2].feedback,/1 tidak bertanda/);
 assert.match(FRAC_CHAPTER[2].core[4].feedback,/1 masih kosong/);
});

test("Cuba responds to touches and keeps two choices before adding one more on the banner",()=>{
 const page=readFileSync(new URL("../src/pages/AdminPecahanPreview.jsx",import.meta.url),"utf8");
 const section=page.slice(page.indexOf("function Practice("),page.indexOf("function Memory("));
 assert.doesNotMatch(section,/Semak jawapan/);
 assert.match(section,/success=picked.length===target/);
 assert.match(section,/setPhase\(1\)/);
 assert.match(section,/Buang warna|buang warna/);
 const banner=FRAC_CHAPTER[2];
 assert.equal(banner.practice.startTarget,2);
 assert.equal(banner.practice.target,3);
 assert.match(banner.practice.startPrompt,/Sentuh dua/);
 assert.doesNotMatch(banner.teach.map(s=>s.title).join(" "),/luas/);
});

test("kuih and banner scenes use distinct integrated opening and closing raster panels",()=>{
 const page=readFileSync(new URL("../src/pages/AdminPecahanPreview.jsx",import.meta.url),"utf8");
 for(const file of ["pecahan-babak-kuih-seri-muka.webp","pecahan-babak-sepanduk.webp"]){
   const asset=readFileSync(new URL("../src/assets/images/"+file,import.meta.url));
   assert.equal(asset.toString("ascii",8,12),"WEBP");
   assert.ok(asset.length<220000);
   assert.ok(page.includes(file));
 }
 assert.match(page,/data-scene-phase=\{closing\?"berjaya":"pembuka"\} data-panel=\{closing\?1:0\}/);
 assert.match(page,/Tiga bahagian berwarna/);
 assert.match(page,/Satu potong/);
});

test("the compact lesson keeps review controls separate and readable on narrow screens",()=>{
 const page=readFileSync(new URL("../src/pages/AdminPecahanPreview.jsx",import.meta.url),"utf8");
 const css=readFileSync(new URL("../src/pages/pecahanPreview.css",import.meta.url),"utf8");
 const shared=readFileSync(new URL("../src/components/StudyQuestPreviewTrail.jsx",import.meta.url),"utf8");
 assert.match(page,/<StudyQuestPreviewTrail compact/);
 assert.match(shared,/compact=false/);
 assert.match(page,/\{!test&&<ScriptReview lesson=\{lesson\} clips=\{clips\}\/>\}/);
 assert.match(page,/\(!test\|\|!lesson\)&&<footer/);
 assert.match(css,/@media\(min-width:740px\)[\s\S]*?fp-story-layout\{grid-template-columns:/);
 assert.match(css,/@media\(max-width:365px\)[\s\S]*?grid-column:span 3/);
});

test("the same four sections shade 0, 1 and 2 in separate frames",()=>{
 const [two,three]=FRAC_CHAPTER[2].teach;
 assert.equal(two.shading,true);
 assert.deepEqual(two.steps.map(s=>s.diagram.map(d=>d.paint)),[[[]],[[0]],[[0,1]]]);
 assert.deepEqual(three.steps.map(s=>s.diagram.map(d=>d.paint)),[[[0,1]],[[0,1,2]],[[0,1,2]]]);
 assert.ok([...two.steps,...three.steps].every(s=>s.diagram.length===1&&s.diagram[0].n===4));
 assert.match(two.steps[1].say,/Suku lorek bahagian pertama/);
 assert.match(two.steps[2].say,/Suku lorek satu lagi/);
});


test("closing holds celebration until narration ends, with an explicit muted or failed fallback",()=>{
 const ui=readFileSync(new URL("../src/pages/AdminPecahanPreview.jsx",import.meta.url),"utf8");
 assert.match(ui,/if\(!url\|\|!enabled\)return fallback/);
 assert.match(ui,/onError=\{\(\)=>setBlocked\(true\)\}/);
 assert.match(ui,/onEnded=\{onEnded\?\(\)=>\{onEnded\(\);/);
 assert.match(ui,/<StageNarration slot="closing" story onEnded=\{onCelebrate\} fallback=/);
});
