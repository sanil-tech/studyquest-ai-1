import React,{useEffect,useId,useMemo,useRef,useState} from "react";
import {Link} from "react-router-dom";
import plan from "@/data/kenali-21-100-draf-disemak.json";
import Kp2027ActivityCard from "@/components/Kp2027ActivityCard";
import {Board} from "./KenaliHundredJourney";
import SukuTrail from "./SukuTrail";
import SukuVoiceToggle from "./SukuVoiceToggle";
import story from "@/assets/images/kenali-21-100-bekalan-benih.webp";
import {modelHundred} from "../../../base44/shared/kenaliHundred.mjs";
import {HundredVoice,useHundredReviewVoice,useHundredVoice,useHundredPrompt} from "./useHundredReviewVoice";
import {alternateOptions,makeKp2027HundredQuestions,hundredDraftStages,regroupFrame,ratusGroupingFrame,reverseTens,hundredVoiceDraft as words} from "@/lib/kp2027HundredDraft.mjs";
import "./suku-next-cue.css";
import "./kp2027HundredReview.css";

const primary="min-h-12 rounded-xl bg-emerald-800 p-3 font-bold text-white";
const secondary="min-h-12 rounded-xl border border-emerald-800 bg-white p-3 font-bold text-emerald-950";
const list=n=>Array.from({length:n},(_,i)=>i);
const ordinals=["pertama","kedua","ketiga"];
const questions=makeKp2027HundredQuestions(plan);
const practice={...modelHundred(42),options:["24","42","40"],correctIndex:1};
const recall=[28,53,80,100];

function Action({children,onClick,disabled=false}){
 const {busy,enabled,failed}=useHundredVoice();
 return <div className="sq-note-action"><button type="button" data-suku-next={disabled||busy?undefined:enabled&&!failed?"ready":"quiet"} className={primary} disabled={disabled} onClick={onClick}>{children}</button></div>;
}
function Line({values,current}) {
 return <ol className="kh27-line" aria-label="Garis nombor">{values.map(n=><li key={n} aria-current={n===current?"step":undefined}>{n}</li>)}</ol>;
}
function Place({trays,loose}) {
 return <div className="kh27-place" aria-label="Puluh dan sa">
   <div><strong>{trays} puluh</strong><span>{trays} dulang penuh</span></div>
   <div><strong>{loose} sa</strong><span>{loose===0?"Tiada benih di luar":loose+" benih di luar"}</span></div>
 </div>;
}
function Label({n}){
 const name=n===10?"sepuluh":n===20?"dua puluh":modelHundred(n).word;
 return <p role="status" className="kh27-number"><strong>{n}</strong><span>{name}</span></p>;
}
function Bridge({onNext}){
 const [seed,S]=useState(false);
 useHundredPrompt(seed?"bridge21":"bridge20");
 return <><p>{seed?words.bridge21:words.bridge20}</p>
   <Board trays={2} loose={seed?1:0} highlightSeed={seed?0:-1}/>
   <Place trays={2} loose={seed?1:0}/><Line values={[19,20,21,22,23]} current={seed?21:20}/><Label n={seed?21:20}/>
   <Action onClick={()=>seed?onNext():S(true)}>{seed?"Jom bilang lagi":"Letak satu benih"}</Action></>;
}
function Count({n,onNext}){
 const m=modelHundred(n),[trays,T]=useState(0),[loose,L]=useState(0);
 const total=trays*10+loose,done=total===n, countTray=trays<m.trays;
 const key=total?"n"+total+(!countTray&&loose===0?"|countLoose":""):n===24?"count24":"count79";
 useHundredPrompt(key);
 return <><p>{done?"Sebut nombor ini.":countTray?"Ketik dulang bertanda. Bilang sepuluh-sepuluh.":"Ketik benih bertanda. Bilang satu-satu."}</p>
   <div className={n===79?"kh27-board-tall":undefined}><Board {...m} interactive trayCount={trays} seedCount={loose} onTray={i=>{if(i===trays)T(i+1)}} onSeed={i=>{if(!countTray&&i===loose)L(i+1)}}/></div>
   <Place trays={trays} loose={loose}/>{total>=20&&n===24&&<Line values={[20,21,22,23,24]} current={total}/>}
   {total>=70&&n===79&&<Line values={total<75?[70,71,72,73,74]:[75,76,77,78,79]} current={total}/>}
   {total>=10&&<Label n={total}/>}
   {done&&<Action onClick={onNext}>{n===24?"Ke nombor 51–100":"Lihat cara menjadi seratus"}</Action>}</>;
}
function HundredHouse({onNext}){
 const [phase,P]=useState("ready");
 const m=ratusGroupingFrame(phase),moving=phase==="moving",done=phase==="done";
 const voice=useHundredVoice();
 const [timing,D]=useState(null),[pending,W]=useState(false);
 useHundredPrompt(done?"ratusDone":phase==="ready"?"ratusReady":null);
 useEffect(()=>{
  if(!moving)return;
  const timer=setTimeout(()=>P("done"),(timing??1.4)*1000+450);
  return ()=>clearTimeout(timer);
 },[moving,timing]);
 useEffect(()=>{if(!voice.enabled&&(pending||moving)){W(false);P("done");}},[voice.enabled,pending,moving]);
 const move=()=>{
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  W(true);
  if(!voice.play("ratusMove",{onStart:seconds=>{W(false);D(seconds||1.4);P("moving");},onFinish:()=>{W(false);P("done");}})){
   W(false);D(null);P(reduced?"done":"moving");
  }
 };
 return <section aria-label="Peralihan puluh ke Rumah Ratus" className="space-y-3" data-ratus-phase={phase}>
  <h3 className="text-xl font-extrabold text-emerald-950">Dari Rumah Puluh ke Rumah Ratus</h3>
  <p>{done?words.ratusDone:moving?words.ratusMove:words.ratusReady}</p>
  <div className="kh27-houses" data-house-step={phase} style={timing?{"--kh27-move":timing+"s"}:undefined}>
   <div className="kh27-house"><strong>Rumah Ratus</strong><div className="kh27-house-space" data-place-rumah="ratus" aria-hidden="true">{phase==="ready"?"Kosong":""}</div></div>
   <div className="kh27-house"><strong>Rumah Puluh</strong><div className="kh27-house-space" data-place-rumah="puluh" aria-hidden="true">{done?"Tiada dulang":""}</div></div>
   <div className="kh27-tray-pack" aria-label={done?"Satu kumpulan seratus yang mengandungi sepuluh dulang penuh":"Sepuluh dulang penuh; setiap dulang ada sepuluh benih"}
     onAnimationEnd={e=>{if(moving&&timing===null&&e.target===e.currentTarget)P("done");}}>
    {list(10).map(i=><span className="kh27-pack-tray" key={i} aria-hidden="true">{list(10).map(j=><i key={j}/>)}</span>)}
   </div>
  </div>
  <div className="kh27-place kh27-place-three" aria-label="Ratus, puluh dan sa">
   <div><strong>{m.ratus} ratus</strong></div>
   <div><strong>{m.puluh} puluh</strong></div>
   <div><strong>{m.sa} sa</strong></div>
  </div>
  <p role="status" className="kh27-number"><strong>{m.total}</strong><span>{done?"seratus · jumlah masih sama":"benih keseluruhannya"}</span></p>
  <Action disabled={moving||pending} onClick={done?onNext:move}>{done?"Bilang ke belakang":moving?"Dulang sedang dipindahkan":"Kumpulkan 10 dulang"}</Action>
 </section>;
}
function Transfer({onNext}){
 const [phase,P]=useState("start");
 const frame=regroupFrame(phase);
 const voice=useHundredVoice();
 const [timing,D]=useState(null),[pending,W]=useState(false);
 useHundredPrompt(phase==="start"?"before99":phase==="loaded"?"beforeMove":phase==="done"?"after100":null);
 useEffect(()=>{
  if(phase!=="moving")return;
  const id=setTimeout(()=>P("done"),(timing??1.2)*1000+450);
  return()=>clearTimeout(id);
 },[phase,timing]);
 useEffect(()=>{if(!voice.enabled&&(pending||phase==="moving")){W(false);P("done");}},[voice.enabled,pending,phase]);
 const accept=()=>{
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  W(true);
  if(!voice.play("move",{onStart:seconds=>{W(false);D(seconds||1.2);P("moving");},onFinish:()=>{W(false);P("done");}})){
   W(false);D(null);P(reduced?"done":"moving");
  }
 };
 if(phase==="house")return <HundredHouse onNext={onNext}/>;
 return <div className="space-y-3" data-regroup-phase={phase}>
   <p>{phase==="start"?words.before99:phase==="loaded"?words.beforeMove:phase==="moving"?words.move:words.after100}</p>
   {phase==="start"||phase==="done"?<Board trays={frame.trays} loose={frame.loose} highlightTray={phase==="done"?9:-1}/>:<>
     <Board trays={9} loose={0} omitLoose/>
     <div className="kh27-transfer" data-moving={phase==="moving"} style={timing?{"--kh27-move":timing+"s"}:undefined}>
       <div><strong>10 benih di luar</strong><div className="kh27-transfer-base" aria-hidden="true"/></div>
       <div><strong>Dulang kosong</strong><div className="kh27-transfer-tray">{list(10).map(i=><span key={i}/>)}</div></div>
       <div className="kh27-moving-seeds" aria-hidden="true" onAnimationEnd={()=>{if(phase==="moving"&&timing===null)P("done")}}>
         {list(10).map(i=><i key={i}/>)}
       </div>
     </div>
   </>}
   {phase==="done"?<p className="kh27-number"><strong>100</strong><span>10 kumpulan sepuluh. Tiada sa di luar.</span></p>:<><Place trays={frame.trays} loose={frame.loose}/><Label n={frame.total}/></>}
   <Action disabled={phase==="moving"||pending} onClick={()=>phase==="start"?P("loaded"):phase==="loaded"?accept():P("house")}>{phase==="start"?"Letak satu benih lagi":phase==="loaded"?"Pindahkan sepuluh benih":phase==="moving"?"Benih sedang dipindahkan":"Lihat Rumah Ratus"}</Action>
 </div>;
}
function Backward({onNext}){
 const [i,I]=useState(0),n=reverseTens[i],last=i===reverseTens.length-1;
 useHundredPrompt(i===0?"reverse":"n"+n);
 const low=Math.max(0,Math.min(reverseTens.length-4,i-1));
 const visible=reverseTens.slice(low,low+4).slice().reverse();
 return <><p>{words.reverse}</p><Line values={visible} current={n}/>
   <Board trays={n/10} loose={0}/>
   <p role="status" className="kh27-number"><strong>{n}</strong><span>{n===10?"sepuluh":n===20?"dua puluh":modelHundred(n).word}</span></p>
   <Action onClick={()=>last?onNext():I(i+1)}>{last?"Ke Cuba":"← Bilang ke belakang"}</Action></>;
}
function OptionTask({q,onNext,stepLabel}) {
 const [selected,S]=useState(null),[speaking,A]=useState(null),[reading,R]=useState(false);
 const voice=useHundredVoice();
 const correct=selected===q.correctIndex;
 const {enabled,play,stop:stopAudio}=voice;
 const answered=useRef(false);
 const optionKeys=q.options.join(",");
 const optionClips=useMemo(()=>optionKeys.split(",").map((n,i)=>({key:"n"+n,cue:i})),[optionKeys]);
 const cues=useMemo(()=>({
  onQueueStart:()=>{A(null);R(true);},
  onCue:A,
  onFinish:()=>{A(null);R(false);}
 }),[]);
 const stop=()=>{stopAudio();A(null);R(false);};
 useEffect(()=>{
  if(!enabled){A(null);R(false);return;}
  if(!answered.current)play(["choose",...optionClips],cues);
  return stopAudio;
 },[enabled,play,stopAudio,optionClips,cues]);
 const read=()=>{
  if(reading){stop();return;}
  play(["choose",...optionClips],cues);
 };
 return <div className="space-y-3">
   {stepLabel&&<p className="text-sm font-bold">{stepLabel}</p>}
   <p>{words.choose}</p>
   <Board {...q}/>
   {voice.enabled&&!correct&&<button type="button" className={secondary} onClick={read}>{reading?"Henti bacaan pilihan":"Dengar pilihan"}</button>}
   {voice.failed&&<p role="status">Bacaan tidak bermula. Tekan Dengar pilihan untuk mencuba lagi.</p>}
   <div className="sq-choice-row" role="group" aria-label="Pilihan jawapan">{q.options.map((x,i)=><button type="button" key={x}
    className={correct&&selected===i?primary:secondary} data-kh27-spoken={speaking===i?true:undefined}
    aria-label={"Pilihan "+ordinals[i]+": "+x} disabled={correct}
    onClick={()=>{stop();const right=i===q.correctIndex;answered.current=right;S(i);play(right?["correct","n"+q.number]:["retry","choose",...optionClips],right?{}:cues);}}>{x}</button>)}</div>
   <p role="status">{selected!==null&&(correct?"Wah, betul! Jumlahnya "+q.number+".":words.retry)}</p>
   {correct&&<Action onClick={onNext}>Seterusnya</Action>}
 </div>;
}
function Write({onNext}){
 const [value,V]=useState(""),[result,R]=useState(null);const id=useId();
 const voice=useHundredVoice();useHundredPrompt("write");
 return <form className="space-y-3" onSubmit={e=>{e.preventDefault();if(value.trim()){const correct=value.trim()==="54";R(correct);voice.play(correct?"writeCorrect":"writeWrong");}}}>
  <p>{words.write}</p><Board trays={5} loose={4}/>
  <label className="block font-bold" htmlFor={id}>Tulis jumlah dalam angka</label>
  <input id={id} inputMode="numeric" autoComplete="off" value={value} maxLength={2} readOnly={result===true}
    className="min-h-12 w-full max-w-xs rounded-xl border border-emerald-800 p-2" onChange={e=>{V(e.target.value);R(null)}}/>
  {result!==true&&<button type="submit" className={primary} disabled={!value.trim()}>Semak angka</button>}
  {result!==null&&<p role="status">{result?"Bagus! Kamu tulis 54.":words.writeWrong}</p>}
  {result&&<Action onClick={onNext}>Ke Ingat</Action>}
 </form>;
}
function Recall({n,onNext,last}){
 const [open,O]=useState(false);const m=modelHundred(n);
 useHundredPrompt(open?"n"+n:"recall");
 return <><p>{words.recall}</p><Board {...m}/>
  {open?<><Place trays={m.trays} loose={m.loose}/><Label n={n}/><Action onClick={onNext}>{last?"Ke Pengukuhan":"Kad seterusnya"}</Action></>:
    <Action onClick={()=>O(true)}>Lihat jawapan</Action>}</>;
}
function Story(){
 return <img src={story} width="1080" height="720" alt="Suku Penyu membawa bekalan benih ke kebun." className="mx-auto block h-auto w-full max-w-lg rounded-2xl"/>;
}
export default function Kp2027HundredReview({onMap,onNextLesson}={}){
 const [stage,S]=useState(0),[index,I]=useState(0);
 const voice=useHundredReviewVoice();
 const title=useRef(null);
 const go=(s,i=0)=>{voice.stop();S(s);I(i)};
 useEffect(()=>{
  if(stage===0)voice.play("sapaan");
  if(stage===1)voice.play("misi");
  if(stage===5&&index===5)voice.play("coreDone");
  if(stage===6)voice.play("finish");
 },[stage,index,voice.play]);
 useEffect(()=>title.current?.focus(),[stage,index]);
 return <HundredVoice.Provider value={voice}><main className="kh27 mx-auto w-full min-w-0 max-w-3xl space-y-3 p-2 sm:p-4">
  {!onMap&&<><Link to="/admin/content-studio" className="inline-flex min-h-12 items-center text-sm font-bold text-emerald-950">Kembali ke Studio</Link>
  <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-950">Draf semakan beraudio · KP2027 SP 1.1.1. Tiada rekod murid disimpan.</p></>}
  <section className="kh-shell space-y-3 rounded-3xl border border-emerald-200 bg-[#fcfaf2] p-3 sm:p-5" aria-label="Kenali 21 hingga 100">
   <header className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-emerald-950 p-3 text-white">
    <div><p className="text-sm text-emerald-100">Kebun Suku Penyu</p><h1 tabIndex={-1} ref={title} className="text-xl font-extrabold">Kenali 21 hingga 100</h1></div>
    <SukuVoiceToggle enabled={voice.enabled} onToggle={voice.toggle} dark/>
   </header>
   {voice.enabled&&<div className="sq-note-action"><button type="button" className={secondary} disabled={voice.busy} onClick={voice.replay}>{voice.failed?"Dengar bacaan Suku":"Dengar semula Suku"}</button></div>}
   {stage>0&&<SukuTrail stage={Math.min(stage-1,4)} furthest={Math.min(stage-1,4)} complete={stage===6}/>}
   {stage===0&&<Kp2027ActivityCard kind="sapaan" title="Kenali 21 hingga 100"><Story/><p>{words.sapaan}</p><Action onClick={()=>go(1)}>Ke Misi</Action></Kp2027ActivityCard>}
   {stage===1&&<Kp2027ActivityCard kind="misi" title="Bantu labelkan benih Suku"><Story/><p>{words.misi}</p>
   <aside className="rounded-xl border border-amber-200 bg-amber-50 p-3"><strong>Cuba dengan benda sebenar</strong><p>Jika ada, susun sepuluh penutup botol dalam dua baris. Lima di atas, lima di bawah. Tiada bahan? Kita cuba bersama Suku.</p>{voice.enabled&&<button type="button" className={secondary} onClick={()=>voice.play("concrete")}>Dengar cara guna bahan</button>}</aside>
   <Action onClick={()=>go(2)}>Ke Teroka</Action></Kp2027ActivityCard>}
   {stage===2&&<Kp2027ActivityCard key={index} kind="teroka" title={index<2?"Bahagian 1 · 21–50":"Bahagian 2 · 51–100"} step={(index+1)+" / 5"}>
    {index===0?<Bridge onNext={()=>I(1)}/>:index===1?<Count n={24} onNext={()=>I(2)}/>:index===2?<Count n={79} onNext={()=>I(3)}/>:index===3?<Transfer onNext={()=>I(4)}/>:<Backward onNext={()=>go(3)}/>}
   </Kp2027ActivityCard>}
   {stage===3&&<Kp2027ActivityCard kind="cuba" title={index===0?"Bilang dan pilih angka":"Tulis angka pada label"}>
    {index===0?<OptionTask q={practice} onNext={()=>I(1)}/>:<Write onNext={()=>go(4)}/>}
   </Kp2027ActivityCard>}
   {stage===4&&<Kp2027ActivityCard key={index} kind="ingat" title="Kad Ingat" step={(index+1)+" / "+recall.length}>
    <Recall n={recall[index]} last={index===recall.length-1} onNext={()=>index===recall.length-1?go(5):I(index+1)}/>
   </Kp2027ActivityCard>}
   {stage===5&&<Kp2027ActivityCard kind="pengukuhan" title={index<5?"Pengukuhan":"Bonus pilihan"}>
    {index===5?<><p>Syabas! Lima latihan utama selesai.</p><div className="sq-note-action"><button className={primary} type="button" onClick={()=>go(6)}>Ke Misi Berjaya</button><button className={secondary} type="button" onClick={()=>I(6)}>Cuba bonus</button></div></>:
     <OptionTask key={index} q={alternateOptions(questions[index<5?index:index-1],index<5?index:index-1)}
      stepLabel={"Soalan "+(index<5?index+1:index-5)+" / 5"} onNext={()=>index===10?go(6):I(index+1)}/>}
   </Kp2027ActivityCard>}
   {stage===6&&<Kp2027ActivityCard kind="penutup" title="Misi Berjaya!"><Story/><p>{words.finish}</p>{onNextLesson&&<Action onClick={onNextLesson}>Subtopik seterusnya</Action>}{onMap&&<Action onClick={()=>{voice.stop();onMap();}}>Kembali ke Peta</Action>}<Action onClick={()=>go(0)}>Ulang pengembaraan</Action></Kp2027ActivityCard>}
  </section>
 </main></HundredVoice.Provider>;
}
