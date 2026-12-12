import React,{useEffect,useRef,useState} from "react";
import {ArrowRight,Check,Volume2} from "lucide-react";
import {ADD_SUB_TOUCH,ADD_SUB_TOUCH_COPY,addSubTouchIntro,addSubTouchStart,addSubTouchSequence,addSubTouchMove,addSubTouchCue,addSubTouchResult} from "@/data/kssr/tambahTolakLatihanSentuh.mjs";
import {ADD_SUB_TOUCH_AUDIO} from "@/data/kssr/tambahTolakLatihanSentuhAudio.mjs";
import {sukuActionCue} from "@/lib/sukuActionCue.mjs";
import "@/components/lesson/suku-next-cue.css";

const action="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#174E37] px-4 py-2 font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
const tile="inline-grid min-h-11 min-w-11 place-items-center rounded-xl border-2 border-emerald-200 bg-white px-2 py-1 text-xl font-black text-emerald-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-60";
const box="grid min-w-0 justify-items-center gap-2 rounded-xl bg-emerald-50 p-2";
const countWord=(n,word)=>n+" "+word;

function Tiles({id,n,label,face,onMove,emphasize,cue,removed=[]}){
 return <section className={box} aria-label={label}><p className="text-center text-sm font-bold">{label}</p>
  <div className="flex flex-wrap justify-center gap-1.5" data-suku-actions={emphasize?cue:undefined}>
  {n>0?Array.from({length:n+removed.length},(_,i)=>i).filter(i=>!removed.includes(i)).map(i=><button key={i} type="button" className={tile} aria-label={label+", "+(i+1)} onClick={()=>onMove(id,i)}><span aria-hidden="true">{face}</span></button>):<span className="py-1 text-sm">Kosong</span>}
  </div>
 </section>;
}

function TouchBoard({model,sequence,index,move,cue,guide,takenBy}){
 const {type,a,b,n,icon}=model;
 const used=sequence.slice(0,index), current=sequence[index];
 const taken=k=>used.filter(x=>x===k).length;
 const row=(id,num,label,face=icon)=><Tiles id={id} n={num} label={label} face={face} onMove={move} cue={cue} removed={takenBy?.[id]} emphasize={guide&&current===id}/>;
 const progress=(n,label,face=icon)=><div className="flex flex-wrap items-center justify-center gap-1 rounded-xl bg-amber-50 p-2" role="status"><strong>{label}: {n}</strong><span aria-hidden="true">{face}</span></div>;
 if(type==="forward"||type==="back"){
  const pos=index?Number(used[index-1].slice(7)):a;
  // Ascending layout ensures left and right match the words in the recording.
  const values=Array.from({length:b+3},(_,i)=>Math.min(a,a+(type==="forward"?b:-b))-1+i);
  return <><p className="font-bold">Mula: {a} · Lompatan: {index}/{b}</p>
   <div className="flex max-w-full items-center gap-1 overflow-x-auto p-1" role="group" aria-label="Garis nombor" data-suku-actions={!guide?cue:undefined}>{values.map(v=><button type="button" key={v} aria-pressed={v===pos} data-suku-next={guide&&current==="number-"+v?cue:undefined} onClick={()=>move("number-"+v)} className={tile+" shrink-0"+(v===pos?" !bg-emerald-200":"")}>{v}</button>)}</div></>;
 }
 if((type==="story"||type==="story-sub")&&index===0)return <>
  <div className="flex flex-wrap items-center justify-center gap-3" aria-label="Boneka di pentas">
    <div className={box}><strong>Di pentas</strong><span aria-hidden="true">{icon.repeat(a)}</span></div>
    <div className={box}><strong>{type==="story"?"Datang":"Keluar"}</strong><span aria-hidden="true">{icon.repeat(b)}</span></div>
  </div>
  <div className="flex justify-center gap-2" data-suku-actions={cue} aria-label="Pilih operasi">{[["plus","+","Tanda tambah"],["minus","−","Tanda tolak"]].map(([k,sign,label])=><button type="button" key={k} className={tile} aria-label={label} onClick={()=>move(k)}>{sign}</button>)}</div></>;
 if(type==="join"||type==="story")return <>
  <div className="grid w-full grid-cols-2 gap-2">{row("group-a",a-taken("group-a"),"Kumpulan pertama")}{row("group-b",b-taken("group-b"),"Kumpulan kedua")}</div>
  {progress(taken("group-a")+taken("group-b"),"Sudah disatukan")}</>;
 if(type==="remove"||type==="story-sub")return <>{row("remove",a-taken("remove"),"Dalam kumpulan")}{progress(taken("remove"),"Sudah dikeluarkan")}</>;
 if(type==="groups")return <>{row("group-add",a-taken("group-add"),countWord(b,"kek cawan pada setiap dulang"),icon.repeat(b))}{progress(b*taken("group-add"),"Kek cawan yang dikumpul")}</>;
 if(type==="take-groups")return <>{row("group-sub",Math.floor(a/b)-taken("group-sub"),countWord(b,"kek cawan pada setiap dulang"),icon.repeat(b))}{progress(a-b*taken("group-sub"),"Kek cawan yang tinggal")}</>;
 const sa=a%10,sb=b%10,ta=Math.floor(a/10),tb=Math.floor(b/10);
 if(type==="place-add"||type==="carry")return <>
  <div className="grid w-full grid-cols-2 gap-2">{row("sa-add",sa+sb-taken("sa-add"),"Benda longgar")}{row("ten-add",ta+tb-taken("ten-add"),"Ikatan puluh","📦")}</div>
  {current==="make-ten"&&row("make-ten",1,"Tukar sepuluh benda longgar","🔟")}
  <div className="flex flex-wrap justify-center gap-2">{progress(taken("ten-add")+taken("make-ten"),"Ikatan dikumpul","📦")}{progress(taken("sa-add")-taken("make-ten")*10,"Yang longgar")}</div>
 </>;
 const opened=taken("open-ten");
 return <><div className="grid w-full grid-cols-2 gap-2">
  {row("sa-sub",sa+10*opened-taken("sa-sub"),"Benda longgar")}
  {current==="open-ten"?row("open-ten",ta,"Buka satu ikatan puluh","📦"):row("ten-sub",ta-opened-taken("ten-sub"),"Ikatan puluh","📦")}
 </div>
 <p role="status">{taken("sa-sub")} sa dan {taken("ten-sub")} puluh dikeluarkan.</p></>;
}

export default function AddSubTouchPractice({mission,voice,onFinish}){
 const [round,setRound]=useState(0),[started,start]=useState(false),[state,update]=useState(addSubTouchStart);
 const [heard,setHeard]=useState(null);const player=useRef(null);
 const model=ADD_SUB_TOUCH[mission]?.[round];
 const sequence=model?addSubTouchSequence(model):[];
 const done=state.steps>=sequence.length;
 const stepKey=state.wrong?"again":done?"done":addSubTouchCue(model,sequence[state.steps]);
 const slot=!started?mission+"-"+round:stepKey;
 const words=!started&&model?addSubTouchIntro(model):ADD_SUB_TOUCH_COPY[stepKey];
 const clip=ADD_SUB_TOUCH_AUDIO[slot]?.[1]===words?ADD_SUB_TOUCH_AUDIO[slot][0]:null;
 const key=round+":"+started+":"+slot;
 const cue=sukuActionCue({key,endedKey:heard,enabled:voice,hasAudio:Boolean(clip)});
 const replay=()=>{const node=player.current;if(!node)return;node.currentTime=0;void node.play().catch(()=>{});};
 useEffect(()=>{
  const node=player.current;if(!voice||!clip||!node)return;
  void node.play().catch(()=>{});
  return ()=>node.pause();
 },[clip,voice,key]);
 if(!model)return null;
 const touch=(token,id)=>update(v=>{
   if(id!==undefined&&v.takenBy?.[token]?.includes(id))return v;
   const next=addSubTouchMove(model,v,token);
   const takenBy=next.steps>v.steps&&id!==undefined?{...v.takenBy,[token]:[...(v.takenBy?.[token]||[]),id]}:v.takenBy;
   return {...next,takenBy};
 });
 return <section aria-label="Latihan sentuhan" className="grid min-w-0 justify-items-center gap-3 rounded-2xl border border-emerald-200 bg-white p-3 text-center sm:p-4">
  <h3 className="text-xl font-black">{round===0?"Cuba bersama Suku":"Cuba sendiri"} · {round+1}/2</h3>
  {voice&&clip&&<><audio data-suku-voice key={key} ref={player} src={clip} preload="auto" onPlaying={()=>setHeard(null)} onEnded={()=>{setHeard(key);if(state.wrong)update(v=>({...v,wrong:false}));}}/><button type="button" onClick={replay} aria-label="Dengar semula arahan Suku" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-emerald-50 px-3 font-bold"><Volume2 size={17} aria-hidden="true"/> Dengar semula</button></>}
  <p className="max-w-md text-lg" role={state.wrong?"status":undefined}>{words}</p>
  {!started?<button type="button" className={action} data-suku-next={cue} onClick={()=>start(true)}>Mula latihan <ArrowRight size={17} aria-hidden="true"/></button>:
   !done?<TouchBoard model={model} sequence={sequence} index={state.steps} takenBy={state.takenBy} move={touch} cue={cue} guide={round===0||state.wrong}/>:
   <>
    <div role="status" className="grid gap-1 rounded-xl bg-emerald-50 px-4 py-2 text-xl font-black">
      <span><Check className="mr-2 inline" size={20} aria-hidden="true"/> {model.type==="forward"||model.type==="back"?"Nombor terakhir":model.type==="borrow"||model.type==="remove"||model.type==="place-sub"||model.type==="story-sub"||model.type==="take-groups"?"Baki":"Jumlah"}: {addSubTouchResult(model)}</span>
      {model.type==="groups"&&round===1&&<p className="tabular-nums">{Array(model.a).fill(model.b).join(" + ")} = {addSubTouchResult(model)}</p>}
      {model.type==="take-groups"&&mission==="tolak-berturut"&&<p className="tabular-nums">{[model.a,...Array(model.n).fill(model.b)].join(" − ")} = {addSubTouchResult(model)}</p>}
      {!["forward","back"].includes(model.type)&&<span aria-hidden="true" className="max-w-56 break-all">{addSubTouchResult(model)<20?model.icon.repeat(addSubTouchResult(model)):"📦".repeat(Math.floor(addSubTouchResult(model)/10))+model.icon.repeat(addSubTouchResult(model)%10)}</span>}
    </div>
    <button className={action} type="button" data-suku-next={cue} onClick={()=>{if(round===1){onFinish();return;}setRound(1);start(false);update(addSubTouchStart());setHeard(null);}}>{round===0?"Cuba contoh baharu":"Jawab satu soalan"} <ArrowRight size={17} aria-hidden="true"/></button>
   </>}
 </section>;
}
