import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {nextCount,revealCount,practice,practiceTransfer,practiceHints,reinforcement,sifarPracticeClip,sifarSukuDialogue,groupingBeats} from "../src/lib/kp2027SifarSepuluh.mjs";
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
   assert.equal(q.answer,q.place?[q.place.puluh,q.place.sa].join(":"):q.count??q.digit);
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
test("sapaan uses one full-width story image with no overlaid digits or added cards",()=>{
 const page=read("src/pages/Kp2027SifarSepuluhPage.jsx");
 const sapaan=page.split('{stage===0&&')[1].split('{stage===1&&')[0];
 assert.match(sapaan,/src=\{sifarSepuluhSukuArt\}/);
 assert.match(sapaan,/data-sq-sapaan-art className="block h-auto w-full /);
 assert.match(sapaan,/angka 0 pada bekas kosong dan angka 10/);
 assert.equal((sapaan.match(/<img /g)||[]).length,1);
 assert.equal((sapaan.match(/<button /g)||[]).length,1);
 assert.doesNotMatch(sapaan,/<figure|<span|data-sq-number-illustration/);
 assert.match(sapaan,/Mula<\/button>/);
});
test("mission shows the actual scene before opening; no legacy marbles or duplicate box cards",()=>{
 const page=read("src/pages/Kp2027SifarSepuluhPage.jsx");
 const mission=page.split('{stage===1&&')[1].split('{stage===2&&')[0];
 assert.match(mission,/data-sq-mystery-opening/);
 assert.match(mission,/src=\{mysteryStoryArt\} alt="Aina melihat bekas bintang\. Adam menunjuk ke bekas bulan\. Kedua-duanya tertutup\."/);
 assert.doesNotMatch(mission,/MISSION\.art\.story|Kp2027MissionStory|<Package|<Tokens|NumberLabel/);
 assert.match(mission,/Jom buka bekas/);
});
test("lesson reveals an empty tray only after opening and keeps result cues out of exercises",()=>{
 const page=read("src/pages/Kp2027SifarSepuluhPage.jsx");
 const chest=read("src/components/Kp2027MysteryChest.jsx");
 assert.match(chest,/useState\("closed"\)/);
 assert.match(chest,/state==="open"\?children:/);
 assert.match(chest,/origin-top/);
 assert.match(chest,/rotateX\(-110deg\)/);
 assert.match(chest,/prefers-reduced-motion: reduce/);
 assert.match(page,/onOpened=\{\(\)=>\{\s*setShown\(true\);[\s\S]*?story-aina-look[\s\S]*?story-adam-look/);
 assert.match(chest,/data-sq-empty-chest/);
 assert.match(page,/<Question key=\{q.id\}/);
 assert.match(page,/old.includes\(i\)\?old:old.concat\(i\)/);
 assert.match(page,/data-sq-mission-results/);
 assert.doesNotMatch(page,/onClick=\{\(\)=>advance\(1,"mission"\)\}/);
 assert.match(page,/onLoad=\{startGreeting\}/);
 assert.match(page,/motion-safe:animate-pulse/);
});
test("the writing card for 10 models both digits and plays the verified writing clip",()=>{
 const page=read("src/pages/Kp2027SifarSepuluhPage.jsx");
 const guide=read("src/components/Kp2027DigitGuide.jsx");
 assert.match(page,/advance\(4,"write-0"\)/);
 assert.match(page,/nextCard\("write-10"\)/);
 assert.match(page,/<DigitGuide key=\{step\} n=\{step===0\?0:10\}/);
 assert.match(guide,/const tenStrokes=\[\s+paperStrokes\[1\]\[0\]/);
 assert.match(guide,/n===10\?tenStrokes:paperStrokes\[n\]/);
 assert.match(guide,/prefers-reduced-motion: reduce/);
});
test("Teroka crops the actual Misi illustration for both boxes and their moving lids",()=>{
 const page=read("src/pages/Kp2027SifarSepuluhPage.jsx");
 const chest=read("src/components/Kp2027MysteryChest.jsx");
 assert.match(page,/<Kp2027MysteryChest key=\{step\} storySrc=\{mysteryStoryArt\}/);
 assert.match(chest,/star:\{x:463,y:588/);
 assert.match(chest,/moon:\{x:861,y:588/);
 assert.match(chest,/<image href=\{src\} width=\{1672\} height=\{941\}/);
 assert.match(chest,/segment="lid"/);
 assert.match(chest,/segment="front"/);
 assert.match(chest,/data-sq-closed-box[\s\S]*?<StoryCrop src=\{storySrc\} crop=\{crop\}/);
});
test("Aina's empty reveal is a real illustrated closeup with an optional camera move",()=>{
 const page=read("src/pages/Kp2027SifarSepuluhPage.jsx");
 const chest=read("src/components/Kp2027MysteryChest.jsx");
 assert.match(page,/emptyShotSrc=\{step===0\?ainaEmptyShot:adamOpenShot\}/);
 assert.match(chest,/<img data-sq-empty-chest=\{state==="open"&&!isAdam\?"true":undefined\}/);
 assert.match(chest,/sqAinaLift/);
 assert.match(chest,/@keyframes sqAinaPushIn/);
 assert.match(chest,/animationName==="sqAinaPushIn"/);
 assert.match(chest,/prefers-reduced-motion:reduce/);
 assert.doesNotMatch(page,/data-sq-empty-chest role="img"/);
});
test("Adam counts actual guli within the open peti, not a second opaque tray",()=>{
 const page=read("src/pages/Kp2027SifarSepuluhPage.jsx");
 const chest=read("src/components/Kp2027MysteryChest.jsx");
 assert.match(page,/ainaEmptyShot:adamOpenShot/);
 assert.match(chest,/state==="open"&&isAdam&&!failed&&<div className="sq-adam-count" data-sq-adam-count/);
 assert.match(page,/<Tokens count=\{10\} chest guided marks=\{marks\}/);
 assert.match(page,/chest\?"grid h-full w-full grid-cols-5 grid-rows-2"/);
});
test("concrete task precedes digital exploration without giving away the story",()=>{
 const page=read("src/pages/Kp2027SifarSepuluhPage.jsx");
 const mission=page.split('{stage===1&&')[1].split('{stage===2&&')[0];
 assert.match(mission,/<RealObjectsPrompt[\s\S]*?\/>[\s\S]*advance\(2,/);
 assert.match(page,/Ambil dua bekas dan sepuluh pensel/);
});
test("only the finished count enables grouping; 10 is one ten with no loose ones",()=>{
 const page=read("src/pages/Kp2027SifarSepuluhPage.jsx");
 assert.match(page,/\{result!==null&&[\s\S]*?<TenGrouping grouped=/);
 assert.match(page,/\(step===0\|\|grouped\)&&/);
 assert.match(page,/Rumah Puluh[\s\S]*Rumah Sa[\s\S]*data-sq-puluh[\s\S]*data-sq-sa[\s\S]*1 puluh[\s\S]*0 sa/);
 assert.match(page,/data-sq-number-line/);
});
test("independent writing does not show the model and reasoning follows scored practice",()=>{
 const page=read("src/pages/Kp2027SifarSepuluhPage.jsx");
 assert.match(page,/hideWriting\?<Tokens[\s\S]*?:<DigitGuide/);
 assert.match(page,/stage===4&&hideWriting/);
 assert.match(page,/step===reinforcement.length-1\?openReason\(0\):nextCard\(\)/);
 assert.match(page,/Susun sepuluh pensel dengan dua cara/);
});

test("zero practice does not play the misleading counting instruction",()=>{
 assert.equal(sifarPracticeClip(practice[0]),undefined);
 assert.equal(sifarPracticeClip(practice[1]),"practice");
});
test("Pengukuhan transfers zero and ten without assessing numbers above ten",()=>{
 const q2=reinforcement.find(q=>q.id==="q2");
 assert.equal(q2.layout,"scattered");
 const q6=reinforcement.at(-1);
 assert.deepEqual(q6.place,{puluh:1,sa:0});
 assert.ok(q6.options.every(o=>{const [t,u]=o.split(":").map(Number);return 10*t+u<=10;}));
});
test("tenth loose marble waits outside the Sa house and all ten travel together",()=>{
 const page=read("src/pages/Kp2027SifarSepuluhPage.jsx");
 assert.match(page,/length:9[\s\S]*data-sq-front/);
 assert.match(page,/data-sq-marble-home=\{packet\?\(inTen\?"puluh":"front"\):i===9\?"front":"sa"\}/);
 assert.match(page,/Jumlahnya masih <strong>10 guli/);
 assert.doesNotMatch(page,/10 guli di Rumah Sa/);
});
test("the same grouping skill is taught with marbles and transferred to pencils",()=>{
 const guided=practice.find(q=>q.place);
 const transfer=reinforcement.find(q=>q.place);
 assert.equal(guided.object,"guli");
 assert.deepEqual(guided.place,transfer.place);
 assert.equal(guided.answer,transfer.answer);
 assert.equal(sifarPracticeClip(guided),undefined);
 assert.notDeepEqual(guided.options,transfer.options);
});
test("movement is held before separate, ordered numeral focus cues",()=>{
 assert.equal(groupingBeats.gather.next,"travel");
 assert.ok(groupingBeats.travel.ms>=1500);
 assert.equal(groupingBeats.travel.next,"focus-ten");
 assert.equal(groupingBeats["focus-ten"].next,"focus-zero");
 assert.equal(groupingBeats["focus-zero"].next,"done");
 const page=read("src/pages/Kp2027SifarSepuluhPage.jsx");
 assert.match(page,/!visualDone\|\|!voiceDone/);
 assert.match(page,/onComplete:onSettled,onFailure:onSettled/);
});

test("Cuba has a distinct transfer example for each guided misconception",()=>{
 assert.equal(practiceTransfer.length,practice.length);
 for(const [i,q] of practice.entries()){
   const fresh=practiceTransfer[i];
   assert.ok(practiceHints[q.id]);
   assert.notEqual(fresh.id,q.id);
   assert.notEqual(fresh.object,q.object);
   assert.equal(fresh.answer,q.answer);
   assert.equal(fresh.options.filter(x=>x===fresh.answer).length,1);
   assert.ok(!practiceHints[fresh.id]);
   assert.equal(sifarPracticeClip(fresh),undefined);
 }
});
test("physical task is visible and presents one action at a time",()=>{
 const page=read("src/pages/Kp2027SifarSepuluhPage.jsx");
 assert.match(page,/data-sq-tabletop=\{task.id\}/);
 assert.match(page,/\{task.text\}/);
 assert.match(page,/Tiada bahan\? Teruskan buka bekas/);
 assert.match(page,/needsPractice&&!transfer\?"Cuba contoh lain"/);
});

test("Suku asks before revealing the result and waits for pupil action",()=>{
 assert.match(sifarSukuDialogue.ainaLook,/nampak guli tak/);
 assert.match(sifarSukuDialogue.adamLook,/berapa biji agaknya/);
 assert.doesNotMatch(sifarSukuDialogue.adamLook,/sepuluh|10/);
 const page=read("src/pages/Kp2027SifarSepuluhPage.jsx");
 assert.match(page,/step===0\?observedZero:shown/);
 assert.match(page,/data-sq-observe-zero[\s\S]*setObservedZero\(true\)/);
 assert.match(page,/shown&&step===1&&marks<10&&<SukuSays>/);
});

test("Suku names each peti and its lid outline appears only while it is closed",()=>{
 assert.match(sifarSukuDialogue.openAina,/peti Aina/);
 assert.match(sifarSukuDialogue.openAdam,/peti Adam/);
 assert.match(sifarSukuDialogue.openAdam,/Ketik penutup/);
 const chest=read("src/components/Kp2027MysteryChest.jsx");
 assert.match(chest,/state==="closed"&&<svg data-sq-lid-cue/);
 assert.match(chest,/<path d=\{crop.lid\} fill="none"/);
});


test("question tracks read choices in displayed order, without varying by the correct answer",async()=>{
 const {replaceVoiceScripts,questionCueTracks,feedbackCue}=await import("../src/lib/kp2027SifarSepuluhVoicePlan.mjs");
 for(const q of [...practice,...practiceTransfer,...reinforcement]){
   const tracks=questionCueTracks(q);
   assert.equal(tracks[0].key,q.id+"-ask");
   assert.deepEqual(tracks.slice(2).map(t=>t.option),[0,1,2]);
   assert.deepEqual(tracks,questionCueTracks({...q,answer:null}));
   for(const t of tracks)assert.ok(t.key.startsWith("number-")||replaceVoiceScripts[t.key],t.key);
   assert.ok(replaceVoiceScripts[feedbackCue(q,q.answer)]);
 }
});
test("the grouping question distinguishes inside and outside without labelling the answer",()=>{
 const page=read("src/pages/Kp2027SifarSepuluhPage.jsx");
 const diagram=page.split("function PackedObjects(")[1].split("function Question(")[0];
 assert.match(diagram,/data-sq-packed-inner/);
 assert.match(diagram,/data-sq-packed-outside/);
 assert.doesNotMatch(diagram,/Satu kumpulan|Satu ikat|sepuluh/);
 assert.match(page,/data-sq-voice-focus/);
});

test("every required pre-recorded script is installed with the expected voice",async()=>{
 const {replaceVoiceScripts}=await import("../src/lib/kp2027SifarSepuluhVoicePlan.mjs");
 const {recordedSifarVoice}=await import("../src/lib/kp2027SifarSepuluhRecorded.mjs");
 for(const [key,script] of Object.entries(replaceVoiceScripts)){
   assert.equal(recordedSifarVoice[key]?.script,script,key);
   assert.equal(recordedSifarVoice[key]?.voice,"Leda",key);
   assert.match(recordedSifarVoice[key]?.url,/^https:/,key);
 }
 assert.equal(recordedSifarVoice["group-travel"].durationMs,4360);
});
test("correct and incorrect grouping feedback can be replayed without replaying the question",async()=>{
 const {feedbackCue}=await import("../src/lib/kp2027SifarSepuluhVoicePlan.mjs");
 const {recordedSifarVoice}=await import("../src/lib/kp2027SifarSepuluhRecorded.mjs");
 const grouping=practice.find(q=>q.place);
 assert.equal(feedbackCue(grouping,grouping.answer,{guided:true}),"feedback-place");
 assert.equal(feedbackCue(grouping,"0:1",{guided:true}),"p-place-hint");
 assert.equal(feedbackCue(reinforcement.at(-1),"0:1"),"feedback-retry");
 for(const key of ["feedback-place","p-place-hint","feedback-retry"])assert.ok(recordedSifarVoice[key].url);
 const page=read("src/pages/Kp2027SifarSepuluhPage.jsx");
 assert.match(page,/data-sq-feedback-audio/);
 assert.match(page,/listen\(chosenFeedback,true\)/);
 assert.match(page,/Dengar soalan/);
});
test("Pengukuhan 4 and 5 use ordinal names for all three boxes",async()=>{
 const {questionCueTracks}=await import("../src/lib/kp2027SifarSepuluhVoicePlan.mjs");
 const {recordedSifarVoice}=await import("../src/lib/kp2027SifarSepuluhRecorded.mjs");
 for(const id of ["q4","q5"]){
   const tracks=questionCueTracks(reinforcement.find(q=>q.id===id));
   assert.deepEqual(tracks.slice(2).map(({key})=>recordedSifarVoice[key].script),["Kotak pertama.","Kotak kedua.","Kotak ketiga."]);
   assert.deepEqual(tracks.slice(2).map(({option})=>option),[0,1,2]);
   assert.deepEqual(tracks.slice(2).map(({key})=>recordedSifarVoice[key].playbackRate),[.94,.94,.94]);
 }
 const page=read("src/pages/Kp2027SifarSepuluhPage.jsx");
 assert.match(page,/pictureOptionLabels\[i\]/);
 assert.match(page,/<Tokens boxed count=\{n\}/);
});

test("reasoning cards separate Aina and pencils and use independent audio with a quiet pause",async()=>{
 const page=read("src/pages/Kp2027SifarSepuluhPage.jsx");
 const {recordedSifarVoice}=await import("../src/lib/kp2027SifarSepuluhRecorded.mjs");
 assert.notEqual(recordedSifarVoice["reason-a"].url,recordedSifarVoice["reason-b"].url);
 assert.match(page,/data-sq-reasoning=\{isZero\?"zero":"pencils"\}/);
 assert.match(page,/listen\(index===0\?"reason-a":"reason-b"\)/);
 assert.match(page,/REASON_PAUSE_MS=1200/);
 assert.match(page,/disabled=\{speaking\|\|!ready\}/);
 assert.doesNotMatch(page,/\{key:"reason-a"\},\{key:"reason-b"\}/);
});
