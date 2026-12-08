import { test } from "node:test";
import assert from "node:assert/strict";
import { prepareTenLesson } from "../base44/shared/kenaliTenLearning.mjs";
import { TEN_IDENTITY } from "../base44/shared/studioSubtopicDraft.mjs";
import { tenAudioScripts, tenAudioPlan, tenCountClip, tenCountStep, tenQuestionPresentation } from "../base44/shared/kenaliTenAudio.mjs";

const input={metadata:TEN_IDENTITY,blocks:["STORY_HOOK","LEARNING_OBJECTIVE","CONCEPT_CPA","WORKED_EXAMPLE","INTERACTIVE_PRACTICE","KNOWLEDGE_CHECK","KEY_TAKEAWAY","MISSION_COMPLETE"].map(block_type=>({block_type}))};
test("guided counting preserves one guli per number and rejects a second touch",()=>{
  let marks=tenCountStep([],0,3,true);
  assert.deepEqual(marks,[0]);
  assert.equal(tenCountStep(marks,0,3,true),marks);
  assert.equal(tenCountStep(marks,2,3,true),marks);
  marks=tenCountStep(tenCountStep(marks,1,3,true),2,3,true);
  assert.deepEqual(marks,[0,1,2]);
  assert.deepEqual(tenCountStep([],3,5,false),[3]);
});
test("Leda quiz reads options unless reading digits would solve the question",async()=>{
  const lesson=prepareTenLesson(input);
  const rows=lesson.blocks.find(b=>b.block_type==="KNOWLEDGE_CHECK").content.questions;
  const strings=tenAudioScripts(lesson.blocks), plan=await tenAudioPlan(lesson.blocks);
  assert.match(strings["question-0"],/Pilihan jawapan/);
  assert.equal(tenQuestionPresentation(rows[1]).digit,"6");
  assert.ok(!strings["question-1"].includes("angka 6"));
  assert.match(strings["question-2"],/lapan/);
  assert.doesNotMatch(strings["question-2"],/A\.|B\.|C\.|D\./);
  assert.match(strings["answer-2"],/lapan/);
  assert.match(strings["total-10"],/sepuluh/);
  for (const key of ["recap", "flash-front"]) {
    assert.match(strings[key], /tekan Semak jumlah/);
    assert.doesNotMatch(strings[key], /ketik kad/i);
  }
  assert.equal(plan["number-1"].length,64);
  assert.equal(Object.keys(plan).length,46);
  for (const total of [3,6,10]) {
    for (let number=1; number<=total; number++) {
      const clip=tenCountClip(number,total);
      assert.ok(plan[clip], "missing audio for "+number+"/"+total);
      assert.equal(clip, (number===total?"total-":"number-")+number);
    }
  }
  assert.equal(await tenAudioPlan(input.blocks),null);
  assert.deepEqual(await tenAudioPlan(lesson.blocks.map(b=>({block_type:b.block_type,payload:JSON.stringify(b.content)}))),plan);
});

