import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
const journey=readFileSync(new URL("../src/components/lesson/KenaliTenJourney.jsx", import.meta.url), "utf8");
test("misi menggunakan arahan Suku; objektif tidak diambil dari kad pembukaan",()=>{
 const opening=journey.slice(journey.indexOf('Misi Suku Penyu'),journey.indexOf('Misi Suku Penyu')+550);
 assert.match(opening, /TEN_COPY\.mission/);
 assert.doesNotMatch(opening, /Saya boleh|LEARNING_OBJECTIVE/);
 assert.match(journey, /NumberMissionPraise mission="ten"/);
});
test("peta Kenali Sifar kekal sebagai identiti Kenali 1 hingga 10",()=>{
 assert.match(journey, /<NumberMissionFrame [^>]*trailStage=\{stage\}/);
 const frame=readFileSync(new URL("../src/components/lesson/NumberMissionFrame.jsx", import.meta.url),"utf8");
 assert.match(frame, /<SukuTrail stage=\{trailStage\} furthest=\{trailStage\}/);
 for (const label of ["Ke Teroka","Ke Cuba","Ke Ingat","Ke Pengukuhan"]) assert.ok(journey.includes(label));
 assert.match(journey, /if\(teaching && countHold\.current\) return/);
});
test("jawapan pada kad imbas hanya dibuka dengan kawalan berasingan",()=>{
 assert.match(journey, /Lihat gambar semula.*Semak jumlah/);
 assert.doesNotMatch(journey, /Ketik kad untuk semak|Pusing kad untuk lihat jawapan/);
});
