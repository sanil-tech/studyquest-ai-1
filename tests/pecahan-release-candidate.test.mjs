import {test} from "node:test";
import {strict as assert} from "node:assert";
import {buildPecahanReleaseCandidate,PECAHAN_RELEASE_MISSIONS} from "../src/data/kssr/pecahanReleaseCandidate.mjs";
import {pecahanLedaPlan} from "../src/data/kssr/pecahanLedaPlan.mjs";
const clips=()=>Object.fromEntries(pecahanLedaPlan.map(row=>[row.id,{
  script:row.script,voice:"leda",locale:"ms-MY",
  url:"https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/sample.wav",
}]));
test("visual-only keeps exact three ordered missions and hides audio",()=>{
 const result=buildPecahanReleaseCandidate({narration:"visual-only",clips:clips()});
 assert.equal(result.status,"draft");
 assert.deepEqual(result.missions.map(x=>x.id),PECAHAN_RELEASE_MISSIONS);
 assert.equal(result.missions.reduce((sum,x)=>sum+x.core.length+x.bonus.length,0),30);
 assert.ok(result.missions.every(x=>!Object.hasOwn(x,"audio")));
});
test("saved Leda mode only accepts the complete exact ms-MY plan",()=>{
 const input=clips(), key=pecahanLedaPlan[0].id;
 assert.equal(buildPecahanReleaseCandidate({narration:"leda-static",clips:input}).missions.reduce((n,m)=>n+Object.keys(m.audio).length,0),166);
 assert.throws(()=>buildPecahanReleaseCandidate());
 for(const patch of [{script:"lain"},{locale:"id-ID"},{voice:"lain"},{url:"https://example.com/file.wav"}])
   assert.throws(()=>buildPecahanReleaseCandidate({narration:"leda-static",clips:{...input,[key]:{...input[key],...patch}}}),/Klip belum sah/);
 assert.throws(()=>buildPecahanReleaseCandidate({narration:"leda-static",clips:{...input,[key]:undefined}}),/Klip belum sah/);
});
