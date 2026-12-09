import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { NUMBER_MISSION_SUCCESS } from "../base44/shared/numberMissionSuccess.mjs";
import { RAMBUTAN_TABLE } from "../base44/shared/rambutanOutcome.mjs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("tabletop artwork has 5 aligned pairs, 8 fruit in Aina’s row and 5 in Adam’s",()=>{
 const {aina,adam,columns,pairs,remaining}=RAMBUTAN_TABLE;
 assert.equal(aina,8);assert.equal(adam,5);
 assert.equal(pairs.length,5);assert.equal(remaining.length,3);
 assert.deepEqual(columns,[...pairs,...remaining]);
 assert.equal(new Set(columns.map(c=>c.x)).size,8);
 const art=read("src/components/lesson/RambutanMissionOutcome.jsx");
 assert.match(art,/pairs.map[\s\S]*data-rambutan-pair[\s\S]*y=\{664\}[\s\S]*y=\{856\}/);
 assert.match(art,/remaining.map[\s\S]*data-rambutan-leftover[\s\S]*y=\{664\}/);
 assert.match(NUMBER_MISSION_SUCCESS.compare.speech,/di atas meja. Tiga rambutan Aina tiada pasangan/);
});
test("the illustration is restricted to Banyak dan Sedikit and shown only after core questions",()=>{
 const chapter=read("src/components/admin/NumberChapterReview.jsx");
 assert.match(chapter,/const endingScene=comparison\?<RambutanMissionOutcome art=\{rambutanFinishArt\}/);
 assert.match(chapter,/rambutanFinishArt=.*banyak-sedikit-penutup-padanan-meja\.webp/);
 assert.match(chapter,/done\?<SukuMissionSuccess[^>]+scene=\{endingScene\}/);
 assert.match(chapter,/offer\?\(!comparison&&!roundSolved\?<BundarMissionDrive[\s\S]*?<SukuMissionSuccess[^>]+scene=\{endingScene\}/);
 assert.match(chapter,/if\(index===4\)\{setOffer\(true\);return;/);
});