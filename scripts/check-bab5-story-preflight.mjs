#!/usr/bin/env node
import {readFileSync} from "node:fs";
import {bab5Drafts,checkBab5StoryPreflight} from "../src/data/kssr/bab5StoryPreflight.mjs";
import {preflightVersion,decideStoryDiagramReview} from "../src/lib/storyDiagramPreflight.mjs";
const root=new URL("../",import.meta.url);
const deps=[
 "src/data/kssr/bab5StoryPreflight.mjs","src/lib/storyDiagramPreflight.mjs","src/lib/storyDiagramContracts.mjs",
 "src/data/kssr/kenaliWaktuDraft.mjs","src/data/kssr/kenaliJamDraft.mjs","src/data/kssr/sebutTulisWaktuDraft.mjs",
 "src/data/kssr/bab5KalendarDraf.mjs","src/data/kssr/matematikTahun1.js",
 "src/components/lesson/ReviewedStudioJourney.jsx","src/components/lesson/CalendarTimePanels.jsx",
 "src/components/lesson/ReadTimePanels.jsx","src/components/lesson/KenaliJamPanels.jsx",
 "src/components/lesson/kenaliJamVisualCue.css","src/components/lesson/KenaliWaktuAssessmentVisual.jsx",
 "src/components/lesson/KenaliWaktuDial.jsx","src/components/lesson/KenaliWaktuRoutineChoice.jsx",
 "src/components/lesson/SpokenChoiceButtons.jsx","src/lib/spokenChoicePlan.mjs","src/lib/kenaliWaktuTransferAudio.mjs",
 "src/lib/calendarAuditTiming.mjs","src/lib/kenaliWaktuDial.mjs","src/lib/kenaliWaktuAudit.mjs","src/lib/kenaliWaktuOpening.mjs",
 "src/lib/reviewedStudioJourney.mjs","src/index.css","tailwind.config.js","vite.config.js",
];
const sources=Object.fromEntries(deps.map(x=>[x,readFileSync(new URL(x,root),"utf8")]));
const scope=process.argv.includes("--author")?"author":process.argv.includes("--full")?"full":"visual";
const only=process.argv.find(x=>x.startsWith("--mission="))?.slice(10);
let count=0;
for(const [i,d] of bab5Drafts.entries()){
 const check=checkBab5StoryPreflight(d,i);
 if(only&&only!==check.packet?.mission)continue;
 count++;
 const version=check.packet?await preflightVersion({packet:check.packet,sources}):null;
 const result=decideStoryDiagramReview(check,{version,scope});
 console.log(JSON.stringify({id:check.packet?.mission,version,authoring:check.authoring,assetsReady:check.assetsReady,cards:check.ledger?.length,questions:check.ledger?.filter(x=>x.options).length,audioUnmapped:check.unmappedAudio?.length,result}));
 if(scope==="author"?!check.authoring:!result.canReview)process.exitCode=1;
}
if(!count)throw Error("Subtopik Bab 5 tidak disokong.");
