// Prints exact groups from a saved study script plan (no network, no generation).
import fs from "node:fs";
import assert from "node:assert/strict";
const file=process.argv[2]??"docs/studyquest/bab6-leda-sifar/plan.json";
const requested=process.argv[3];
const raw=JSON.parse(fs.readFileSync(file,"utf8"));
const lessonPlan=raw.slots?{[requested??"mission"]:raw}:raw;
const output={};
for(const [mission,{title,slots}] of Object.entries(lessonPlan)){
 if(requested&&requested!==mission)continue;
 assert(slots&&typeof slots==="object");
 const keys=Object.keys(slots);
 const groups=[];
 for(const stem of keys.filter(k=>/^soalan-\d+-stem$|^cuba-\d+-\d+$/.test(k))){
  const prefix=stem.replace(/-stem$/,"");
  const options=keys.filter(k=>new RegExp("^"+prefix+"-pilihan-[0-9]+$").test(k))
   .sort((a,b)=>Number(a.split("-").at(-1))-Number(b.split("-").at(-1)));
  if(options.length<2)continue;
  assert(options.every((k,i)=>k===prefix+"-pilihan-"+i),prefix);
  const parts=[stem,...options].map(slot=>({slot,text:slots[slot]}));
  assert(parts.every(p=>p.text?.trim()===p.text&&p.text.length>0),prefix);
  groups.push({prefix,parts,input:parts.map(p=>p.text).join("\n\n")});
 }
 const grouped=new Set(groups.flatMap(g=>g.parts.map(p=>p.slot)));
 const solos=Object.fromEntries(Object.entries(slots).filter(([k])=>!grouped.has(k)));
 assert.equal(grouped.size+Object.keys(solos).length,keys.length);
 output[mission]={title,groups,solos};
}
assert(Object.keys(output).length>0,"No matching mission");
console.log(JSON.stringify(output,null,2));
