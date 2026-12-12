import React,{useState} from "react";
import NumberAdventureTrail from "@/components/student/NumberAdventureTrail";
import {NUMBER_TEXTBOOK_STOPS} from "@/lib/numberLiveCatalog.mjs";
import {ADD_SUB_RELEASE_ORDER,ADD_SUB_SUBJECT,ADD_SUB_TOPIC,addSubTitle} from "../../base44/shared/reviewedAddSubRelease.mjs";
import manifest from "../../base44/shared/reviewedAddSubManifest.mjs";

const number=NUMBER_TEXTBOOK_STOPS.map((title,i)=>({id:"preview-n-"+i,topic_name:title}));
const operations=ADD_SUB_RELEASE_ORDER.map((id,i)=>({id:"preview-op-"+i,topic_id:ADD_SUB_TOPIC,subject_name:"Matematik",sp_code:manifest[id].sp,topic_name:addSubTitle(id)}));
const samples={};
for(const rows of [number,operations]){samples[rows[0].id]="completed";samples[rows[2].id]="in_progress";}
export default function AdminJejakCardsPreview(){
 const [chapter,select]=useState("number");
 return <main className="mx-auto max-w-5xl p-3">
  <div className="rounded-xl border bg-white p-3"><h1 className="text-xl font-bold">Pratonton kad Jejak Suku</h1><p>Contoh paparan sahaja. Kemajuan dan ganjaran murid sebenar tidak diubah.</p>
   <div className="sq-adventure-controls mt-2">
    <button type="button" aria-pressed={chapter==="number"} onClick={()=>select("number")}>Bab 1</button>
    <button type="button" aria-pressed={chapter==="add-sub"} onClick={()=>select("add-sub")}>Bab 2</button>
   </div>
  </div>
  <NumberAdventureTrail key={chapter} chapter={chapter} lessons={chapter==="number"?number:operations}
    subjectId={ADD_SUB_SUBJECT} topicId={ADD_SUB_TOPIC} statusForLesson={l=>samples[l.id]} preview/>
 </main>;
}
