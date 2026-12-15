#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import {createHash} from "node:crypto";
import {fileURLToPath} from "node:url";
import {checkDataStoryPreflight} from "../src/data/kssr/dataStoryPreflight.mjs";
import {decideStoryDiagramReview,preflightVersion,stablePreflightJSON} from "../src/lib/storyDiagramPreflight.mjs";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const readAbs=p=>JSON.parse(fs.readFileSync(p,"utf8"));
const read=name=>readAbs(path.resolve(root,"src/data/kssr/"+name+".json"));
const sha=b=>createHash("sha256").update(b).digest("hex");
const fileSha=p=>sha(fs.readFileSync(p));
const mandatory=["src/components/lesson/StudioDraftJourney.jsx","src/components/lesson/DataDiagram.jsx","src/data/kssr/dataStudioSpec.mjs","src/data/kssr/dataStoryPreflight.mjs","src/lib/storyDiagramPreflight.mjs","src/data/kssr/dataStoryArt.json","src/data/kssr/draf-studio-bab8.json"];
function validSource(input){
 if(!input||!mandatory.every(k=>Object.hasOwn(input,k)))return false;
 return Object.entries(input).every(([k,v])=>/^(?:src\/|base44\/shared\/|public\/studyquest-draft\/data\/|tailwind\.config\.js$|package-lock\.json$)/.test(k)&&!k.split("/").includes("..")&&fs.existsSync(path.resolve(root,k))&&fileSha(path.resolve(root,k))===v);
}
const selected=process.argv.find(x=>x.startsWith("--mission="))?.slice(10);
const scope=process.argv.includes("--author")?"author":"visual";
const target=process.argv.find(x=>x.startsWith("--evidence-root="))?.slice(16);
const ds=read("draf-studio-bab8").filter(d=>!selected||d.id===selected);
if(!ds.length)throw Error("Subtopik Data tidak disokong.");
const proofFile=path.resolve(root,"docs/studyquest/evidence/bab8-data-art-render-receipt-2026-12-15.json");
const proof=fs.existsSync(proofFile)?readAbs(proofFile):null;
const clips=read("dataLedaClips"),takes=read("dataGroupedTakes"),assetMap=read("dataStoryArt");
const forensicOK=()=>{
 if(!target||!proof)return !target;
 const t=path.resolve(target);
 const hash=f=>fileSha(path.resolve(t,f));
 try{
  if(!Object.entries(proof.buildFiles).every(([f,v])=>hash(f)===v))return false;
  if(!Object.entries(proof.rawReports).every(([f,v])=>hash(f)===v))return false;
  return Object.values(proof.missions).flatMap(v=>v.screens).every(s=>hash(s.screenshot)===s.screenshotSha256&&fs.readFileSync(path.resolve(t,s.screenshot)).readUInt32BE(16)===s.width);
 }catch{return false;}
};
for(const d of ds){
 const check=checkDataStoryPreflight(d,{clips:clips[d.id],takes:takes[d.id]});
 const sourceValid=scope!=="author"&&validSource(proof?.sourceHashes);
 const version=check.packet?await preflightVersion(scope==="author"?check.packet:{content:check.packet,sources:sourceValid?proof.sourceHashes:null}):null;
 const entry=sourceValid?proof?.missions?.[d.id]:null;
 const files=Object.fromEntries(Object.values(check.packet?.spec.art??{}).flatMap(a=>{
  const record=Object.values(assetMap[d.id]??{}).find(x=>x.url===a.url);
  if(!record||!/^\/studyquest-draft\/data\/[a-z-]+\.webp$/.test(record.url))return [];
  const f=path.resolve(root,"public"+record.url);
  return fs.existsSync(f)&&fileSha(f)===record.sha256?[[a.assetId,record.sha256]]:[];
 }));
 const safe=entry&&Object.keys(files).length===2&&forensicOK()&&sha(stablePreflightJSON(proof.buildFiles))===proof.buildHash&&entry.summary.fullRuns===8&&entry.summary.fallbackRuns>=1&&entry.summary.shortcomings.length===0&&entry.cases['asset-fallback']?.pass===true;
 const result=decideStoryDiagramReview(check,{scope,version,receipt:safe?entry:null,buildEvidence:safe?{buildHash:proof.buildHash,suiteHash:proof.suiteHash,assets:files}:null});
 console.log(JSON.stringify({id:d.id,scope,version,authoring:check.authoring,assetsReady:check.assetsReady,cards:check.ledger?.length,questions:check.ledger?.filter(x=>x.options).length,result}));
 if(scope==="author"?!check.authoring:!result.canReview)process.exitCode=1;
}

