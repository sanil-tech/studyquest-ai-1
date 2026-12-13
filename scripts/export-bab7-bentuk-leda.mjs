import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {pathToFileURL} from "node:url";
import {buildBentukStudioSpec} from "../src/data/kssr/bentukStudioSpec.mjs";
const read=name=>JSON.parse(readFileSync(new URL("../src/data/kssr/"+name,import.meta.url)));
const visual=read("draf-visual-bab7.json");
export function createManifest(){
 const lessons=read("draf-studio-bab7.json");
 const groups=new Map();
 let slotCount=0;
 for(const l of lessons){
  const {scripts}=buildBentukStudioSpec(l,visual[l.id]).story.sukuJourney;
  for(const [slot,text] of Object.entries(scripts)){
   if(!groups.has(text))groups.set(text,{id:createHash("sha256").update(text).digest("hex"),text,bindings:[]});
   groups.get(text).bindings.push({missionId:l.id,slot});slotCount++;
  }
 }
 return {language:"ms-MY",voiceLabel:"Leda",missionCount:lessons.length,slotCount,uniqueCount:groups.size,items:[...groups.values()]};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const argv=process.argv.slice(2);
 const arg=name=>{const i=argv.indexOf(name);return i<0?undefined:argv[i+1];};
 const manifest=createManifest(), from=Number(arg("--from")??0), limit=Number(arg("--limit")??manifest.uniqueCount);
 if(!Number.isSafeInteger(from)||!Number.isSafeInteger(limit)||from<0||limit<1)throw new Error("Gunakan --from 0 --limit 50.");
 const {items,...summary}=manifest;
 const payload=argv.includes("--summary")?summary:{...summary,from,items:items.slice(from,from+limit)};
 process.stdout.write(JSON.stringify(payload,null,2)+"\n");
}
