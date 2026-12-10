import {readFileSync,writeFileSync} from "node:fs";
import {reviewedNumberBank} from "../base44/shared/reviewedNumberBank.mjs";
import {core,bonus} from "../src/data/susunanNombor.mjs";
const j=name=>JSON.parse(readFileSync(new URL("../src/data/"+name,import.meta.url)));
const inputs={batch:j("nombor-100-kelompok-disemak.json"),hundred:j("kenali-21-100-draf-disemak.json"),
 place:{guided:32,pair:85,ones:49,zero:70,tens:24,mirror:36},more:j("lebih-atau-kurang-pelan-disemak.json"),order:[...core,...bonus]};
export function snapshot(){
 const keys=["write","combine","hundred","place","more","order","pattern","estimate","round"];
 return Object.fromEntries(keys.map(k=>{
   const b=reviewedNumberBank(k,inputs);if(!b)throw new Error("Bank tidak sah: "+k);
   return [k,b.map(({id,format,prompt,correct,visibleOptions,presentation:q})=>({
    id,format,prompt:prompt+(q.cue?" "+q.cue:""),correct,visibleOptions,
    hint:q.hint??"",explanation:q.explanation??q.feedback??"Jawapan: "+(Array.isArray(correct)?correct.join(", "):correct)+"."
   }))];
 }));
}
if(process.argv[2]==="--write")writeFileSync(new URL("../base44/shared/reviewedNumberBankSnapshot.mjs",import.meta.url),
 "// Generated from reviewed renderers. Refresh with node scripts/build-reviewed-number-bank.mjs --write.\nexport default "+JSON.stringify(snapshot(),null,2)+";\n");
