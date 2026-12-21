import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {nextCount,revealCount,practice,reinforcement} from "../src/lib/kp2027SifarSepuluh.mjs";
import {isKp2027SifarSlot,KSSR_KENALI_SIFAR_ID,KSSR_KENALI_TEN_ID} from "../src/lib/kp2027KenaliRoute.mjs";
import {NUMBER_PRODUCTION_TOPIC} from "../base44/shared/reviewedNumberRelease.mjs";
import {paperStrokes} from "../src/lib/kp2027PaperStrokes.js";
const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
test("zero means no objects; ten requires ten distinct counts",()=>{
 assert.equal(revealCount(0,false,0),null);
 assert.equal(revealCount(0,true,0),0);
 let total=0;
 for(let i=0;i<10;i++){
  assert.equal(revealCount(1,false,total),null);
  assert.equal(nextCount(total,i+1),total);
  total=nextCount(total,i);
  assert.equal(nextCount(total,i),total);
 }
 assert.equal(total,10);
 assert.equal(revealCount(1,false,total),10);
 assert.equal(nextCount(total,10),10);
 assert.equal(paperStrokes[0].length,1);
});
test("all options have exactly one answer and transfer uses unfamiliar pencils",()=>{
 const bank=[...practice,...reinforcement];
 assert.equal(new Set(bank.map(q=>q.id)).size,bank.length);
 for(const q of bank){
   const options=q.options??q.pictures;
   assert.equal(new Set(options).size,options.length);
   assert.equal(options.filter(o=>o===q.answer).length,1);
   assert.equal(q.answer,q.count??q.digit);
 }
 assert.deepEqual(reinforcement.filter(q=>q.object==="pensel").map(q=>q.count),[0,10]);
 assert.deepEqual(reinforcement.filter(q=>q.pictures).map(q=>q.digit),[0,10]);
});
test("uses the original zero slot, does not enable awards, no answers on mission cards",()=>{
 assert.equal(isKp2027SifarSlot(KSSR_KENALI_SIFAR_ID,NUMBER_PRODUCTION_TOPIC),true);
 assert.equal(isKp2027SifarSlot(KSSR_KENALI_TEN_ID,NUMBER_PRODUCTION_TOPIC),false);
 assert.equal(isKp2027SifarSlot(KSSR_KENALI_SIFAR_ID,"other"),false);
 const page=read("src/pages/Kp2027SifarSepuluhPage.jsx");
 const mission=page.split('{stage===1&&')[1].split('{stage===2&&')[0];
 assert.match(mission,/Dua bekas misteri/);
 assert.match(mission,/Aina.*Adam/);
 assert.doesNotMatch(mission,/NumberLabel|kosong|sepuluh/);
 assert.doesNotMatch(page,/processReward|completeKenaliSifarPractice|speechSynthesis/);
 assert.match(read("src/pages/LessonPage.jsx"),/!isPreviewMode && isPublishedKenaliSifar && isKp2027SifarSlot/);
});
test("sapaan shows the full-width portrait and separate countable illustrations with existing narration",()=>{
 const page=read("src/pages/Kp2027SifarSepuluhPage.jsx");
 const sapaan=page.split('{stage===0&&')[1].split('{stage===1&&')[0];
 assert.match(sapaan,/data-sq-sapaan-art\s+className="block h-auto w-full"/);
 assert.match(sapaan,/\[\[0,"zero","Tiada guli"\],\[10,"total-10","Sepuluh biji guli"\]\]/);
 assert.match(sapaan,/length:10/);
 assert.match(sapaan,/n===10&&<img src={glassMarble}/);
 assert.match(sapaan,/onClick=\{\(\)=>listen\(key\)\}/);
 assert.match(sapaan,/\{!muted&&<button/);
 assert.match(sapaan,/Mula<\/button>/);
});
test("mission shows the actual scene before opening; no legacy marbles or duplicate box cards",()=>{
 const page=read("src/pages/Kp2027SifarSepuluhPage.jsx");
 const mission=page.split('{stage===1&&')[1].split('{stage===2&&')[0];
 assert.match(mission,/data-sq-mystery-opening/);
 assert.match(mission,/src=\{mysteryStoryArt\} alt="Aina dan Adam melihat dua bekas tertutup di atas meja\."/);
 assert.doesNotMatch(mission,/MISSION\.art\.story|Kp2027MissionStory|<Package|<Tokens|NumberLabel/);
 assert.match(mission,/Jom buka bekas/);
});
