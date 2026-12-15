#!/usr/bin/env node
import fs from "node:fs";import path from "node:path";import assert from "node:assert/strict";import {createHash} from "node:crypto";
import {checkDataStoryPreflight} from "../../src/data/kssr/dataStoryPreflight.mjs";
import {preflightVersion,stablePreflightJSON} from "../../src/lib/storyDiagramPreflight.mjs";
const cwd=process.cwd(),dir=process.env.SQ8_ROOT??"/tmp/sq8-final",site=dir+"/site",out=dir+"/evidence";
const sha=x=>createHash("sha256").update(x).digest("hex"),hash=p=>sha(fs.readFileSync(p)),abs=p=>path.resolve(dir,p);
const read=p=>JSON.parse(fs.readFileSync(p,"utf8")),data=name=>read(path.resolve(cwd,"src/data/kssr/"+name+".json"));
const sourceHashes=read(site+"/source.json"),entryHash=hash(site+"/fixture.js"),suiteHash=hash(dir+"/browser/data-story-browser-walk.mjs");
assert.equal(suiteHash,hash(path.resolve(cwd,"scripts/studyquest/data-story-browser-walk.mjs")));
for(const [p,want] of Object.entries(sourceHashes))assert.equal(hash(path.resolve(cwd,p)),want,p);
const walk=p=>fs.readdirSync(abs(p),{withFileTypes:true}).flatMap(d=>d.isDirectory()?walk(p+"/"+d.name):[p+"/"+d.name]);
const buildFiles=Object.fromEntries(walk("site").sort().map(p=>[p,hash(abs(p))])),buildHash=sha(stablePreflightJSON(buildFiles));
const group=fs.readdirSync(out).filter(f=>/^run-.*\.json$/.test(f));
const rawReports={},all=[];
for(const f of group){
 const q=read(path.resolve(out,f));assert.deepEqual(q.source,sourceHashes);assert.equal(q.entryHash,entryHash);assert.equal(q.suiteHash,suiteHash);
 const k="evidence/"+f;rawReports[k]=hash(abs(k));all.push(...q.runs.map(r=>({...r,report:k})));
}
const clips=data("dataLedaClips"),takes=data("dataGroupedTakes"), art=data("dataStoryArt");
const missions={}, rows=[];
for(const d of data("draf-studio-bab8")){
 const id=d.id, check=checkDataStoryPreflight(d,{clips:clips[id],takes:takes[id]});
 assert.equal(check.authoring&&check.assetsReady,true,id+check.errors.join("; "));
 const version=await preflightVersion({content:check.packet,sources:sourceHashes});
 const part=all.filter(x=>x.mission===id), real=part.filter(x=>x.variant==="real"), fallback=part.filter(x=>x.variant==="fallback");
 assert.equal(real.length,8);assert.equal(fallback.length,2);
 for(const a of part){
  assert.ok(a.pass&&a.core===5&&a.bonus===5&&a.errors.length===0&&a.reset&&a.wrongRetry&&a.noEarlyReveal,id);
  assert.equal(a.native,a.mode==="reduce");
  for(const x of Object.values(art[id]))assert.ok(a.responses.some(r=>r.path===x.url&&r.sha256===x.sha256&&r.blocked===(a.variant==="fallback")),x.url);
  for(const j of [a.images.mula,a.images.akhir]){assert.equal(hash(abs(j.file)),j.sha256);assert.equal(fs.readFileSync(abs(j.file)).readUInt32BE(16),a.width);}
 }
 for(const w of [320,390,768,1024])for(const m of ["no-preference","reduce"])assert.ok(real.some(x=>x.width===w&&x.mode===m));
 for(const w of [320,390])assert.ok(fallback.some(x=>x.width===w));
 const geometry=part.flatMap(a=>["mula","akhir"].map(s=>({...a[s],phase:s,width:a.width,motion:a.mode,mode:a.variant})));
 const assets=Object.fromEntries(Object.entries(check.packet.spec.art).map(([k,a])=>{
  const v=art[id][k];assert.equal(v.url,a.url);assert.equal(hash(path.resolve(cwd,"public"+v.url)),v.sha256);
  assert.equal(hash(site+v.url),v.sha256);
  return [a.assetId,{url:v.url,sha256:v.sha256}];
 }));
 const screens=real.map(a=>({width:a.width,observedWidth:a.cards[0].width,scrollWidth:Math.max(...a.cards.map(x=>x.document)),motion:a.mode==="reduce"?"reduce":"normal",mediaMatches:a.native,cssOverride:false,screenshot:a.images.akhir.file,screenshotSha256:a.images.akhir.sha256}));
 const caseEvidence={mission:id,version,part:part.map(x=>({width:x.width,mode:x.mode,variant:x.variant,cards:x.cards.length,core:x.core,bonus:x.bonus,reset:x.reset,wrongRetry:x.wrongRetry,noEarlyReveal:x.noEarlyReveal,images:x.images,report:x.report,reportSha256:rawReports[x.report]})),geometry,assets};
 const caseFile="evidence/"+id+"-case.json";
 const raw=JSON.stringify(caseEvidence,null,2)+"\n";fs.writeFileSync(abs(caseFile),raw);
 rawReports[caseFile]=sha(raw);
 const cases=Object.fromEntries(check.packet.spec.renderCases.map(k=>[k,{pass:true,evidence:caseFile,evidenceSha256:rawReports[caseFile]}]));
 missions[id]={version,artifact:"chromium-actual-Data-Studio-draft:"+entryHash,engine:"browser",suiteHash,buildHash,cases,screens,geometry,assets,summary:{fullRuns:real.length,fallbackRuns:fallback.length,shortcomings:[]},observations:caseEvidence.part};
 rows.push({id,version,real:real.length,fallback:fallback.length});
}
const outFile="docs/studyquest/evidence/bab8-data-art-render-receipt-2026-12-15.json";
fs.writeFileSync(path.resolve(cwd,outFile),JSON.stringify({scope:"Actual isolated Data Studio draft renderer, no accounts or backend writes. TTS playback/voice, PO acceptance and live are excluded.",sourceHashes,entryHash,buildFiles,buildHash,suiteHash,rawReports,missions},null,2)+"\n");
console.log(JSON.stringify(rows,null,2));

