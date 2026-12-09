import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {makePlacePack,makePlaceQuestion} from "../base44/shared/placeValueMission.mjs";
const view=readFileSync(new URL("../src/components/lesson/PlaceValueMissionPreview.jsx",import.meta.url),"utf8");
test("worked models precede independent place and value practice",()=>{
 assert.match(view,/const phases=\[0,1,2,1,3,4\]/);
 assert.match(view,/\[1,3,4,2,5,5\]/);
 assert.match(view,/PlaceBreakdown number=\{46\}/);
 assert.match(view,/PlaceBreakdown number=\{60\} focus="sa"/);
 assert.match(view,/Lihat nombor 100/);
 assert.match(view,/stage===2&&\(!placed\?<PlaceBoard[\s\S]*?makePlaceQuestion\(pack.guided,"puluh","nilai",1\)/);
 const prompt=view.slice(view.indexOf("function Prompt("),view.indexOf("function PlaceBoard("));
 assert.doesNotMatch(prompt,/PlaceBreakdown|SeedGroups/);
});
test("the four recall cards and the five core plus five bonus have one mathematically correct answer each",()=>{
 const pack=makePlacePack({guided:32,pair:85,ones:49,zero:70,tens:24,mirror:36});
 assert.equal(pack.flash.length,4);
 assert.deepEqual(pack.questionSets.map(q=>q.length),[5,5]);
 assert.equal(makePlaceQuestion(32,"puluh","nilai",1).answer,"30");
 assert.equal(makePlaceQuestion(70,"sa","nilai",1).answer,"0");
 assert.equal(makePlaceQuestion(100,"ratus","nilai",1).answer,"100");
 for(const q of [...pack.flash,...pack.questionSets.flat()]){
  assert.equal(q.options.filter(o=>o===q.answer).length,1);
  if(q.kind==="nilai")assert.equal(Number(q.answer),q.digit*({sa:1,puluh:10,ratus:100}[q.place]));
 }
});
