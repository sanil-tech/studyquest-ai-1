#!/usr/bin/env node
import {existsSync,readFileSync,realpathSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {resolve,sep} from "node:path";
import {pathToFileURL} from "node:url";
import {validateEffectiveBab6Preflight} from "../src/data/kssr/bab6EffectivePreflight.mjs";
import {buildStudioDraftSpec} from "../src/data/kssr/draftStudioAdapter.mjs";
import {prepareMassPreview,prepareMassQuestions} from "../src/lib/sukatanMassPreview.mjs";
import {validateStoryDiagramPreflight,decideStoryDiagramReview,preflightVersion,isSHA256,stablePreflightJSON} from "../src/lib/storyDiagramPreflight.mjs";
import {auditStoryDiagramAudio} from "../src/lib/storyDiagramAudioInventory.mjs";
import {diagramProblem} from "../src/lib/storyDiagramContracts.mjs";
import {preflightProfiles} from "../src/lib/storyDiagramProfiles.mjs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const json=p=>JSON.parse(read(p));
const shelf="src/data/kssr/";
const digest=data=>createHash("sha256").update(data).digest("hex");
export function inspectStudioDiagrams(chapter,mission){
 const drafts=json(shelf+"draf-studio-bab"+chapter+".json");
 const shapePath=shelf+"draf-visual-bab7.json";
 const shape=chapter===7&&existsSync(new URL("../"+shapePath,import.meta.url))?json(shapePath):null;
 return drafts.filter(d=>!mission||d.id===mission).map(d=>{
  const problems=[];let checked=0;
  for(const stage of ["teroka","cuba","ingat","core","bonus"]){
   for(const [i,item] of d[stage].entries()){
    const visual=shape?.[d.id]?.[stage]?.[i]??item.visual;
    if(!visual)continue;
    checked++;
    const problem=diagramProblem(visual);
    if(problem)problems.push({card:stage+"-"+(i+1),problem});
   }
  }
  return {mission:d.id,checked,problems,scope:"data sahaja; tiada penerimaan atau pengesahan pelayar"};
 });
}
const receipts=json(shelf+"storyDiagramRenderEvidence.json");
const builds=json(shelf+"storyDiagramBuildEvidence.json");
const audioManifest=json(shelf+"storyDiagramAudioEvidence.json");
const ukurPanjangAudio=json(shelf+"ukurPanjangStoryAudioEvidence.json");
const bab6AudioGroups=json(shelf+"bab6Leda38DraftTakes.json");
export function studioPreflightVersion(check,chapter=6) {
 const prof=preflightProfiles[chapter];
 if(!check.packet||!prof||prof.renderer.some(p=>!existsSync(new URL("../"+p,import.meta.url))))return null;
 return preflightVersion({content:check.packet,rendererSources:prof.renderer.map(read)});
}
const reject=msg=>({enabled:false,authoring:false,errors:[msg]});
export function readStudioPreflight({chapter=6,mission="ukur-jisim"}={}){
 const ctx=preflightProfiles[chapter];
 if(!ctx)return reject("Bab belum disokong: "+chapter);
 const d=json(shelf+"draf-studio-bab"+chapter+".json").find(m=>m.id===mission);
 if(!d)return reject("Subtopik tiada dalam Bab "+chapter+": "+mission);
 if(chapter!==6&&!d.preflight)return reject("Kontrak Studio belum dipadankan pada cawangan bab ini: "+mission);
 const clips=chapter===6?json(shelf+"sukatanLedaClips.json")[mission]:{};
 const draftPreviewAssets=chapter===6?json(shelf+"bab6Leda38DraftClips.json")[mission]:{};
 const draftPreviewTakes=chapter===6?json(shelf+"bab6Leda38DraftTakes.json")[mission]:{};
 const s=buildStudioDraftSpec(d,{topicNumber:chapter,...ctx,clips,draftPreviewAssets,draftPreviewTakes});
 if(chapter===6)return validateEffectiveBab6Preflight(s.story.sukuJourney,s.questions);
 const journey=prepareMassPreview(s.story.sukuJourney);
 return validateStoryDiagramPreflight(journey,prepareMassQuestions(journey,s.questions));
}
function checkedEvidence(rootPath,receipt){
 if(!rootPath||!receipt)return null;
 const root=realpathSync(rootPath);
 const bytesOf=file=>{
  if(typeof file!=="string"||!file||file.includes("\\")||file.split("/").includes(".."))throw Error("Laluan bukti tidak sah.");
  const absolute=realpathSync(resolve(root,file));if(!absolute.startsWith(root+sep))throw Error("Bukti di luar folder ujian.");
  return readFileSync(absolute);
 };
 const entries=receipt.buildFiles;if(!Array.isArray(entries)||!entries.length||entries.length>512||new Set(entries).size!==entries.length||!entries.some(x=>x.endsWith(".js")))throw Error("Senarai fail binaan tidak sah.");
 const hash=file=>digest(bytesOf(file));
 const check=(file,expected)=>{if(!isSHA256(expected)||hash(file)!==expected)throw Error("Hash bukti tidak sepadan: "+file);};
 for(const s of receipt.screens??[]){const b=bytesOf(s.screenshot);if(b.readUInt32BE(0)!==0x89504e47||b.readUInt32BE(16)!==s.width)throw Error("Bukti imej bukan tangkapan PNG pada lebar yang dinyatakan.");check(s.screenshot,s.screenshotSha256);}
 for(const c of Object.values(receipt.cases??{}))check(c.evidence,c.evidenceSha256);
 return {buildHash:digest(stablePreflightJSON(Object.fromEntries([...entries].sort().map(x=>[x,hash(x)])))),suiteHash:hash(receipt.suite),assets:Object.fromEntries(Object.entries(receipt.assets??{}).map(([id,a])=>[id,hash(a.file)]))};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const opts=process.argv.slice(2), opt=k=>opts.find(x=>x.startsWith("--"+k+"="))?.slice(k.length+3);
 const chapter=Number(opt("chapter")??6), group=opts.includes("--group"), mission=opt("mission")??(chapter===6?"ukur-jisim":null);
 if(opts.includes("--diagram-audit")){
  if(!preflightProfiles[chapter])throw Error("Bab belum disokong.");
  const inspected=inspectStudioDiagrams(chapter,opt("mission"));console.log(JSON.stringify(inspected,null,2));
  if(!inspected.length||inspected.some(x=>!x.checked||x.problems.length))process.exitCode=1;
 }else {
 const purpose=opts.includes("--author")?"author":opts.includes("--full")?"full":"visual";
 const todo=group&&preflightProfiles[chapter]?json(shelf+"draf-studio-bab"+chapter+".json").map(m=>m.id):[mission];
 if(group&&(opt("receipt")||opt("evidence-root")))throw Error("Bukti khusus satu misi memerlukan --mission, bukan --group.");
 const bundle=[];
 for(const id of todo){
  let check=readStudioPreflight({chapter,mission:id});
  check=await auditStoryDiagramAudio(check,{singleton:id==="ukur-panjang"?ukurPanjangAudio:audioManifest,grouped:chapter===6?bab6AudioGroups[id]:undefined});
  const version=await studioPreflightVersion(check,chapter);
  const receiptPath=opt("receipt");
  const receipt=receiptPath?JSON.parse(readFileSync(receiptPath,"utf8")):receipts[chapter+"/"+id]??receipts[id];
  const buildEvidence=opt("evidence-root")?checkedEvidence(opt("evidence-root"),receipt):builds[chapter+"/"+id]??builds[id];
  const result=decideStoryDiagramReview(check,{version,receipt,scope:purpose,buildEvidence});
  bundle.push({chapter,mission:id,...check,version,result,buildEvidence});
 }
 const output=opt("json");if(output)writeFileSync(output,JSON.stringify(group?bundle:bundle[0],null,2)+"\n");
 console.log(JSON.stringify(bundle.map(({chapter,mission,version,authoring,ledger,verifiedAudioSlots,audioPending,audioInventory,runtimeAudioInventory,result})=>({chapter,mission,version,authoring,cards:ledger?.length,verifiedAudioSlots,audioPending:audioPending?.length,audioInventory,runtimeAudioInventory,result})),null,2));
 if(bundle.some(x=>purpose==="author"?!x.authoring:!x.result.canReview))process.exitCode=1;
 }
}
