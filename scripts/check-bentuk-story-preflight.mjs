#!/usr/bin/env node
import {readFileSync} from "node:fs";
import {checkBentukStoryPreflight,bentukProfiles} from "../src/data/kssr/bentukStoryPreflight.mjs";
import {decideStoryDiagramReview,preflightVersion} from "../src/lib/storyDiagramPreflight.mjs";
const read=n=>JSON.parse(readFileSync(new URL("../src/data/kssr/"+n+".json",import.meta.url),"utf8"));
const selected=process.argv.find(x=>x.startsWith("--mission="))?.slice(10);
const scope=process.argv.includes("--author")?"author":"visual";
const [ds,vs,art,stems,clips,takes]=["draf-studio-bab7","draf-visual-bab7","bentukStoryMedia","bentukPreflightQuestionStems","bentukLedaClips","bentukGroupedTakes"].map(read);
const subset=ds.filter(d=>selected?d.id===selected:process.argv.includes("--all")||bentukProfiles[d.id]);
if(!subset.length)throw Error("Subtopik Bentuk tidak dikenali.");
for(const d of subset){
 const check=checkBentukStoryPreflight(d,vs[d.id],art[d.id],stems[d.id],clips[d.id],takes[d.id]);
 const result=decideStoryDiagramReview(check,{scope});
 console.log(JSON.stringify({id:d.id,scope,version:check.packet?await preflightVersion(check.packet):null,authoring:check.authoring,assetsReady:check.assetsReady,cards:check.ledger?.length,questions:check.ledger?.filter(x=>x.options).length,result}));
 if(scope==="author"?!check.authoring:!result.canReview)process.exitCode=1;
}
