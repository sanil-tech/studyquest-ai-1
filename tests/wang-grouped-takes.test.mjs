import {test} from "node:test";
import assert from "node:assert/strict";
import {WANG_MISSIONS,WANG_CUBA} from "../src/data/kssr/wangTahun1.mjs";
import {WANG_CUBA_TOUCH} from "../src/data/kssr/wangCubaTouch.mjs";
import {wangQuestionPresentation} from "../src/data/kssr/wangQuestionPresentation.mjs";
import {WANG_LEDA_PLAN} from "../src/data/kssr/wangLedaPlan.mjs";
import {WANG_LIVE_AUDIO} from "../src/data/kssr/wangLiveAudio.mjs";
import {WANG_GROUPED_TAKES,wangGroupedTake,wangSpokenChoice} from "../src/data/kssr/wangGroupedTakes.mjs";

test("Wang plays only an exact stem and displayed option order, with a cue per option",()=>{
 let total=0, reused=0;
 for(const m of WANG_MISSIONS)for(const [mode,items] of [["core",m.core],["bonus",m.bonus],["cuba",WANG_CUBA[m.id]]]){
  for(const [i,q] of items.entries()){
   const slot=mode+"-"+i, id=m.id+"--"+slot;
   if(mode==="cuba"&&["target40","baki-simpan"].includes(WANG_CUBA_TOUCH[m.id]?.[i]?.kind)){
    assert.equal(WANG_GROUPED_TAKES[id],undefined);continue;
   }
   const labels=wangQuestionPresentation(m.id,slot,q.choices).options.map(x=>x.value);
   const take=wangGroupedTake(m.id,slot,q.ask,labels);
   assert.ok(take,id);
   assert.equal(take.windows.length,labels.length,id);
   assert.equal(wangGroupedTake(m.id,slot,q.ask,[...labels].reverse()),null,id);
   assert.equal(wangGroupedTake(m.id,slot,q.ask+" Lain.",labels),null,id);
   assert.equal(wangSpokenChoice(take,0),-1,id);
   let end=0;
   take.windows.forEach(([a,b],index)=>{
    assert.ok(end<=a&&a<b&&b<=take.duration,id+" "+index);
    assert.equal(wangSpokenChoice(take,(a+b)/2),index,id);
    end=b;
   });
   assert.equal(wangSpokenChoice(take,take.duration),-1,id);
   if(take.provenance==="published-master"){
    assert.equal(take.url,WANG_LIVE_AUDIO[id],id);
    assert.equal(take.script,WANG_LEDA_PLAN.find(x=>x.id===id).text,id);
    reused++;
   }else{
    assert.equal(take.provenance,"base44-leda-2.5");
    assert.ok(take.duration<20,id);
   }
   total++;
  }
 }
 assert.equal(total,65);
 assert.equal(reused,61);
});
