import React,{useContext,useEffect,useRef,useState} from "react";
import {ArrowRight,Check,Coins,WalletCards} from "lucide-react";
import {MoneyPhoto} from "../lesson/MoneyPhotos";
import {sukuActionCue} from "@/lib/sukuActionCue.mjs";
import "../lesson/suku-next-cue.css";
import {WangVoice,WangNarration} from "./WangNarration";
import WangQuestion from "./WangQuestion";
import WangVisual from "./WangVisual";
import WangEquality from "./WangEquality";
import WangLedger from "./WangLedger";
import {WANG_BUTTON,WANG_PRIMARY} from "./wangButtons.mjs";
import {WANG_CUBA_TOUCH,newWangTouch,stepWangTouch,wangTouchCue,wangTouchTotal,wangPaymentQuestion,WANG_LEDGER_FIELDS} from "@/data/kssr/wangCubaTouch.mjs";
import {WANG_CUBA_SCRIPT,WANG_CUBA_AUDIO} from "@/data/kssr/wangCubaTouchAudio.mjs";

const label={dapat:"Dapat",belanja:"Belanja",simpan:"Simpan"};
const token="min-w-12 min-h-12 max-w-32 rounded-xl border border-emerald-800/40 bg-white p-2 disabled:opacity-50";
const well="rounded-xl border border-emerald-900/20 bg-emerald-50 p-3";
function PhotoLine({spec,indices,onPick,state,cue,empty="Tiada wang"}){
 return indices.length?<div className="flex flex-wrap justify-center gap-3" data-suku-actions={cue}>
  {indices.map(i=>onPick?<button key={i} type="button" className={token} aria-label={spec.pieces[i]+", keping "+(i+1)} aria-pressed={state.picked===i} onClick={()=>onPick(i)}>
   <MoneyPhoto value={spec.pieces[i]} showLabel/>
  </button>:<span key={i} className="inline-block max-w-28"><MoneyPhoto value={spec.pieces[i]} showLabel/></span>)}
 </div>:<p className="text-sm">{empty}</p>;
}
function SortBoard({spec,state,dispatch,cue}){
 const left=spec.pieces.map((_,i)=>i).filter(i=>!state.moved.includes(i));
 return <><div className={well}><h3 className="font-bold">Wang di kaunter</h3><PhotoLine spec={spec} indices={left} state={state}
   onPick={state.done?null:i=>dispatch({type:"piece",index:i})} cue={state.picked===null&&!state.done?cue:undefined}/></div>
  <div className="grid grid-cols-2 gap-3" data-suku-actions={state.picked!==null&&!state.done?cue:undefined}>
  {[["duit","Duit syiling",Coins,false],["kertas","Wang kertas",WalletCards,true]].map(([id,title,Icon,rings])=><button key={id} type="button"
   className={WANG_BUTTON+" min-h-24 w-full flex-col"} disabled={state.picked===null||state.done}
   onClick={()=>dispatch({type:"category",value:id})}><Icon size={20} aria-hidden="true"/>{title}
   <span className="flex flex-wrap justify-center gap-1">{state.moved.filter(i=>spec.pieces[i].startsWith("RM")===rings).map(i=><span key={i} className="inline-block max-w-12">
    <MoneyPhoto value={spec.pieces[i]}/></span>)}</span></button>)}
  </div></>;
}
function LedgerBoard({spec,state,dispatch,cue}){
 return <div className={well}>
  <h3 className="mb-2 font-bold">Buku catatan Aina</h3>
  <div className="grid grid-cols-3 gap-3" data-suku-actions={!state.done?cue:undefined}>
  {WANG_LEDGER_FIELDS.map(field=><button key={field} className={WANG_BUTTON+" flex-col sm:px-2"} type="button" aria-pressed={state.picked===field} disabled={state.done}
    onClick={()=>dispatch({type:"field",value:field})}>
    <span>{label[field]}</span><span className="font-bold">{spec.entries[field]||"—"}</span>{state.picked===field&&<Check size={17} aria-hidden="true"/>}
  </button>)}
  </div></div>;
}
function SavingsBoard({spec,state,dispatch,cue}){
 if(!state.balance)return <>
  <WangLedger entries={spec.entries}/>
  <div className="flex flex-wrap justify-center gap-2" data-suku-actions={cue}>
   {spec.choices.map(value=><button key={value} type="button" className={WANG_BUTTON}
    onClick={()=>dispatch({type:"balance",value})}>{value}</button>)}
  </div>
 </>;
 const ledger=state.done?{...spec,entries:{...spec.entries,simpan:state.balance}}:spec;
 return <><p className="text-lg font-bold">Baki: {spec.entries.dapat} − {spec.entries.belanja} = {state.balance}</p>
  <LedgerBoard spec={ledger} state={state} dispatch={dispatch} cue={cue}/></>;
}
function MoveBoard({spec,state,dispatch,cue}){
 const left=spec.pieces.map((_,i)=>i).filter(i=>!state.moved.includes(i));
 const dest={belonging:"Dompet",payment:"Wang dibayar",prices:"Jumlah harga",compare:"Jumlah harga",exchange:"Wang ganti"}[spec.kind]||"Dulang";
 const orig={payment:"Dalam dompet",prices:"Harga barang",compare:"Harga barang",exchange:"Pilihan wang"}[spec.kind]||"Wang yang ada";
 const handle=state.done?null:i=>dispatch({type:"piece",index:i});
 return <>
  {spec.source?.length>0&&<WangVisual groups={[spec.source]} labels={[spec.kind==="exchange"?"Wang asal":"Dalam dompet"]}/>}
  <div className="grid gap-3 sm:grid-cols-2">
   <div className={well}><h3 className="mb-2 font-bold">{orig}</h3><PhotoLine spec={spec} indices={left} state={state} onPick={handle} cue={!state.done?cue:undefined}/></div>
   <div className={well}><h3 className="mb-2 font-bold">{dest}</h3>{spec.kind==="target40"&&<p className="mb-2 font-bold">Jumlah di dulang: {wangTouchTotal(spec,state)} sen</p>}<PhotoLine spec={spec} indices={state.moved} state={state} onPick={handle}
    cue={state.notice==="wrongExchange"?cue:undefined}/></div>
  </div>
 </>;
}
export default function WangCuba({index,data,primaryText,onSuccess}){
 const {enabled,mission}=useContext(WangVoice);
 const spec=WANG_CUBA_TOUCH[mission]?.[index];
 const [state,setState]=useState(newWangTouch),[question,setQuestion]=useState(false),[ended,setEnded]=useState(null);
 const [replay,setReplay]=useState(0);
 const questionRef=useRef(null);
 const cue=spec?wangTouchCue(spec,state):null, clip=WANG_CUBA_AUDIO[cue];
 const audioKey=[cue,replay].join(":");
 const showExchange=Boolean(spec?.showEquality&&state.done);
 const directFinish=spec?.kind==="target40"||spec?.kind==="baki-simpan";
 const glow=sukuActionCue({key:audioKey,endedKey:ended,enabled,hasAudio:Boolean(clip)});
 useEffect(()=>{if(question)questionRef.current?.focus();},[question]);
 const dispatch=action=>{const result=stepWangTouch(spec,state,action);if(result===state)return;setState(result);if(wangTouchCue(spec,result)===cue&&result.notice)setReplay(v=>v+1);};
 if(!spec||question)return <div ref={questionRef} tabIndex={-1}>
  <WangQuestion data={wangPaymentQuestion(data,spec,state)} audioSlot={"cuba-"+index} primaryText={primaryText} onSuccess={onSuccess}/>
 </div>;
 const Board=spec.kind==="sort"?SortBoard:spec.kind==="ledger"?LedgerBoard:spec.kind==="baki-simpan"?SavingsBoard:MoveBoard;
 return <section aria-label="Latihan sentuh wang" className="mx-auto max-w-2xl space-y-3 text-center">
  <h2 className="text-xl font-black">{spec.kind==="target40"?"Cukupkan 40 sen":spec.kind==="baki-simpan"?(state.balance?"Catat simpanan":"Kira baki"):"Cuba dengan wang"}</h2>
  {cue&&<WangNarration key={audioKey} slot={cue} clipUrl={clip} onStatus={status=>{
   if(status==="ended")setEnded(audioKey);else if(status==="playing")setEnded(null);
  }}/>}
  <p className="text-lg font-semibold" role="status">{WANG_CUBA_SCRIPT[cue]}</p>
  {enabled&&clip&&<button type="button" className={WANG_BUTTON} onClick={()=>setReplay(v=>v+1)}>Dengar semula</button>}
  {showExchange?<><WangEquality groups={[spec.source,state.moved.map(i=>spec.pieces[i])]}/>
   <p className="text-lg font-black">50 sen + 50 sen = {cue==="exchange100Note"?"RM1":"5 keping 20 sen"}</p></>:<Board spec={spec} state={state} dispatch={dispatch} cue={glow}/>}
  <p className="text-xs">Foto wang Malaysia: Bank Negara Malaysia</p>
  {state.done&&<button type="button" className={WANG_PRIMARY} data-suku-next={glow} onClick={()=>directFinish?onSuccess(data.answer):setQuestion(true)}>
   <Check size={18} aria-hidden="true"/>{directFinish?primaryText:showExchange?"Bandingkan syiling":"Jawab soalan"}<ArrowRight size={18} aria-hidden="true"/>
  </button>}
 </section>;
}
