import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import transfer from "../src/data/kssr/kenaliWaktuTransferCore.json" with {type:"json"};
import {KENALI_WAKTU_DRAFT as lesson} from "../src/data/kssr/kenaliWaktuDraft.mjs";

test("New contexts replace only the five core prompts; sequence remains tested in bonus",()=>{
 const core=lesson.questions.filter(q=>q.round==="core");
 const bonus=lesson.questions.filter(q=>q.round==="practice");
 assert.equal(core.length,5);
 assert.equal(bonus.length,5);
 assert.deepEqual(core.map(q=>q.assessed_visual.tiles),[[0],[1],[2],[3],[4,5]]);
 assert.deepEqual(core.map(q=>q.options[q.correct_index]),["Pagi","Tengah hari","Petang","Malam","Gambar B"]);
 assert.ok(core.every(q=>q.explanation&&!q.custom_image_url&&!q.stem.includes("Suku")));
 assert.ok(bonus.some(q=>q.stem.includes("Urutan waktu")));
 assert.match(lesson.story.sukuJourney.explore[0],/Suku bangun tidur/);
 assert.equal(transfer.tiles.length,6);
 assert.match(transfer.image,/^https:\/\/media\.base44\.com\/images\/public\//);
 assert.match(core[4].explanation,/langit makin cerah/i);
});

test("Pending narration never plays replaced question or old success feedback",()=>{
 const {clips}=lesson.story.sukuJourney;
 assert.deepEqual(Object.keys(clips).filter(k=>/^(?:soalan|betul)-[0-4](?:-|$)/.test(k)),[]);
 for(let i=5;i<10;i++)assert.ok(clips["soalan-"+i+"-stem"]&&clips["betul-"+i]);
 const renderer=readFileSync("src/components/lesson/ReviewedStudioJourney.jsx","utf8");
 const figures=readFileSync("src/components/lesson/KenaliWaktuAssessmentVisual.jsx","utf8");
 assert.match(renderer,/assessed_visual\?\.kind==="kenali-waktu-transfer-v1"/);
 assert.match(figures,/bg-no-repeat/);
 assert.match(figures,/backgroundSize:"200% 300%"/);
 assert.match(figures,/aria-label="Bandingkan gambar A dan B"/);
});
