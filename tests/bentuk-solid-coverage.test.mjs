import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {bentukSolidToken} from "../src/data/kssr/bentukSolidTokens.mjs";

const all=JSON.parse(readFileSync(new URL("../src/data/kssr/draf-visual-bab7.json",import.meta.url),"utf8"));
const id="kenali-bentuk-3d";
test("all Bentuk 3D Studio diagrams have supported model tokens, without expanding to other subtopics",()=>{
 const counts={teroka:3,cuba:4,ingat:6,core:5,bonus:5};
 for(const [phase,expected] of Object.entries(counts)){
  const specs=all[id][phase];
  assert.equal(specs.length,expected);
  for(const s of specs){
   assert.equal(s.solidModels,true);
   const tokens=s.type==="shape-zones"?[s.form]:[...(s.rows??[]),...(s.feedbackRows??[])].flat();
   assert.ok(tokens.length);
   assert.ok(tokens.every(t=>bentukSolidToken(t)),phase+":"+tokens.join(","));
  }
 }
 for(const [other,phases] of Object.entries(all).filter(([k])=>k!==id)){
  assert.ok(Object.values(phases).flat().every(s=>!s?.solidModels),other);
 }
});
test("the second die is the same solid from another angle; the flat circle is not a solid",()=>{
 assert.deepEqual(bentukSolidToken("dadu"),{kind:"dadu",alternateView:false});
 assert.deepEqual(bentukSolidToken("dadu@pusing"),{kind:"dadu",alternateView:true});
 assert.equal(bentukSolidToken("bulatan"),null);
 assert.ok(bentukSolidToken("piramid-model"));
 assert.deepEqual(all[id].bonus[4].feedbackRows,[["kotak-pensel"]]);
});
