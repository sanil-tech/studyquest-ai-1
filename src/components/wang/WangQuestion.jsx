import React,{useContext,useState} from "react";
import {Check,ArrowRight} from "lucide-react";
import WangVisual from "./WangVisual";
import {WangNarration,WangVoice} from "./WangNarration";
import "./wangFocus.css";
import WangLedger from "./WangLedger";
import {wangQuestionPresentation} from "@/data/kssr/wangQuestionPresentation.mjs";
const control="min-h-11 rounded-xl border border-emerald-700 px-4 py-2 font-bold focus-visible:ring-2 focus-visible:ring-emerald-600";
const nextClass=control+" bg-emerald-900 text-white disabled:opacity-40";
export default function WangQuestion({data,primaryText,onSuccess,audioSlot}){
 const {enabled,mission,clips}=useContext(WangVoice);
 const [choice,setChoice]=useState(null),[sequence,setSequence]=useState(-1),[reading,setReading]=useState(null);
 const {options,reordered}=wangQuestionPresentation(mission,audioSlot,data.choices);
 const stem=audioSlot+"-stem";
 const segmented=Boolean(enabled&&audioSlot&&clips[mission+"--"+stem]&&options.every(x=>clips[mission+"--"+x.audioSlot]));
 const phrasing=sequence<0?stem:options[sequence]?.audioSlot;
 // If a segmented option is unavailable, never read a combined clip in the old order.
 const narrating=choice?audioSlot+(choice===data.answer?"-betul":"-hint"):segmented?phrasing:reordered?stem:audioSlot;
 function narrationStatus(state){
  if(!segmented||choice){setReading(null);return;}
  if(state==="playing"){setReading(sequence<0?null:sequence);return;}
  setReading(null);
  if(state==="ended"&&sequence<options.length-1)setSequence(v=>v+1);
 }
 function choose(value){setReading(null);setChoice(value);}
 const correct=choice===data.answer;
 const labels=data.labels ?? (data.choices[0]==="A"?data.choices:[]);
 const exchange=data.type==="wang-exchange";
 return <div className="mx-auto max-w-2xl space-y-3 text-center">
 {audioSlot&&<WangNarration slot={narrating} onStatus={narrationStatus}/>}
 <h2 className="text-xl font-black">{data.ask}</h2>
 {data.ledger ? <WangLedger field={data.ledger.field} entries={{...data.ledger.entries,...(correct?{[data.ledger.field]:data.answer}:{})}}/> : exchange
  ? <div className="space-y-3" aria-label="Bandingkan nilai wang">
      <WangVisual groups={[data.show[0]]} labels={[labels[0]]}/>
      <WangVisual groups={data.show.slice(1)} labels={labels.slice(1)}/>
    </div>
  : <WangVisual groups={data.show} labels={labels}/>}
 <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">{options.map(({value},i)=><button key={value} type="button" onClick={()=>choose(value)} disabled={correct} aria-pressed={choice===value} data-reading={!choice&&enabled&&reading===i?"true":undefined}
 className={control+" wang-answer-focus text-lg "+(choice===value?(correct?"bg-emerald-100 text-emerald-950":"border-amber-700 bg-amber-100 text-amber-950"):"bg-white text-emerald-950 disabled:opacity-65")}>{value}</button>)}</div>
 <p aria-live="polite" className="min-h-[2.5rem] rounded-xl bg-emerald-50 p-2 text-base font-bold text-emerald-950">{choice?(correct?"Betul! "+data.why:"Cuba lagi. "+data.hint):"Sentuh satu jawapan."}</p>
 <button disabled={!correct} onClick={()=>onSuccess(choice)} className={nextClass+" inline-flex items-center justify-center gap-2"}>{correct&&<Check size={18} aria-hidden/>}{primaryText}<ArrowRight size={18} aria-hidden/></button>
 </div>;
}
