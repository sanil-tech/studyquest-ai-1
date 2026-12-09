import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { NUMBER_BOOK_ART } from "../src/data/numberBookArt.mjs";
import { NUMBER_MISSION_SUCCESS } from "../base44/shared/numberMissionSuccess.mjs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("all thirteen previously diagram-only missions have distinct book illustrations",()=>{
 assert.deepEqual(Object.keys(NUMBER_BOOK_ART).sort(),Object.keys(NUMBER_MISSION_SUCCESS).filter(id=>!["compare","round"].includes(id)).sort());
 assert.equal(new Set(Object.values(NUMBER_BOOK_ART)).size,13);
 for(const [id,asset] of Object.entries(NUMBER_BOOK_ART)){
  assert.equal(new URL(asset).hostname,"media.base44.com");
  assert.ok(asset.endsWith("penutup-"+id+".webp"));
 }
});
test("precise solution stays in the illustration, and previously approved illustrations still win",()=>{
 const art=read("src/components/lesson/NumberFinaleScene.jsx");
 assert.match(art,/data-book-art=\{mission\} href=\{art\}[\s\S]*<Content mission=\{mission\}/);
 const chapter=read("src/components/admin/NumberChapterReview.jsx");
 assert.match(chapter,/const endingScene=comparison\?<RambutanMissionOutcome[^>]+>:<BundarMissionOutcome/);
 assert.match(chapter,/if\(index===4\)\{setOffer\(true\);return;/);
});
test("Painted solutions including Susunan Nombor do not get duplicate overlays",()=>{
 const scene=read("src/components/lesson/NumberFinaleScene.jsx");
 assert.match(scene,/!\(art && \["write","combine","twenty","writeTwenty","hundred","place","order","pattern","estimate"\]\.includes\(mission\)\) && <g/);
});
