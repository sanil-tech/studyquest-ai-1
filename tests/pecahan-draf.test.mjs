import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {FRAC_CHAPTER, CORE_FRAC_CHAPTER, FRAC_STOPS, fracNames, figureTitle, sceneReading} from "../src/data/kssr/pecahanTahun1.mjs";

test("book order, four full missions, and two optional additions",()=>{
  assert.deepEqual(FRAC_CHAPTER.map(l=>l.id),["satu-perdua","satu-perempat","dua-tiga-perempat","projek-saya","selesaikan-pecahan","cerdas-ria-pecahan"]);
  assert.deepEqual(FRAC_STOPS,["Misi","Teroka","Cuba","Ingat","Pengukuhan"]);
  assert.deepEqual(CORE_FRAC_CHAPTER.map(l=>l.sp),["3.1.1","3.1.1","3.1.1","3.2.1"]);
  assert.equal(FRAC_CHAPTER.filter(l=>l.optional&&l.activity.length===5).length,2);
  for(const l of FRAC_CHAPTER){
    assert.ok(l.story&&l.challenge&&l.result&&l.skill);
    assert.ok(l.opening&&l.ending);
    assert.equal(sceneReading(l).story,sceneReading(l,"Ari").story);
    assert.equal(sceneReading(l).challenge,sceneReading(l,"Ari").challenge);
    assert.notEqual(sceneReading(l).greet,sceneReading(l,"Ari").greet);
  }
});
test("all 40 items have a diagram, unique options, answer and feedback; endings label the correct region",()=>{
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
  assert.equal(titles.size,4);
});
test("admin route only; no write, audio renderer or live reward path",()=>{
  const app=readFileSync(new URL("../src/App.jsx",import.meta.url),"utf8");
  const page=readFileSync(new URL("../src/pages/AdminPecahanPreview.jsx",import.meta.url),"utf8");
  assert.match(app,/<Route element={<AdminRoute \/>}\s*>[\s\S]*?content-studio\/pecahan/);
  assert.doesNotMatch(page,/base44\.|<audio|speechSynthesis|localStorage|sessionStorage/);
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
