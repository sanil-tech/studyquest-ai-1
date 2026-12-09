import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("Kenali Bundar uses a distinct resolved scene with exact even ticks and both distances",()=>{
 const s=read("src/components/lesson/BundarMissionOutcome.jsx");
 assert.match(s,/START=20, STOP=27, END=30, STEP=120/);
 assert.match(s,/data-round-tick=\{n\}/);
 assert.match(s,/7 langkah/); assert.match(s,/3 langkah/);
 const chapter=read("src/components/admin/NumberChapterReview.jsx");
 assert.match(chapter,/const bundarEndArt=.*kenali-bundar-penutup-haris-stesen-30\.webp/);
 assert.match(chapter,/const bundarStory=.*kenali-bundar-haris-suku-dua-stesen\.png/);
 assert.match(chapter,/endingScene=.*BundarMissionOutcome/);
});