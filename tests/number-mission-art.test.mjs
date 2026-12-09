import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { NUMBER_MISSION_SUCCESS } from "../base44/shared/numberMissionSuccess.mjs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("compare closure uses distinct artwork and an exact five-pair and three-leftover diagram",()=>{
 const art=read("src/components/lesson/RambutanMissionOutcome.jsx");
 assert.match(art,/const PAIRS=5;/);
 assert.match(art,/const AINA=8;/);
 assert.match(art,/const ADAM=5;/);
 assert.match(art,/length:PAIRS[\s\S]*data-rambutan-pair[\s\S]*<Rambutan\/>[\s\S]*<Rambutan\/>/);
 assert.match(art,/length:AINA-PAIRS[\s\S]*data-rambutan-leftover/);
 assert.match(NUMBER_MISSION_SUCCESS.compare.speech,/tiga rambutan tanpa pasangan/);
});
test("the illustration is restricted to Banyak dan Sedikit and shown only after core questions",()=>{
 const chapter=read("src/components/admin/NumberChapterReview.jsx");
 assert.match(chapter,/const endingScene=comparison\?<RambutanMissionOutcome art=\{rambutanFinishArt\}/);
 assert.match(chapter,/rambutanFinishArt=.*banyak-dan-sedikit-penutup\.webp/);
 assert.match(chapter,/done\?<SukuMissionSuccess[^>]+scene=\{endingScene\}/);
 assert.match(chapter,/offer\?<SukuMissionSuccess[^>]+scene=\{endingScene\}/);
 assert.match(chapter,/if\(index===4\)\{setOffer\(true\);return;/);
});
