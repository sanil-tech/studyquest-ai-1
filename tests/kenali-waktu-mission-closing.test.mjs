import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {KENALI_WAKTU_DRAFT as draft} from "../src/data/kssr/kenaliWaktuDraft.mjs";
import {KENALI_WAKTU_MISSION,KENALI_WAKTU_CLOSING_TEXT,KENALI_WAKTU_CLOSING_CLIP} from "../src/lib/kenaliWaktuOpening.mjs";

test("Kenali Waktu answers its opening meal question in a matching closing take",()=>{
 assert.match(KENALI_WAKTU_MISSION,/Bilakah Suku makan bersama Kawan Ketam\?/u);
 assert.equal(KENALI_WAKTU_CLOSING_TEXT,"Syabas! Jadual Suku sudah tersusun. Dalam cerita ini, Suku makan bersama Kawan Ketam pada waktu tengah hari. Matahari tinggi di langit. Terima kasih kerana membantu!");
 assert.equal(draft.celebrationMessage,KENALI_WAKTU_CLOSING_TEXT);
 assert.equal(draft.story.sukuJourney.clips.closing,KENALI_WAKTU_CLOSING_CLIP);
 assert.match(KENALI_WAKTU_CLOSING_CLIP,/^https:\/\/media\.base44\.com\/files\/public\//u);
 const ui=readFileSync('src/components/lesson/ReviewedStudioJourney.jsx','utf8');
 assert.match(ui,/closesMealMission=!clockLesson&&media\.completionMode===KENALI_WAKTU_COMPLETION/u);
 assert.match(ui,/closesMealMission&&clip==="closing"\?KENALI_WAKTU_CLOSING_CLIP/u);
 assert.match(ui,/<strong>\{KENALI_WAKTU_CLOSING_ANSWER\}<\/strong>/u);
});
