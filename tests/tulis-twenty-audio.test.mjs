import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { buildTulisDraft, checkWriting } from "../base44/shared/tulisTwenty.mjs";
import { tulisAudioScripts, tulisAudioPlan, writingPrompt, writingFeedback, tulisAsset, WRITING_WORDS } from "../base44/shared/tulisTwentyAudio.mjs";
const source=JSON.parse(fs.readFileSync(new URL("../src/data/tulis-11-20-draf-disemak.json",import.meta.url)));
const blocks=buildTulisDraft(source.plan??source);
test("all reviewed writing stages and ten guides have valid scripts", async()=>{
 const scripts=tulisAudioScripts(blocks), plan=await tulisAudioPlan(blocks);
 for(const k of ["misi","extra-open","paper-11","paper-14","paper-20","quiz-bonus","finish","workshop"])assert.ok(scripts[k]);
 for(let n=11;n<=20;n++){assert.ok(scripts["model-"+n]);assert.ok(scripts["answer-"+n].includes(WRITING_WORDS[n-11]));}
 for(const [key,i] of [["try",4],["quiz",5],["flash",6]]) {
  const tasks=blocks[i].content.examples??blocks[i].content.questions??blocks[i].content.cards;
  tasks.forEach((q,j)=>{
   assert.equal(scripts[key+"-"+j],writingPrompt(q,key==="flash"));
   assert.ok(!scripts[key+"-"+j].includes(q.answer));
   assert.ok(scripts["answer-"+q.number]);
  });
 }
 assert.ok(Object.values(plan).every(x=>x.length===64));
});
test("wrong spelling never reads the correct answer and saved clips are hash-bound",async()=>{
 const q=blocks[4].content.examples[1];
 assert.equal(writingFeedback(checkWriting(q,"empatbelas")),"word-space");
 const plan=await tulisAudioPlan(blocks);
 const clip={voice:"leda",hash:plan.misi,url:"https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/voice.wav"};
 assert.equal(tulisAsset(clip,plan.misi),true);
 assert.equal(tulisAsset(clip,plan.finish),false);
 assert.equal(tulisAsset({...clip,url:"https://example.com/voice.wav"},plan.misi),false);
 const rows=blocks.map(b=>({block_type:b.block_type,payload:{...b.content,...(b.block_type==="STORY_HOOK"?{suku_audio:{misi:clip}}:{})}}));
 assert.deepEqual(await tulisAudioPlan(rows),plan);
});
