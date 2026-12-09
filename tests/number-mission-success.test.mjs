import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { NUMBER_REVIEW } from "../src/lib/numberChapterReview.mjs";
import { NUMBER_MISSION_SUCCESS, savedMissionSuccessUrl, MISSION_SUCCESS_CLIP } from "../base44/shared/numberMissionSuccess.mjs";
const read=file=>readFileSync(new URL("../"+file,import.meta.url),"utf8");
test("all 15 number missions have separate story callbacks and a single learner objective",()=>{
 const subjects=Object.values(NUMBER_REVIEW).map(e=>e.mission||e.id).sort();
 assert.equal(subjects.length,15);
 assert.deepEqual(Object.keys(NUMBER_MISSION_SUCCESS).sort(),subjects);
 assert.match(NUMBER_MISSION_SUCCESS.compare.speech,/Tiga rambutan Aina tiada pasangan/);
 assert.match(NUMBER_MISSION_SUCCESS.round.speech,/Dua puluh tujuh.*tiga puluh/);
 assert.equal(new Set(Object.values(NUMBER_MISSION_SUCCESS).map(c=>c.speech)).size,15);
 for(const item of Object.values(NUMBER_MISSION_SUCCESS)){
  assert.ok(item.mission&&item.speech.length<=200);
  assert.match(item.speech,/^(Bagus,|Syabas[!,])/);
  assert.match(item.speech,/Terima kasih kerana bantu /);
  assert.match(item.speech,/Jumpa lagi di misi seterusnya[.!]$/);
  assert.match(item.skill,/^Saya boleh /);
  assert.ok(item.recap && item.recap.length <= 115);
  assert.doesNotMatch(item.recap,/saya boleh|cuba sebut|\?/i);
  assert.doesNotMatch(item.speech,/saya suku|saya boleh|syiling|mata pengalaman/i);
 }
});
test("only a stored matching Leda clip can play, with no external voice fallback",()=>{
 const clip={url:"https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/success.mp3",voice:"Leda",script:NUMBER_MISSION_SUCCESS.compare.speech};
 const playback=clip=>savedMissionSuccessUrl("compare",{[MISSION_SUCCESS_CLIP]:clip});
 assert.equal(playback(clip),clip.url);
 for(const altered of [{script:"Lihat rambutan di atas meja. Tiga rambutan Aina tiada pasangan. Jadi, Aina ada lebih banyak rambutan."},{script:"Salam!"},{voice:"Another"},{url:"https://example.com/a.mp3"},{url:"http://media.base44.com/a.mp3"}])assert.equal(playback({...clip,...altered}),"");
 assert.equal(savedMissionSuccessUrl("compare",null),"");
 const app="6a3f271e41dc4ee0d0d5abdf";
 const direct="https://base44.app/api/apps/"+app+"/files/mp/public/"+app+"/ending.wav";
 assert.equal(playback({...clip,url:direct}),direct);
 assert.equal(playback({...clip,url:direct.replace("/apps/"+app,"/apps/another-app")}),"");
 assert.equal(playback({...clip,url:direct.replace("base44.app","base44.app:9443")}),"");
 assert.equal(playback({...clip,url:direct.replace("/public/"+app,"/private/"+app)}),"");
});
test("four published viewers and eight draft renderers use the same finish card, with bonus after the fifth question",()=>{
 const files={
  "src/components/admin/NumberChapterReview.jsx":"offer?",
  "src/components/admin/NumberBatchReview.jsx":"idx===5&&!bonus?",
  "src/components/lesson/KenaliSifarJourney.jsx":'results.core !== undefined && <SukuMissionSuccess',
  "src/components/lesson/KenaliTenJourney.jsx":"finished||result?<SukuMissionSuccess",
  "src/components/lesson/KenaliTwentyJourney.jsx":"index===5&&!revealed?<SukuMissionSuccess",
  "src/components/lesson/TulisTwentyJourney.jsx":"index===5&&!bonus?<><SukuMissionSuccess",
  "src/components/lesson/KenaliHundredJourney.jsx":"index===5&&!optional?",
  "src/components/lesson/KenaliAnggaranDraftPreview.jsx":"stage===6&&finalDone&&<SukuMissionSuccess",
  "src/components/lesson/PlaceValueMissionPreview.jsx":"!activeQuestion?<SukuMissionSuccess",
  "src/components/lesson/PolaNomborDraftPreview.jsx":"onBonus={()=>{setBonus(true);setIndex(0);}}",
  "src/components/lesson/SusunanNomborPreview.jsx":"step===5&&<SukuMissionSuccess",
  "src/components/lesson/LebihKurangJourney.jsx":"index===5&&!bonus?<SukuMissionSuccess"
 };
 for(const [file,gate] of Object.entries(files)){
  const source=read(file);
  assert.ok(source.includes(gate),file+" closure gate");
  assert.match(source,/<SukuMissionSuccess/);
  assert.match(source,/onMap=/);
  assert.match(source,/onBonus=/);
 }
});

test("all 15 recap statements are distinct and visually separate from the celebration",()=>{
 const source=read("src/components/lesson/SukuMissionSuccess.jsx");
 assert.equal(new Set(Object.values(NUMBER_MISSION_SUCCESS).map(c=>c.recap)).size,15);
 assert.match(NUMBER_MISSION_SUCCESS.place.recap,/4.*puluh.*40.*6.*sa.*6/);
 assert.match(NUMBER_MISSION_SUCCESS.combine.recap,/2 dan 4.*6.*3 dan 3/);
 assert.match(source,/data-mission-hero[\s\S]*?<\/div>\s*<\/div>\s*<aside data-mission-recap[\s\S]*?Saya belajar[\s\S]*?copy.recap[\s\S]*?<\/aside>[\s\S]*?Kembali ke peta/);
 assert.doesNotMatch(source,/Cuba sebut|copy.skill/);
});
