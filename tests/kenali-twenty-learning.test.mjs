import assert from "node:assert/strict";
import test from "node:test";
import { buildTwentyBank, buildTwentyDraft, readTwentyPlan, TWENTY_REVIEWED_PLAN, isTwenty, TWENTY_META, markTwenty, twentyModel } from "../base44/shared/kenaliTwentyLearning.mjs";
test("scope guards against same SP for 1–10 and Sifar",()=>{
 assert.equal(isTwenty(TWENTY_META),true);
 assert.equal(isTwenty({...TWENTY_META,subtopic:"Kenali Sifar"}),false);
 assert.equal(isTwenty({...TWENTY_META,grade:"Tahun 2"}),false);
});
test("all diagrams, answer options, explanation and wording derive from number",()=>{
 const bank=buildTwentyBank(TWENTY_REVIEWED_PLAN);
 assert.equal(bank.length,10);
 assert.equal(bank.filter(q=>q.round==="core").length,5);
 for (const q of bank) {
   const model=twentyModel(q.number);
   assert.equal(q.options[q.correct_index],q.skill==="name"?model.word:String(model.number));
   assert.equal(new Set(q.options).size,4);
   if (q.visual) assert.equal(q.visual.reduce((sum,n)=>sum+n,0),q.number);
   assert.ok(q.explanation.includes(model.word));
 }
 assert.deepEqual(twentyModel(20),{number:20,word:"dua puluh",groups:[10,10]});
 assert.equal(twentyModel(11).word,"sebelas");
 assert.equal(buildTwentyDraft(TWENTY_REVIEWED_PLAN).blocks.length,8);
});
test("invalid, duplicate, 5+4 and assistant-supplied answers fail the gate",()=>{
 const data=structuredClone(TWENTY_REVIEWED_PLAN);
 assert.equal(readTwentyPlan({items:data.items.slice(1)}),null);
 assert.equal(readTwentyPlan({items:data.items.map((x,i)=>i===0?{...x,number:20}:x)}),null);
 assert.equal(readTwentyPlan({items:data.items.map((x,i)=>i===0?{...x,answer:13}:x)}),null);
 assert.throws(()=>buildTwentyDraft({items:[]}),/Tiada draf/);
});
test("a guli cannot count twice; the next tray continues from eleven",()=>{
 let picked=[];
 for(let i=0;i<13;i++)picked=markTwenty(picked,i,13);
 assert.equal(picked.length,13);
 assert.equal(markTwenty(picked,12,13),picked);
 assert.equal(markTwenty(picked,13,13),picked);
});

test("paket murid mengekalkan Padan Bersama serta 13 dahulu dan 20 kelima", async ()=>{
 const {twentySamplePackage,twentyPublishedView,readTwentyJourney}=await import("../base44/shared/kenaliTwentyLearning.mjs");
 const pkg=twentySamplePackage();
 const read=readTwentyJourney(pkg.content_blocks);
 const view=twentyPublishedView(pkg,pkg.content_blocks);
 assert.equal(view.kind,"twenty");
 assert.deepEqual(view.lesson,read);
 assert.deepEqual(view.lesson.blocks[4].content.bridge.example.groups,[10,3]);
 assert.equal(view.lesson.blocks[4].content.bridge.correct,"11");
 assert.equal(view.lesson.blocks[5].content.questions[0].number,13);
 assert.equal(view.lesson.blocks[5].content.questions[4].number,20);
 assert.equal(twentyPublishedView({...pkg,lesson:{...pkg.lesson,status:"draft"}},pkg.content_blocks).kind,"blocked");
 assert.equal(twentyPublishedView({...pkg,lesson:{...pkg.lesson,topic_name:"Kenali Sifar"}},pkg.content_blocks).kind,"blocked");
 const broken=structuredClone(pkg.content_blocks);
 broken[4].payload.bridge.correct="12";
 assert.equal(twentyPublishedView(pkg,broken).kind,"blocked");
});
