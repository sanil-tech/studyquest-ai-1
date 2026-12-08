import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
const journey=readFileSync(new URL("../src/components/lesson/KenaliTwentyJourney.jsx", import.meta.url), "utf8");
test("misi menggunakan arahan Suku; objektif tidak diambil dari kad pembukaan",()=>{
 const opening=journey.slice(journey.indexOf('Misi Suku Penyu'),journey.indexOf('Misi Suku Penyu')+550);
 assert.match(opening, /TWENTY_MISSION_DISPLAY/);
 assert.doesNotMatch(opening, /Saya boleh|LEARNING_OBJECTIVE/);
 assert.match(journey, /LEARNING_OBJECTIVE/);
});
test("jawapan pada kad imbas hanya dibuka dengan kawalan berasingan",()=>{
 assert.match(journey, /Lihat gambar semula.*Semak jumlah/);
 assert.doesNotMatch(journey, /Ketik kad untuk semak|Pusing kad untuk lihat jawapan/);
});
