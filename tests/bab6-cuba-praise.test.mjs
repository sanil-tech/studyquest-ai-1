import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import {cubaPraiseFor,CUBA_PRAISE_TEXT} from "../src/data/kssr/studioCubaPraise.mjs";
const data=n=>JSON.parse(fs.readFileSync(new URL("../src/data/kssr/"+n+".json",import.meta.url)));
const assets=data("bab6CubaPraiseAssets");
const draft={kind:"kenali-jisim",format:"studio-suku-draft-v1",diagrams:"sukatan-v1",releaseReady:false};
const eligible={phase:2,taskIndex:0,done:true,wonTask:0,assets};
test("only a newly successful completed practice receives praise; never live or other phases",()=>{
 assert.equal(cubaPraiseFor(draft,eligible)?.text,CUBA_PRAISE_TEXT[0]);
 for(const gate of [{done:false},{wonTask:null},{wonTask:1},{phase:0},{phase:3},{phase:4},{live:true}]){
  assert.equal(cubaPraiseFor(draft,{...eligible,...gate}),null);
 }
 assert.equal(cubaPraiseFor({...draft,releaseReady:true},eligible),null);
 assert.equal(cubaPraiseFor({...draft,kind:"unknown"},eligible),null);
 for(const d of data("draf-studio-bab6")){
  for(const [i] of d.cuba.entries()){
   const x=cubaPraiseFor({...draft,kind:d.id},{...eligible,taskIndex:i,wonTask:i});
   assert.ok(x?.url,d.id);
   assert.ok(CUBA_PRAISE_TEXT.includes(x.text));
  }
 }
});
test("keeps visible praise if audio is absent, stale, or unsafe",()=>{
 for(const alt of [{},{0:{...assets[0],text:"Skrip lain"}},{0:{...assets[0],url:"https://example.invalid/p.wav"}},{0:{...assets[0],wavSha256:"oops"}}]){
  assert.deepEqual(cubaPraiseFor(draft,{...eligible,assets:alt}),{text:CUBA_PRAISE_TEXT[0],url:null,key:"cuba-pujian-0-0"});
 }
});
