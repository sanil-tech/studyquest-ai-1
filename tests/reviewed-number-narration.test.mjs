import test from "node:test";
import assert from "node:assert/strict";
import {narrationScript,REVIEWED_NARRATION,REVIEW_NARRATION_SCOPE} from "../base44/shared/reviewedNumberNarration.mjs";
import {narrationKeys,findNarration,prepareNumberNarration} from "../src/lib/reviewedNumberNarration.js";
const appId="studyquest";
test("reviewed narration has safe slots; excludes final assessment and prevents arbitrary speech",()=>{
 const keys=narrationKeys(Object.keys(REVIEWED_NARRATION));
 assert.equal(Object.keys(REVIEWED_NARRATION).length,10);
 assert.ok(keys.length>=350);
 assert.equal(keys.length,new Set(keys).size);
 for(const key of keys)assert.match(narrationScript(key),/^(?!.*(?:undefined|\[object Object\]))[\s\S]{3,600}$/);
 for(const key of ["solve:misi","constructor:name","place:constructor","say whatever",[]])assert.equal(narrationScript(key),"");
 assert.equal(narrationKeys(Object.keys(REVIEWED_NARRATION),true).length,14);
});
test("an original saved clip with the same wording can be reused without a provider call",async()=>{
 const keys=["write:soalan-1","write:soalan-3"];
 const mission=keys[0];
 assert.equal(narrationScript(keys[0]),narrationScript(keys[1]));
 const url="https://base44.app/api/apps/"+appId+"/files/mp/public/"+appId+"/old.wav";
 const rows=[{scope:REVIEW_NARRATION_SCOPE,mission,script:narrationScript(mission),voice:"leda",url}];
 const base44={entities:{ReviewLedaClip:{filter:async()=>[...rows],create:async row=>{rows.push(row);return row;}}},functions:{invoke:()=>assert.fail("No provider call for stored text")}};
 const out=await prepareNumberNarration({base44,keys,appId});
 assert.equal(out.generated,0);assert.equal(out.reused,1);
 assert.equal(findNarration(out.rows,keys[1],appId).url,url);
});

test("place-value repair reads known flash sides but never substitutes another number",async()=>{
 const {makePlacePack,placeReviewFlashSlot}=await import("../base44/shared/placeValueMission.mjs");
 const approved={guided:32,pair:85,ones:49,zero:70,tens:24,mirror:36};
 for (const question of makePlacePack(approved).flash){
  const front=narrationScript("place:"+placeReviewFlashSlot(question,false));
  const back=narrationScript("place:"+placeReviewFlashSlot(question,true));
  assert.match(front,/\?/);
  assert.match(back,/bernilai/);
  assert.notEqual(front,back);
 }
 const other=makePlacePack({...approved,guided:37}).flash[1];
 assert.equal(narrationScript("place:"+placeReviewFlashSlot(other,false)),"");
 assert.equal(narrationScript("place:"+placeReviewFlashSlot(other,true)),"");
 assert.match(narrationScript("place:cuba-nilai-32-soalan"),/tiga, tiga puluh, dua/);
 assert.equal(narrationScript("place:cuba-nilai-37-soalan"),"");
});

test("number neighbors announce only boards revealed at the current step",()=>{
 const [main,left,right]=[0,1,2].map(i=>narrationScript("order:jiran-"+i));
 assert.match(main,/tiga puluh/);
 assert.doesNotMatch(main,/dua puluh sembilan|tiga puluh satu/);
 assert.match(left,/Dua puluh sembilan/);
 assert.doesNotMatch(left,/tiga puluh satu/);
 assert.match(right,/Tiga puluh satu/);
 for(const [n,word] of [[1,"satu"],[5,"lima"],[10,"sepuluh"]]){
  assert.match(narrationScript("order:lompat-"+n),new RegExp("Lompat "+word+" petak"));
 }
});

test("seed pairing narrates the active basket and holds the result until reveal",async()=>{
 const {markBandingSeed,bandingPairingAudioSlot:slot}=await import("../src/lib/bandingPairing.mjs");
 let m=[0,0];
 assert.equal(slot(m,4,6,false),"teroka-0");
 for(let i=0;i<4;i++){
   assert.equal(markBandingSeed(m,4,6,1,i),m);
   m=markBandingSeed(m,4,6,0,i);
   assert.equal(slot(m,4,6,false),"pasangan-b");
   m=markBandingSeed(m,4,6,1,i);
   assert.equal(slot(m,4,6,false),i<3?"sampel-bakul-a-ei":"pasangan-siap");
 }
 assert.equal(slot(m,4,6,true),"teroka-0-jawapan");
 assert.equal(slot(m,4,7,true),null);
 assert.doesNotMatch(narrationScript("more:pasangan-siap"),/dua benih|lebih banyak/);
});
