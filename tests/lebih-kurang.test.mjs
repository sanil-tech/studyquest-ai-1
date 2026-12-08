import test from "node:test";
import assert from "node:assert/strict";
import {BANDING_META,isLebihKurang,readBandingPlan,buildBandingDraft,bandingQuestion} from "../base44/shared/lebihKurang.mjs";
const items=[[5,8,"lebih"],[32,39,"kurang"],[47,52,"ayat"],[62,60,"lebih"],[90,73,"kurang"],[93,100,"ayat"],[0,9,"kurang"],[28,26,"lebih"],[81,79,"ayat"],[64,66,"kurang"]].map(([a,b,format])=>({a,b,format}));
test("identity is exact; SP alone never routes another topic here",()=>{assert.equal(isLebihKurang(BANDING_META),true);assert.equal(isLebihKurang({...BANDING_META,subtopic:"Susunan Nombor"}),false);});
test("ten valid and varied original comparisons, eight blocks, and 5+5",()=>{assert.deepEqual(readBandingPlan({items}),items);const d=buildBandingDraft({items});assert.equal(d.length,8);assert.equal(d[5].content.questions.length,10);assert.equal(d[5].content.core,5);});
test("rejects equality, swapped duplicates, copied comparisons, malformed format and absent required coverage",()=>{
 for(const [i,x] of [[0,{a:5,b:5,format:"lebih"}],[8,{a:8,b:5,format:"lebih"}],[2,{a:34,b:41,format:"ayat"}],[1,{a:32,b:39,format:"foo"}],[5,{a:83,b:92,format:"ayat"}],[2,{a:45,b:59,format:"ayat"}]]) assert.equal(readBandingPlan({items:items.map((q,j)=>j===i?x:q)}),null);
});
test("all possible unequal pairs and formats have distinct options and exactly correct relation",()=>{
 for(let a=0;a<=100;a++)for(let b=0;b<=100;b++)if(a!==b)for(const format of ["lebih","kurang","ayat"]){
  const q=bandingQuestion({a,b,format},a+b);assert.equal(new Set(q.options).size,2);
  assert.equal(q.options[q.correctIndex],format==="ayat"?(a>b?"lebih daripada":"kurang daripada"):String(format==="lebih"?Math.max(a,b):Math.min(a,b)));
 }
});
