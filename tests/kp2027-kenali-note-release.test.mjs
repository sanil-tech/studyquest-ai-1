import test from "node:test";
import assert from "node:assert/strict";
import {MISSION, tenCountStep, practiceOptions} from "../src/lib/kp2027Chapter1.js";
import { canOpenKp2027Kenali } from "../src/lib/kp2027KenaliRoute.mjs";
test("Kenali 1–9 matches counts, names and nine writing cards",()=>{
  assert.deepEqual(MISSION.cpa.map(x=>x.count),[3,6,9]);
  assert.equal(MISSION.words.length,10);
  assert.deepEqual(MISSION.writingPractice.map(x=>x.number),[1,2,3,4,5,6,7,8,9]);
  assert.deepEqual(tenCountStep([0],0,3,true),[0]);
  assert(!practiceOptions(9).includes("10"));
});
test("learner access uses the existing verified student record",()=>{
  const data={success:true,user:{id:"qa",education_level:"Tahun 1"}};
  assert.equal(canOpenKp2027Kenali("qa",data),true);
  assert.equal(canOpenKp2027Kenali("other",data),false);
  assert.equal(canOpenKp2027Kenali("qa",{...data,success:false}),false);
  assert.equal(canOpenKp2027Kenali("qa",{...data,user:{...data.user,education_level:"Tahun 2"}}),false);
});

import {readFileSync} from "node:fs";
import {KP2027_KENALI_SLOT,isKp2027KenaliSlot,KSSR_KENALI_TEN_ID} from "../src/lib/kp2027KenaliRoute.mjs";
import {islandMissionAction} from "../src/lib/adventureIslandMaps.mjs";
import {NUMBER_PRODUCTION_TOPIC} from "../base44/shared/reviewedNumberRelease.mjs";
import {ADD_SUB_SUBJECT} from "../base44/shared/reviewedAddSubRelease.mjs";
const source=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
test("KP2027 uses the original published mission's URL and card identity",()=>{
  assert.equal(KP2027_KENALI_SLOT,islandMissionAction(ADD_SUB_SUBJECT,NUMBER_PRODUCTION_TOPIC,KSSR_KENALI_TEN_ID,"new","number").to);
  assert.equal(isKp2027KenaliSlot(KSSR_KENALI_TEN_ID,NUMBER_PRODUCTION_TOPIC),true);
  assert.equal(isKp2027KenaliSlot(KSSR_KENALI_TEN_ID,"not-numbers"),false);
  assert.equal(isKp2027KenaliSlot("neighbor",NUMBER_PRODUCTION_TOPIC),false);
  assert.match(source("src/App.jsx"),/kenali-1-9" element={<Navigate to={KP2027_KENALI_SLOT} replace/);
  assert.match(source("src/components/student/NumberAdventureTrail.jsx"),/name:kp2027\?KP2027_KENALI_TITLE:sifar\?SIFAR_SEPULUH_TITLE:s\.name/);
  assert.match(source("src/pages/LessonPage.jsx"),/!isPreviewMode && isKenaliTenPackage && isKp2027KenaliSlot/);
});
test("reuses the original Jejak Suku and voice controls without a second lesson shell",()=>{
  for(const file of ["src/pages/Kp2027KenaliSembilanPage.jsx","src/components/lesson/KenaliTenJourney.jsx"])
    assert.match(source(file),/return <NumberMissionFrame /);
  const frame=source("src/components/lesson/NumberMissionFrame.jsx");
  assert.match(frame,/<SukuTrail /);
  assert.match(frame,/<SukuVoiceToggle /);
  assert.doesNotMatch(source("src/pages/Kp2027KenaliSembilanPage.jsx"),/<main |processReward|completeKenaliTenPractice/);
});

test("Teroka gives a balanced count layout and a contrasting regroup without changing the count",()=>{
  const lesson=source("src/pages/Kp2027KenaliSembilanPage.jsx");
  assert.match(lesson,/<Kp2027ActivityCard kind="teroka"/);
  assert.match(lesson,/rearranged\?"max-w-44 grid-cols-2":"max-w-64 grid-cols-3"/);
  assert.match(lesson,/<Marbles teroka count=\{count\} marks=\{marks\}/);
  assert.match(lesson,/const next=ordered && i===marks.length/);
  assert.match(lesson,/const complete=marked===count/);
  let counted=[];
  for(let i=0;i<6;i++){
    assert.equal(tenCountStep(counted,(i+1)%6,6,true),counted);
    counted=tenCountStep(counted,i,6,true);
  }
  assert.deepEqual(counted,[0,1,2,3,4,5]);
});

test("lesson cards share a single responsive shell without changing answers or audio gates",()=>{
  const lesson=source("src/pages/Kp2027KenaliSembilanPage.jsx");
  const shell=source("src/components/Kp2027ActivityCard.jsx");
  assert.match(shell,/data-kp-activity-card=\{kind\} aria-labelledby=\{titleId\}/);
  assert.match(shell,/flex flex-wrap items-start/);
  for (const name of ["misi","teroka","cuba","tulis","pengukuhan","pilihan"])
    assert.ok(lesson.includes('kind="'+name+'"'),name);
  assert.match(lesson,/<Kp2027RecallCard[\s\S]+Ke Pengukuhan[\s\S]+<\/Kp2027RecallCard>/);
  assert.match(lesson,/locked=speaking\|\|pending/);
  assert.match(lesson,/\{choice!==null&&<p role="status"/);
  assert.match(lesson,/\{correctChoice\(q,choice\)&&<button/);
  assert.match(lesson,/\{choice===pcorrect&&<button/);
});
