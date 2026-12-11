import React from "react";
import {Flag,Compass,PencilLine,Layers,Sparkles} from "lucide-react";
import {ADD_SUB_STOPS} from "@/data/kssr/tambahTolakTahun1.mjs";
import "./studyQuestPreviewCards.css";

const icons=[Flag,Compass,PencilLine,Layers,Sparkles];
/** Studio-only navigation, visually patterned after the Number chapter's Jejak Suku. */
export default function StudyQuestPreviewTrail({stage,onSelect,done,furthest=4,compact=false}) {
  return <nav className="sq-preview-trail" data-compact={compact||undefined} aria-label="Jejak Suku">
    <div className="sq-preview-trail-header">
      <div><p className="sq-preview-trail-title">Jejak Suku</p>
        {(!compact||done)&&<p className="sq-preview-trail-current">{done?"Misi selesai!":"Kamu di sini: "+ADD_SUB_STOPS[stage]}</p>}</div>
      <span className="sq-preview-trail-count" aria-label={"Hentian "+(stage+1)+" daripada 5"}>{stage+1} / 5</span>
    </div>
    <ol className="sq-preview-trail-stops">
      {icons.map((Icon,i)=><li key={ADD_SUB_STOPS[i]}>
        <button type="button" className="sq-preview-stop" data-status={i===stage?"here":i>furthest?"locked":"other"} disabled={i>furthest} aria-current={i===stage?"step":undefined} onClick={()=>onSelect(i)}>
          <span className="sq-preview-stop-icon"><Icon aria-hidden="true" size={18}/></span>
          <span>{ADD_SUB_STOPS[i]}</span>
        </button>
      </li>)}
    </ol>
  </nav>;
}
