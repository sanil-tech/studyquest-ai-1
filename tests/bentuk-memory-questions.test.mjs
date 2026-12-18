import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {buildBentukStudioSpec} from "../src/data/kssr/bentukStudioSpec.mjs";
const read=name=>JSON.parse(readFileSync(new URL("../src/data/kssr/"+name+".json",import.meta.url)));
const id="ciri-bentuk-3d";
const draft=read("draf-studio-bab7").find(d=>d.id===id);
const visual=read("draf-visual-bab7")[id];
const clips=read("bentukLedaClips")[id];
const journey=buildBentukStudioSpec(draft,visual,clips).story.sukuJourney;
test("eight recall questions are complete and the point in card 4 is marked but unnamed",()=>{
 assert.equal(journey.cards.length,8);
 assert.ok(journey.cards.every(q=>q.front.endsWith("?")));
 assert.equal(journey.cards[3].front,"Apakah nama titik yang ditanda pada kubus ini?");
 assert.equal(journey.cards[3].back,"Bucu.");
 assert.equal(journey.cards[3].visual.targets[0],"bucu-depan");
 assert.equal(journey.cards[3].visual.accessibleBrief,"Kubus dengan satu titik berwarna");
 for(const j of [4,5,6,7])assert.equal(journey.cards[j].visual.memorySolid.when,"reveal");
});
test("recall audio is only bound to the current script, preserving exact answer takes",()=>{
 for(let i=0;i<8;i++){
  const q="ingat-"+i+"-teka", a="ingat-"+i+"-jawapan";
  assert.equal(journey.clips[q],clips[q]?.text===journey.scripts[q]?clips[q].url:undefined);
  assert.equal(journey.clips[a],clips[a].url);
 }
});
