import React from "react";
import { createRoot } from "react-dom/client";
import { prepareTenLesson } from "../base44/shared/kenaliTenLearning.mjs";
import { TEN_IDENTITY } from "../base44/shared/studioSubtopicDraft.mjs";
import TenJourney from "../src/components/lesson/KenaliTenJourney.jsx";

function tone(seconds, hz) {
  const rate=8000, frames=rate*seconds, buf=new ArrayBuffer(44+frames*2), view=new DataView(buf);
  const put=(at,s)=>[...s].forEach((c,i)=>view.setUint8(at+i,c.charCodeAt(0)));
  put(0,"RIFF");view.setUint32(4,36+frames*2,true);put(8,"WAVE");put(12,"fmt ");
  view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);
  view.setUint32(24,rate,true);view.setUint32(28,rate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);
  put(36,"data");view.setUint32(40,frames*2,true);
  for(let i=0;i<frames;i++)view.setInt16(44+i*2,Math.sin(2*Math.PI*hz*i/rate)*2200,true);
  return URL.createObjectURL(new Blob([buf],{type:"audio/wav"}));
}
const lesson=prepareTenLesson({metadata:TEN_IDENTITY,blocks:["STORY_HOOK","LEARNING_OBJECTIVE","CONCEPT_CPA","WORKED_EXAMPLE","INTERACTIVE_PRACTICE","KNOWLEDGE_CHECK","KEY_TAKEAWAY","MISSION_COMPLETE"].map(block_type=>({block_type}))});
const fixture={ "question-0":tone(1,220),"answer-0":tone(5,355),"question-1":tone(3,440),"answer-1":tone(4,355),"question-2":tone(3,440) };
createRoot(document.querySelector("#root")).render(<><h1>QA sementara. Klip nada ujian, bukan Leda. Tiada simpanan.</h1><TenJourney lesson={lesson} fixtureAudio={fixture}/></>);

