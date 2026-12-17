import React,{lazy,Suspense,useContext,useState} from "react";
import {WangNarration,WangVoice} from "@/components/wang/WangNarration";
import {spokenChoicePlan} from "@/lib/spokenChoicePlan.mjs";
import DataTakeNarrator from "./DataTakeNarrator";
import SpokenChoiceButtons from "./SpokenChoiceButtons";
import {bentukPlacePrompt,bentukSavePrompt,bentukStepPrompt,bentukTaskAudioState,bentukRetry} from "@/data/kssr/bentukStudioSpec.mjs";
import {WANG_BUTTON} from "@/components/wang/wangButtons.mjs";
import BentukDiagram from "./BentukDiagram";
import ShapeMark,{shapeToken} from "./BentukShapeMark";
import {bentukTaskReducer,emptyBentukTask,isCreativeBentuk,bentukChoiceIndices,bentukCorrectFeedback} from "@/data/kssr/bentukTask.mjs";
const SolidModel=lazy(()=>import("./BentukSolidModel"));
const btn=WANG_BUTTON+" flex min-h-14 flex-col items-center justify-center leading-tight";
const markers={"Muka atas":"muka-atas","Sisi kanan bertanda":"sisi-kanan","Bucu depan bertanda":"bucu-depan","Tapak atas":"tapak-atas","Tapak bawah":"tapak-bawah","Bahagian sekeliling silinder":"lengkung","Sisi depan":"sisi-depan","Bucu depan":"bucu-depan","Muka depan":"muka-depan","Permukaan atas":"tapak-atas","Bahagian melengkung":"lengkung","Permukaan bawah":"tapak-bawah","Lengkung bulatan":"lengkung","Sisi segi tiga":"sisi-bawah","Sisi segi empat sama":"sisi-kanan","Bucu atas":"bucu-atas","Bucu kiri bawah":"bucu-kiri","Bucu kanan bawah":"bucu-kanan","Sisi atas":"sisi-atas","Sisi kanan":"sisi-kanan","Sisi bawah":"sisi-bawah","Sisi kiri":"sisi-kiri","Garisan bawah":"sisi-bawah","Titik atas":"bucu-atas","Bahagian tengah":"muka-tengah"};
function optionToken(task,o){
 const name=shapeToken(o)||task.visual?.form;
 return name&&markers[o]?name+"@"+markers[o]:name;
}
export default function BentukPractice({task,onFinish,clips={},groupedTakes={},taskIndex=0,tapObjects=false}){
 const [state,set]=useState(emptyBentukTask);
 const creative=isCreativeBentuk(task);
 const {enabled:voice}=useContext(WangVoice);
 const [replay,setReplay]=useState(0),[completion,setCompletion]=useState("");
 const key="cuba-"+taskIndex;
 const {stem,optionsPrefix}=bentukTaskAudioState(task,state,key);
 const take=optionsPrefix?groupedTakes[optionsPrefix]:null;
 const optionIndices=bentukChoiceIndices(task,state);
 const choices=optionIndices.map(i=>task.items[i]);
 const skipped=task.items.flatMap((_,i)=>optionIndices.includes(i)?[]:[i]);
 const originalPlan=!take&&optionsPrefix?spokenChoicePlan(clips,optionsPrefix,task.items,stem):null;
 const plan=originalPlan?.filter(s=>s.option===null||optionIndices.includes(s.option)).map(s=>({...s,option:s.option===null?null:optionIndices.indexOf(s.option)}));
 const visibleOption=i=>i===null||!optionIndices.includes(i)?null:optionIndices.indexOf(i);
 const spoken=Boolean(voice&&clips[stem]);
 const focused=!spoken||completion===stem+":"+replay;
 const creativeCount=Object.keys(state.placed).length;
 const highlight=(active)=>active&&focused?"ready":undefined;
 const renderOption=(o,i)=>{
  const token=optionToken(task,o);
  const mark=token&&<ShapeMark token={token} width={48} tone={i}/>;
  return <span className="flex items-center justify-center gap-1">{token&&task.visual?.solidModels?<Suspense fallback={mark}><SolidModel kind={token} size={48} tone={i}/></Suspense>:mark}<span>{o}</span></span>;
 };
 const instruction=state.done?bentukCorrectFeedback(task.feedback):state.wrong?bentukRetry(task):creative&&state.held?bentukPlacePrompt:
  creative&&creativeCount>=task.completion.minPlaced?bentukSavePrompt:bentukStepPrompt(task,creative?creativeCount:state.picked.length);
 function act(type,value){
  const next=bentukTaskReducer(task,state,{type,value});set(next);if(next!==state)setReplay(v=>v+1);
  if(next.done&&!state.done)onFinish();
 }
 const pieces=state.picked.map(shapeToken).filter(Boolean);
 return <div className="space-y-3">
 {!state.done&&!take&&!plan&&clips[stem]&&<WangNarration key={stem+":"+replay} slot={stem} clipUrl={clips[stem]} playbackRate={.88}
  onStatus={status=>{if(["ended","blocked","disabled"].includes(status))setCompletion(stem+":"+replay);else setCompletion("");}}/>}
 <p className="font-bold" role={state.wrong?"status":undefined}>{instruction}</p>
 {(!tapObjects||state.done)&&<BentukDiagram spec={task.visual} done={state.done} placed={pieces}/>}
 {creative?<div className="space-y-3">
  {!state.done&&state.held&&<p role="status">Dipilih: {state.held}</p>}
  <div role="group" aria-label="Ruang susunan" className="grid grid-cols-3 gap-2">{Array.from({length:task.completion.maxPlaced},(_,i)=>{
   const item=state.placed[i];
   const label=item?"Tempat "+(i+1)+": "+item+(state.done?"":". Sentuh untuk keluarkan."):"Letak di tempat "+(i+1);
   return <button type="button" className={btn} key={i} disabled={state.done||!item&&!state.held} data-suku-next={highlight(!item&&Boolean(state.held))} aria-label={label} onClick={()=>act(item?"remove":"place",i)}>
   <ShapeMark width={58} token={item?shapeToken(item):null}/><span>{item||"Tempat "+(i+1)}</span></button>;
  })}</div>
 </div>:state.picked.length>0&&!(state.done&&task.visual?.feedbackRows)&&<p role="status">Dipilih: {state.picked.join(" · ")}</p>}
 {!state.done&&(take?<DataTakeNarrator key={stem+":"+replay} take={take} skipping={skipped}>{({talking,groupCue})=><SpokenChoiceButtons choices={choices} label="Pilihan tindakan" active locked={false} selected={null} onChoose={i=>act("pick",choices[i])} renderChoice={renderOption} groupCue={groupCue} externalTalking={visibleOption(talking)}/>}</DataTakeNarrator>:plan?<SpokenChoiceButtons key={stem+":"+replay} plan={plan} choices={choices} label="Pilihan tindakan" active locked={false} selected={null} onChoose={i=>act("pick",choices[i])} renderChoice={renderOption} replayLabel="Dengar arahan dan pilihan semula" rate={.88}/>:<div role="group" aria-label="Pilihan tindakan" className="grid grid-cols-2 gap-2 sm:grid-cols-3" data-suku-actions={highlight(!state.held)}>
 {choices.map((o,i)=><button type="button" key={o} className={btn} aria-pressed={creative?state.held===o:undefined} onClick={()=>act("pick",o)}>
 {renderOption(o,i)}</button>)}
 </div>)}
 {creative&&!state.done&&Object.keys(state.placed).length>=task.completion.minPlaced&&<button type="button" className={WANG_BUTTON} data-suku-next={highlight(true)} onClick={()=>act("finish")}>Simpan reka bentuk</button>}
 {creative&&!state.done&&Object.keys(state.placed).length>0&&<button type="button" className={WANG_BUTTON} onClick={()=>act("reset")}>Susun semula</button>}
 </div>;
}