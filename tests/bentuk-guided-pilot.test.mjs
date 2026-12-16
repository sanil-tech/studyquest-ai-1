import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {buildBentukStudioSpec} from "../src/data/kssr/bentukStudioSpec.mjs";
import {guidedMission,triangleVertices,triangleZones,guidedVisualLedger,emptyGuidedEvidence,recordGuidedEvent} from "../src/data/kssr/bentukGuidedPilot.mjs";
import {bentukFocusPlans} from "../src/data/kssr/bentukFocus.mjs";
const read=name=>JSON.parse(readFileSync(new URL("../src/data/kssr/"+name+".json",import.meta.url)));
test("pilot preserves ten questions, rotated marked premise, visual-option parity and exact Leda",()=>{
 const draft=read("draf-studio-bab7").find(d=>d.id===guidedMission);
 const v=read("draf-visual-bab7")[guidedMission];
 const spec=buildBentukStudioSpec(draft,v,read("bentukLedaClips")[guidedMission],read("bentukGroupedTakes")[guidedMission]);
 assert.equal(spec.questions.length,10);
 const first=spec.questions[0];
 assert.equal(first.options[first.correct_index],"Bucu");
 assert.equal(first.visual.rotation,31);
 assert.equal(first.visual.markPremise,true);
 assert.deepEqual(first.visual.targets,["bucu-atas"]);
 assert.deepEqual(new Set(v.core[4].rows.flat()),new Set(["segi-tiga","bulatan","segi-empat-tepat"]));
 const j=spec.story.sukuJourney;
 assert(j.clips["cuba-1-cuba"]);
 assert(j.clips["cuba-1-betul"]);
 assert.equal(j.groupedTakes["cuba-1-0"].parts[0],"Sentuh semua bucu segi tiga ini.");
 assert(j.clips["teroka-1"].endsWith("/"+bentukFocusPlans[guidedMission+":teroka-1"].clip));
});
test("cue purpose and reveal stages are specified and geometry is shared",()=>{
 assert.deepEqual(guidedVisualLedger.map(v=>v.type),["FOKUS","PERUBAHAN","FAKTA"]);
 assert(guidedVisualLedger.every(v=>v.target&&v.initial&&v.final&&v.purpose&&v.manual&&v.reveal));
 assert.deepEqual(triangleZones.filter(z=>z.choice).map(({x,y})=>[x,y]),triangleVertices);
 assert.equal(new Set(triangleZones.map(z=>z.id)).size,7);
});

const session=()=>{
 let state=emptyGuidedEvidence();
 return {act(event){const next=recordGuidedEvent(state,event);state=next.state;return next.records;},state:()=>state};
};
const tap=(valid,complete=false)=>({activity:"practice",type:"tap",valid,complete});
const reset=reason=>({activity:"practice",type:"reset",reason});
const answer=correct=>({activity:"transfer",type:"response",correct});
test("two good vertex taps are progress only; completion is a separate unassisted activity result",()=>{
 const s=session();
 for(let i=1;i<=2;i++){
  const [r,...more]=s.act(tap(true));
  assert.equal(r.type,"practice-tap");assert.equal(r.ordinal,i);assert.deepEqual(more,[]);
  assert(!Object.hasOwn(r,"completedUnassisted"));
 }
 const [last,done]=s.act(tap(true,true));
 assert.equal(last.ordinal,3);assert.equal(done.type,"practice-complete");
 assert(done.completedUnassisted);assert(done.completedOnFirstRun);assert.deepEqual(s.act(tap(true,true)),[]);
});
test("restart and leave discard taps, never erase a method hint, and distinguish independent retries",()=>{
 const s=session();
 assert.deepEqual(s.act(reset("leave-card")),[]);
 assert(s.act(tap(false))[0].hintShownAfter);
 assert.equal(s.act(reset("restart-card"))[0].hintSeen,true);
 assert.equal(s.act(tap(true))[0].assistedBefore,true);
 const back=s.act(reset("leave-card"))[0];
 assert.equal(back.discardedTaps,1);assert.equal(back.nextRun,3);
 s.act(tap(true));s.act(tap(true));
 const done=s.act(tap(true,true))[1];
 assert.equal(done.completedUnassisted,false);assert.equal(done.completedOnFirstRun,false);
 const independent=session();independent.act(tap(true));independent.act(reset("restart-card"));
 independent.act(tap(true));independent.act(tap(true));
 const afterReset=independent.act(tap(true,true))[1];
 assert(afterReset.completedUnassisted);assert(!afterReset.completedOnFirstRun);
});
test("a transfer keeps its first response, independent of practice and of transfer retries",()=>{
 const s=session();s.act(tap(false));
 const first=s.act(answer(false))[0];assert(first.first);assert(!first.assistedBefore);assert(first.hintShownAfter);
 const retry=s.act(answer(true))[0];assert(!retry.first);assert(retry.assistedBefore);
 assert.deepEqual(s.state().transfer.firstResponse,{correct:false,unassisted:true});
 assert.deepEqual(s.act(answer(true)),[]);
 const independent=session();independent.act(tap(false));
 const good=independent.act(answer(true))[0];assert(good.first&&good.correct&&!good.assistedBefore);
});
