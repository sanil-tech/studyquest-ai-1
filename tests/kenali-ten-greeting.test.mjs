import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {TEN_COPY} from "../base44/shared/kenaliTenAudio.mjs";
const source=readFileSync(new URL("../src/components/lesson/KenaliTenJourney.jsx",import.meta.url),"utf8");
test("the subtopic opens directly in Misi with no preliminary card",()=>{
  assert.match(source,/\[stage,setStage\]=useState\(0\)/);
  assert.doesNotMatch(source,/Mula pengembaraan|Terus ke misi|stage<0/);
  assert.match(source,/alt="Suku Penyu"/);
});
test("Misi text and manual greeting use the same published narration; Teroka starts its own audio",()=>{
  assert.match(source,/\{TEN_COPY\.mission\}/);
  assert.match(TEN_COPY.mission,/Suku Penyu.*Aina dan Adam.*guli/);
  assert.match(source,/onClick=\{\(\)=>play\("mission"\)\}/);
  assert.equal([...source.matchAll(/play\("mission"/g)].length,1);
  assert.match(source,/onClick=\{\(\)=>go\(1,"demo"\)\}>Ke Teroka/);
});
