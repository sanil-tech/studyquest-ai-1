import React,{useContext,useState} from "react";
import {Check,ArrowRight} from "lucide-react";
import WangVisual from "./WangVisual";
import {WangNarration,WangVoice} from "./WangNarration";
import "./wangFocus.css";
import WangLedger from "./WangLedger";
import {WANG_PRIMARY} from "./wangButtons.mjs";
import {wangQuestionPresentation,wangStationeryPanel} from "@/data/kssr/wangQuestionPresentation.mjs";
import {wangGroupedTake,wangSpokenChoice} from "@/data/kssr/wangGroupedTakes.mjs";
import stationery from "@/assets/images/catat-wang-pensel-pelekat.jpg";
const control="min-h-11 rounded-xl border border-emerald-700 px-4 py-2 font-bold focus-visible:ring-2 focus-visible:ring-emerald-600";

export default function WangQuestion({data,primaryText,onSuccess,audioSlot}){
 const {enabled,mission,clips}=useContext(WangVoice);
 const [choice,setChoice]=useState(null),[sequence,setSequence]=useState(-1),[reading,setReading]=useState(null);
 const {options,reordered}=wangQuestionPresentation(mission,audioSlot,data.choices);
 const showStationery=options.length===2&&options.every(({value})=>wangStationeryPanel(mission,audioSlot,value)!==null);
 const take=enabled&&!choice?wangGroupedTake(mission,audioSlot,data.ask,options.map(x=>x.value)):null;
 const stem=audioSlot+"-stem";
 const segmented=Boolean(!take&&enabled&&audioSlot&&clips[mission+"--"+stem]&&options.every(x=>clips[mission+"--"+x.audioSlot]));
 const phrasing=sequence<0?stem:options[sequence]?.audioSlot;
 // If a segmented option is unavailable, never read a combined clip in the old order.
 const narrating=choice?audioSlot+(choice===data.answer?"-betul":"-hint"):take?audioSlot:segmented?phrasing:reordered?stem:audioSlot;
 function narrationStatus(state){
  if(take){if(state!=="playing")setReading(null);return;}
  if(!segmented||choice){setReading(null);return;}
  if(state==="playing"){setReading(sequence<0?null:sequence);return;}
  setReading(null);
  if(state==="ended"&&sequence<options.length-1)setSequence(v=>v+1);
 }
 function choose(value){setReading(null);setChoice(value);}
 const correct=choice===data.answer;
 const labels=data.labels ?? (data.choices[0]==="A"?data.choices:[]);
 const exchange=data.type==="wang-exchange";
 const threeLedgerChoices=options.length===3&&["Dapat","Belanja","Simpan"].every(label=>options.some(x=>x.value===label));
 return <div className="mx-auto max-w-2xl space-y-3 text-center">
 {audioSlot&&<WangNarration slot={narrating} clipUrl={take?.url} onStatus={narrationStatus}
   reportPauses={Boolean(take)} replay={Boolean(take)} onTime={take?time=>setReading(wangSpokenChoice(take,time)):undefined}/>}
 <h2 className="text-xl font-black">{data.ask}</h2>
 {data.ledger ? <WangLedger field={data.ledger.field} entries={{...data.ledger.entries,...(correct?{[data.ledger.field]:data.answer}:{})}}/> : exchange
  ? <div className="space-y-3" aria-label="Bandingkan nilai wang">
      <WangVisual groups={[data.show[0]]} labels={[labels[0]]}/>
      <WangVisual groups={data.show.slice(1)} labels={labels.slice(1)}/>
    </div>
  : showStationery ? null : <WangVisual groups={data.show} labels={labels}/>}
 <div data-suku-choice-group className={showStationery?"mx-auto grid max-w-sm grid-cols-2 gap-2 sm:gap-3":threeLedgerChoices?"grid grid-cols-1 gap-2 sm:grid-cols-3":"grid grid-cols-1 gap-2 sm:grid-cols-2"}>{options.map(({value},i)=><button key={value} type="button" onClick={()=>choose(value)} disabled={correct} aria-pressed={choice===value} data-reading={!choice&&enabled&&reading===i?"true":undefined}
 className={control+" wang-answer-focus text-lg "+(choice===value?(correct?"bg-emerald-100 text-emerald-950":"border-amber-700 bg-amber-100 text-amber-950"):"bg-white text-emerald-950 disabled:opacity-65")+(showStationery?" !px-2":"")}>
 {showStationery&&<span className="mx-auto mb-2 block aspect-[688/768] max-w-28 overflow-hidden rounded-lg bg-amber-50">
  <img src={stationery} alt="" width={1376} height={768} draggable={false}
   className="block h-auto w-[200%] max-w-none" style={{marginLeft:wangStationeryPanel(mission,audioSlot,value)===1?"-100%":"0"}}/>
 </span>}
 {value}</button>)}</div>
 <p aria-live="polite" className="min-h-[2.5rem] rounded-xl bg-emerald-50 p-2 text-base font-bold text-emerald-950">{choice?(correct?"Betul! "+data.why:"Cuba lagi. "+data.hint):"Sentuh satu jawapan."}</p>
 <button type="button" disabled={!correct} onClick={()=>onSuccess(choice)} className={WANG_PRIMARY}>{correct&&<Check size={18} aria-hidden/>}{primaryText}<ArrowRight size={18} aria-hidden/></button>
 </div>;
}
