#!/usr/bin/env node
import {readFileSync} from "node:fs";
import {checkDataStoryPreflight} from "../src/data/kssr/dataStoryPreflight.mjs";
import {decideStoryDiagramReview,preflightVersion} from "../src/lib/storyDiagramPreflight.mjs";
const read=n=>JSON.parse(readFileSync(new URL("../src/data/kssr/"+n+".json",import.meta.url),"utf8"));
const selected=process.argv.find(x=>x.startsWith("--mission="))?.slice(10);
const scope=process.argv.includes("--author")?"author":"visual";
const ds=read("draf-studio-bab8").filter(d=>!selected||d.id===selected);
if(!ds.length)throw Error("Subtopik Data tidak disokong.");
const clips=read("dataLedaClips"),takes=read("dataGroupedTakes");
for(const d of ds){
 const check=checkDataStoryPreflight(d,{clips:clips[d.id],takes:takes[d.id]});
 const result=decideStoryDiagramReview(check,{scope});
 console.log(JSON.stringify({id:d.id,scope,version:check.packet?await preflightVersion(check.packet):null,authoring:check.authoring,assetsReady:check.assetsReady,cards:check.ledger?.length,questions:check.ledger?.filter(x=>x.options).length,result}));
 if(scope==="author"?!check.authoring:!result.canReview)process.exitCode=1;
}
