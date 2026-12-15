#!/usr/bin/env node
import {readFileSync,writeFileSync} from "node:fs";
import {buildStudioDraftSpec} from "../src/data/kssr/draftStudioAdapter.mjs";
import {prepareMassPreview,prepareMassQuestions} from "../src/lib/sukatanMassPreview.mjs";
import {validateStoryDiagramPreflight,decideStoryDiagramReview,preflightVersion} from "../src/lib/storyDiagramPreflight.mjs";
const json=p=>JSON.parse(readFileSync(new URL("../"+p,import.meta.url),"utf8"));
export function readStudioPreflight({chapter=6,mission="ukur-jisim"}={}){
 const d=json("src/data/kssr/draf-studio-bab"+chapter+".json").find(m=>m.id===mission);
 if(!d?.preflight)throw Error("Spesifikasi preflight belum dikaitkan: "+mission);
 const clips=chapter===6?json("src/data/kssr/sukatanLedaClips.json")[mission]:{};
 const s=buildStudioDraftSpec(d,{topicNumber:chapter,topic:"Panjang, Jisim dan Isi Padu Cecair",skTitle:"Unit Bukan Piawai",diagrams:"sukatan-v1",clips});
 const media=prepareMassPreview(s.story.sukuJourney);
 return validateStoryDiagramPreflight(media,prepareMassQuestions(media,s.questions));
}
if(process.argv[1]&&new URL("file://"+process.argv[1]).href===import.meta.url){
 const opts=process.argv.slice(2);
 const check=readStudioPreflight();
 const version=check.packet?await preflightVersion(check.packet):null;
 const receiptPath=opts.find(x=>x.startsWith("--receipt="));
 const receipt=receiptPath?JSON.parse(readFileSync(receiptPath.slice(10),"utf8")):json("src/data/kssr/storyDiagramRenderEvidence.json")["ukur-jisim"];
 const purpose=opts.includes("--author")?"author":opts.includes("--full")?"full":"visual";
 const result=decideStoryDiagramReview(check,{version,receipt,scope:purpose});
 const bundle={...check,version,result};
 const output=opts.find(x=>x.startsWith("--json="));if(output)writeFileSync(output.slice(7),JSON.stringify(bundle,null,2)+"\n");
 console.log(JSON.stringify({version,authoring:check.authoring,cards:check.ledger?.length,audioPending:check.audioPending?.length,result},null,2));
 if(purpose==="author"?!check.authoring:!result.canReview)process.exitCode=1;
}
