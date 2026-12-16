#!/usr/bin/env node
import {readFileSync} from "node:fs";
import {checkBentukStoryPreflight,bentukProfiles} from "../src/data/kssr/bentukStoryPreflight.mjs";
import {decideStoryDiagramReview,preflightVersion} from "../src/lib/storyDiagramPreflight.mjs";
const read=n=>JSON.parse(readFileSync(new URL("../src/data/kssr/"+n+".json",import.meta.url),"utf8"));
const rendererSources=["src/data/kssr/bentukGuidedPilot.mjs","src/components/lesson/BentukTriangleTouch.jsx","src/components/lesson/BentukGuidedPractice.jsx","src/components/lesson/StudioDraftJourney.jsx","src/components/lesson/BentukLessonFocus.jsx","src/data/kssr/bentukFocus.mjs","src/components/wang/WangNarration.jsx","src/components/lesson/DataTakeNarrator.jsx","src/lib/dataGroupedTake.mjs","src/components/lesson/BentukDiagram.jsx","src/components/lesson/BentukShapeMark.jsx","src/components/lesson/BentukPractice.jsx","src/data/kssr/bentukStudioSpec.mjs","src/data/kssr/bentukTask.mjs","src/data/kssr/bentukStoryPattern.mjs","src/data/kssr/bentukStoryPreflight.mjs","src/data/kssr/draftStudioAdapter.mjs","src/lib/storyDiagramPreflight.mjs","src/lib/storyDiagramContracts.mjs","src/index.css"].map(p=>readFileSync(new URL("../"+p,import.meta.url),"utf8"));
const selected=process.argv.find(x=>x.startsWith("--mission="))?.slice(10);
const scope=process.argv.includes("--author")?"author":"visual";
const [ds,vs,art,stems,clips,takes]=["draf-studio-bab7","draf-visual-bab7","bentukStoryMedia","bentukPreflightQuestionStems","bentukLedaClips","bentukGroupedTakes"].map(read);
const subset=ds.filter(d=>selected?d.id===selected:process.argv.includes("--all")||bentukProfiles[d.id]);
if(!subset.length)throw Error("Subtopik Bentuk tidak dikenali.");
for(const d of subset){
 const check=checkBentukStoryPreflight(d,vs[d.id],art[d.id],stems[d.id],clips[d.id],takes[d.id]);
 const result=decideStoryDiagramReview(check,{scope});
 console.log(JSON.stringify({id:d.id,scope,version:check.packet?await preflightVersion({content:check.packet,rendererSources}):null,authoring:check.authoring,assetsReady:check.assetsReady,cards:check.ledger?.length,questions:check.ledger?.filter(x=>x.options).length,result}));
 if(scope==="author"?!check.authoring:!result.canReview)process.exitCode=1;
}
