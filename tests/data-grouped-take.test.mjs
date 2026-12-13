import {test} from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {buildDataStudioSpec} from "../src/data/kssr/dataStudioSpec.mjs";
import {dataTakeParts,dataTakeFrame,validateDataTakes} from "../src/lib/dataGroupedTake.mjs";
const read=name=>JSON.parse(fs.readFileSync(new URL("../src/data/kssr/"+name+".json",import.meta.url)));
const source=read("dataGroupedTakes");
const draft=read("draf-studio-bab8");
const solo=read("dataLedaClips");
test("masters bind to exact Data script order; every candidate stays in draft",()=>{
 for(const m of draft){
  const j=buildDataStudioSpec(m,solo[m.id],source[m.id]).story.sukuJourney;
  assert.equal(j.releaseReady,false);
  assert.equal(Object.keys(j.groupedTakes).length,Object.keys(source[m.id]??{}).length);
  for(const [k,v] of Object.entries(j.groupedTakes)){
   const parts=dataTakeParts(k,j.scripts);
   assert.deepEqual(v.parts,parts);
   assert.deepEqual(dataTakeFrame(v,0),{option:null,jump:null});
   v.windows.forEach(([cut,start,end,to],i)=>{
    assert.deepEqual(dataTakeFrame(v,(start+end)/2),{option:i,jump:null});
    assert.deepEqual(dataTakeFrame(v,cut+.005,[i]),{option:null,jump:to});
   });
  }
 }
});
test("stale or reordered recordings cannot change which option is highlighted",()=>{
 const j=buildDataStudioSpec(draft[0]).story.sukuJourney;
 const prefix="soalan-0",parts=dataTakeParts(prefix,j.scripts);
 const t={parts,url:"https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/test.wav",voice:"Leda",model:"gemini_2_5_flash_tts",
  duration:10,sha256:"5".repeat(64),windows:[[3,3.1,4.6,5],[5,5.1,6.6,7],[7,7.1,9.8,10]]};
 assert.ok(validateDataTakes({[prefix]:t},j.scripts)[prefix]);
 assert.deepEqual(validateDataTakes({[prefix]:{...t,parts:[parts[0],parts[2],parts[1],parts[3]]}},j.scripts),{});
 assert.deepEqual(validateDataTakes({[prefix]:{...t,url:"https://example.org/test.wav"}},j.scripts),{});
 assert.deepEqual(validateDataTakes({[prefix]:{...t,windows:[[3,3,4,5],...t.windows.slice(1)]}},j.scripts),{});
 assert.deepEqual(dataTakeFrame(t,3.5,[0,2]),{option:null,jump:5});
 assert.deepEqual(dataTakeFrame(t,5.01,[2]),{option:null,jump:null});
 assert.deepEqual(dataTakeFrame(t,5.3,[2]),{option:1,jump:null});
});
