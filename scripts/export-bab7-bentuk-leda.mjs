import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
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
process.stdout.write(JSON.stringify(createManifest(),null,2)+"\n");
