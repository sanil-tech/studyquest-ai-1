import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CHAPTER_FINALE_ART } from "../base44/shared/numberFinaleArt.mjs";
import { NUMBER_MISSION_SUCCESS } from "../base44/shared/numberMissionSuccess.mjs";
import { ANGGARAN_STORY } from "../base44/shared/kenaliAnggaranLearning.mjs";
import { patternQuestions } from "../base44/shared/polaNomborDraft.mjs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("14 original illustrated outcomes plus the verified rambutan pilot cover every mission",()=>{
 assert.equal(Object.keys(CHAPTER_FINALE_ART).length,14);
 assert.deepEqual(Object.keys(CHAPTER_FINALE_ART).concat("compare").sort(),Object.keys(NUMBER_MISSION_SUCCESS).sort());
 const render=read("src/components/lesson/NumberFinaleScene.jsx");
 for(const id of Object.keys(CHAPTER_FINALE_ART))assert.ok(render.includes('case "'+id+'":'),id);
 assert.equal(new Set(Object.values(CHAPTER_FINALE_ART).map(v=>v[1])).size,14);
 assert.match(read("src/components/lesson/SukuMissionSuccess.jsx"),/scene \?\? <NumberFinaleScene/);
 assert.match(read("src/components/admin/NumberChapterReview.jsx"),/compare.*RambutanMissionOutcome/);
});
test("counting, estimation and pattern outcomes preserve reviewed evidence",()=>{
 assert.equal(ANGGARAN_STORY.target,16);
 assert.match(CHAPTER_FINALE_ART.estimate[3],/15.*16 penutup/);
 assert.deepEqual(patternQuestions.find(q=>q.id==="guided-step").terms,[22,24,26,28,30]);
 assert.match(CHAPTER_FINALE_ART.twenty[3],/10 guli dan 3.*13/);
 assert.match(CHAPTER_FINALE_ART.hundred[3],/3 dulang.*6 benih.*36/);
 assert.match(CHAPTER_FINALE_ART.round[3],/27.*30.*20/);
 assert.match(CHAPTER_FINALE_ART.solve[3],/4 benih.*24/);
});
test("generator preserves a reviewable visual outcome and separates pupil and teacher entry paths",()=>{
 const prompt=read("src/services/aiContentFiller.js");
 assert.match(prompt,/"mission_outcome": \{/);
 assert.match(prompt,/content.mission_outcome =/);
 assert.match(prompt,/jangan guna semula ilustrasi pembukaan/);
 const admin=read("src/components/admin/NumberChapterReview.jsx");
 assert.match(admin,/Contoh untuk semakan guru. Murid melihatnya selepas latihan teras/);
});
test("Kenali Sifar saves the five core answers before starting optional bonus",()=>{
 const ui=read("src/components/lesson/KenaliSifarJourney.jsx");
 const finish=ui.slice(ui.indexOf("  const finish = async (leave"),ui.indexOf("  const showRound ="));
 assert.ok(finish.indexOf("await onLessonComplete")<finish.indexOf('if (enterBonus) { showRound("practice")'));
 assert.match(finish,/if \(!savedCoreRef.current\)/);
 assert.match(ui,/onBonus=.*finish\(false,true\)/);
});
