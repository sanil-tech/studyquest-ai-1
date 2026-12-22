import React,{useEffect,useMemo,useRef,useState} from "react";
import {Link} from "react-router-dom";
import {Star,Moon,Sun,Leaf,Flower2,Heart,Fish,Apple,Cloud,Flag,ArrowRight,ArrowLeft,ArrowDown,ArrowUp} from "lucide-react";
import Card from "@/components/Kp2027ActivityCard";
import SukuTrail from "./SukuTrail";
import MissionStoryFrame from "./MissionStoryFrame";
import {CompareVoiceProvider,useCompareVoice} from "./CompareReviewVoice";
import {usePracticeCelebration} from "./PracticeCelebration";
import sukuPortrait from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";
import realSeed from "@/assets/images/kp2027-pumpkin-seed-real.webp";
import {kedudukanRecorded} from "@/data/kp2027KedudukanRecorded.mjs";
import {SCOPE,ORDINAL,positionOf,greeting,missionSafe,demos,practice,core,bonus,recalls,finishQ,missionItems,closing,transfer,wrong,bonusIntro,questionCues,checkResponses} from "../../../base44/shared/kp2027KedudukanModel.mjs";
import "./suku-next-cue.css";
import "./kp2027KedudukanDraft.css";
function Butterfly(props){return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" {...props}><path d="M12 11C8 1 1 3 3 10c1 3 4 4 7 5-6 0-6 7-2 6 2 0 4-3 4-6 0 3 2 6 4 6 4 1 4-6-2-6 3-1 6-2 7-5 2-7-5-9-9 1ZM12 10V17M10 5 8 2M14 5l2-3"/></svg>;}
const pictos={bintang:Star,bulan:Moon,matahari:Sun,daun:Leaf,bunga:Flower2,hati:Heart,ikan:Fish,"rama-rama":Butterfly,epal:Apple,awan:Cloud};
const primary="min-h-12 rounded-xl bg-teal-900 px-4 py-2 font-bold text-white disabled:opacity-45";
const soft="min-h-12 rounded-xl border border-teal-800 bg-white px-3 py-2 font-semibold text-teal-950 disabled:opacity-45";
const sentence=(text,focus)=>[{text,focus}];
const exactClip=text=>Boolean(kedudukanRecorded[text]?.url);
function useCues(segments){
 const key=JSON.stringify(segments),stable=useMemo(()=>JSON.parse(key),[key]);
 const [state,set]=useState({key,index:0,run:0,auto:true});
 const index=state.key===key?state.index:0,done=index>=stable.length,cue=done?null:stable[index];
 useEffect(()=>{set(old=>old.key===key?old:{key,index:0,run:old.run+1,auto:true});},[key]);
 useEffect(()=>{
  if(done||!state.auto||state.key!==key)return;
  // Review-only estimated visual timing. No generated/pretend Suku audio.
  const duration=Math.max(850,Math.min(4500,stable[index].text.split(/\s+/).length*230+500));
  const timer=setTimeout(()=>set(old=>old.key===key&&old.index===index?{...old,index:index+1}:old),duration);
  return ()=>clearTimeout(timer);
 },[key,index,done,state.auto,state.run,state.key]);
 return {index,done,cue,segments:stable,advance:()=>set(s=>({...s,key,index:Math.min(index+1,stable.length),auto:false})),skip:()=>set(s=>({...s,key,index:stable.length,auto:false})),replay:()=>set(s=>({...s,key,index:0,run:s.run+1,auto:true}))};
}
function CuePanel({review,showControls=true}){
 const voice=useCompareVoice(),text=review.cue?.text;
 const relevant=text||review.segments.at(-1)?.text;
 return <aside className="kd-script" aria-label="Skrip dan simulasi sorotan">
  <div className="flex flex-wrap items-center justify-between gap-2"><span className="kd-script-label">Skrip Suku · simulasi visual</span><span className="text-xs font-semibold">{review.done?"Selesai":(review.index+1)+" / "+review.segments.length}</span></div>
  <p aria-live="polite">{relevant}</p>
  {showControls&&<div className="flex flex-wrap justify-center gap-2">
   {!review.done&&<><button className={soft} onClick={review.advance}>Sorot seterusnya</button><button className={soft} onClick={review.skip}>Langkau simulasi</button></>}
   <button className={soft} onClick={()=>{voice.stop();review.replay();}}>Ulang sorotan</button>
   {exactClip(relevant)&&<button className={soft} onClick={()=>voice.play([{text:relevant}])}>Dengar klip lulus</button>}
   {voice.busy&&<button className={soft} onClick={voice.stop}>Henti audio</button>}
  </div>}
 </aside>;
}
function Action({locked,next,children="Seterusnya"}){
 const voice=useCompareVoice();
 return <div className="flex justify-center"><button className={primary} disabled={locked||voice.busy} data-suku-next={locked||voice.busy?undefined:"ready"} onClick={next}>{children}</button></div>;
}
function Bag({name}){
 const Icon=pictos[name];
 return <span className="kd-bag" aria-hidden="true"><span className="kd-bag-label"><Icon strokeWidth={2.5}/></span><i style={{backgroundImage:"url("+realSeed+")"}}/></span>;
}
function Lane({items,start,focus=null,labels=[],onPick,disabled=false,chosen=null,subject=null,options=[],reading=null,delivered=false}){
 const wrap=useRef(null),fromFar=start==="far";
 const active=focus?.startsWith("item:")?focus.slice(5):focus?.startsWith("subject:")?focus.slice(8):null;
 useEffect(()=>{if(!wrap.current||!matchMedia("(max-width: 850px)").matches)return;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(focus==="start"){wrap.current.scrollTo({top:fromFar?wrap.current.scrollHeight:0,behavior:reduced?"auto":"smooth"});return;}
  if(!active||reduced)return;
  const el=Array.from(wrap.current.querySelectorAll("[data-bag]")).find(e=>e.dataset.bag===active);if(!el)return;
  const area=wrap.current.getBoundingClientRect(),r=el.getBoundingClientRect();
  if(r.top<area.top||r.bottom>area.bottom)wrap.current.scrollTo({top:wrap.current.scrollTop+r.top-area.top-(area.height-r.height)/2,behavior:"smooth"});
 },[active,focus,fromFar]);
 function Marker(){return <div className="kd-start" data-highlight={focus==="start"||undefined}><Flag aria-hidden="true" size={22}/><strong>MULA</strong><span className="kd-arrow horizontal">{fromFar?<ArrowLeft/>:<ArrowRight/>}</span><span className="kd-arrow vertical">{fromFar?<ArrowUp/>:<ArrowDown/>}</span></div>}
 return <figure className="kd-lane" data-start={start} data-delivered={delivered||undefined}>
  <figcaption>Ikut anak panah dari penanda <strong>MULA</strong>.</figcaption>
  <div className="kd-line" ref={wrap} aria-label="Barisan beg benih">
   {!fromFar&&<Marker/>}
   <div className="kd-bags" style={{"--bag-count":items.length}}>
    {items.map(name=>{
     const selected=chosen===name,read=reading===name,marked=active===name,show=labels.includes(name),rank=positionOf(items,start,name);
     const cls="kd-slot";
     const content=<><Bag name={name}/><span className="kd-name">{name}</span>{show&&<span className="kd-ordinal">{ORDINAL[rank]}</span>}{selected&&<span className="kd-check" aria-label="Pilihan tepat">✓</span>}</>;
     return onPick?<button type="button" key={name} data-bag={name} data-active={marked||read||undefined} data-chosen={selected||undefined} className={cls} aria-label={"Beg "+name} disabled={disabled||!options.includes(name)} onClick={()=>onPick(name)}>{content}</button>:
     <div key={name} data-bag={name} data-active={marked||read||undefined} data-chosen={selected||undefined} data-subject={subject===name||undefined} className={cls}>{content}</div>
    })}
   </div>
   {fromFar&&<Marker/>}
  </div>
  {delivered&&<p className="kd-done" role="status">✓ Bekalan diterima!</p>}
 </figure>
}
function SukuScene({finished=false}){
 return <MissionStoryFrame><div className="kd-story"><div className="kd-suku-box"><img src={sukuPortrait} alt="Suku Penyu" /><div><strong>{finished?"Bekalan sampai!":"Pintu Kebun Suku"}</strong><p>{finished?"Terima kasih, kawan!":"Bantu Suku hantar bekalan benih."}</p></div></div><Lane items={missionItems} start="near" chosen={finished?finishQ.answer:null} labels={finished?[finishQ.answer]:[]} delivered={finished}/></div></MissionStoryFrame>;
}
function Intro({text,visual,next,label}){
 const review=useCues(sentence(text,"start"));
 return <>{visual}<p className="text-lg leading-relaxed">{text}</p><CuePanel review={review}/><Action locked={!review.done} next={next}>{label}</Action></>;
}
function Demo({demo,next}){
 const segments=useMemo(()=>[{text:demo.lead,focus:"start"},...demo.positions,{text:demo.summary,focus:"summary"}],[demo]);
 const review=useCues(segments);
 const focus=review.cue?.focus;
 const introduced=review.done?demo.positions:segments.slice(0,review.index+1);
 const labels=introduced.filter(c=>c.focus?.startsWith("item:")).map(c=>c.focus.slice(5));
 return <><p className="text-lg font-bold">{demo.lead}</p><Lane items={demo.items} start={demo.start} focus={focus} labels={labels}/>
 {demo.id==="d-bilangan"&&(review.done||review.cue?.focus==="all")&&<div className="kd-contrast"><strong>Bilangan: tiga beg</strong><strong>Kedudukan: tempat kedua</strong></div>}
 {demo.id==="d-reverse"&&<div className="kd-contrast"><div><p className="font-bold">Tadi</p><Lane items={demo.items} start="near" labels={review.done?["bunga"]:[]} /></div><div><p className="font-bold">Sekarang</p><p>{review.done?demo.summary:"Beg tidak bergerak. Penanda mula berpindah."}</p></div></div>}
 <CuePanel review={review}/><Action locked={!review.done} next={next}>Langkah seterusnya</Action></>;
}
function Question({q,next}){
 const [wrongCount,W]=useState(0),[right,R]=useState(false),[bad,B]=useState(false),[picked,P]=useState(null),voice=useCompareVoice();
 const segments=useMemo(()=>right?sentence(q.reason,"correct"):bad?[{text:wrong},{text:q.hint,focus:"start"},...questionCues(q)]:questionCues(q),[q,right,bad,wrongCount]);
 const review=useCues(segments),cue=review.cue?.focus??null;
 const idx=cue?.startsWith("option:")?Number(cue.split(":")[1]):-1;
 const reading=q.kind==="object"?q.options[idx]:null;
 const applause=usePracticeCelebration(q.id,false);
 const pick=value=>{if(right||!review.done||voice.busy)return;P(value);if(value===q.answer){B(false);R(true);applause.reward();}else{W(n=>n+1);B(true);review.replay();}};
 return <><p className="text-lg font-bold">{q.ask}</p>
 <Lane items={q.items} start={q.start} focus={cue?.startsWith("subject:")?cue:cue==="start"?"start":null}
  onPick={q.kind==="object"?pick:null} disabled={!review.done||right||voice.busy} options={q.options} reading={reading} subject={q.kind==="rank"?q.item:null}
  labels={right&&q.kind!=="quantity"?[q.kind==="object"?q.answer:q.item]:[]} chosen={right?(q.kind==="object"?q.answer:q.kind==="rank"?q.item:null):null}/>
  {q.kind==="rank"&&<div className="kd-target"><span>Beg yang ditanya:</span><Bag name={q.item}/><strong>{q.item}</strong></div>}
  {q.kind!=="object"&&<div className="kd-options" role="group" aria-label="Pilihan jawapan">{q.options.map((o,i)=><button className="kd-choice" key={o} type="button" disabled={!review.done||right||voice.busy} data-active={idx===i||undefined} data-correct={right&&o===q.answer||undefined} onClick={()=>pick(o)}>{o}</button>)}</div>}
  {bad&&<p className="kd-wrong" role="status">{wrong} {q.hint}</p>}
  {right&&<p className="kd-correct" role="status">{q.reason}</p>}
  <CuePanel review={review}/>
  {right&&<Action locked={!review.done} next={()=>next({id:q.id,answer:picked,independent:wrongCount===0})}>Seterusnya</Action>}
 </>;
}
function Recall({r,next}){
 const [show,S]=useState(false);
 const review=useCues(sentence(show?r.answer:r.ask,show?r.focus:"start"));
 const name=show&&r.focus.startsWith("item:")?r.focus.slice(5):null;
 return <><p className="text-lg font-bold">{r.ask}</p><Lane items={r.items} start={r.start} focus={review.cue?.focus} labels={name?[name]:[]}/>{show&&<p className="kd-correct">{r.answer}</p>}<CuePanel review={review}/><Action locked={!review.done} next={show?next:()=>S(true)}>{show?"Seterusnya":"Lihat jawapan"}</Action></>;
}
function Bonus({choose,skip}){
 const review=useCues(sentence(bonusIntro));
 return <><p>{bonusIntro}</p><CuePanel review={review}/><div className="flex flex-wrap justify-center gap-2"><button className={primary} disabled={!review.done} onClick={choose}>Cuba bonus</button><button className={soft} disabled={!review.done} onClick={skip}>Langkau bonus</button></div></>;
}
function End({restart,onMap}){
 const [extra,E]=useState(false),review=useCues(sentence(extra?transfer:closing));
 const celebrate=usePracticeCelebration("kedudukan-finish",false);
 useEffect(()=>{celebrate.reward();},[]);
 return <><SukuScene finished/><p className="text-lg">{closing}</p><CuePanel review={review}/><div className="flex flex-wrap justify-center gap-2"><button className={soft} disabled={!review.done} onClick={()=>E(v=>!v)}>Cuba di rumah (pilihan)</button>{extra&&<p className="w-full">{transfer}</p>}<button className={soft} disabled={!review.done} onClick={restart}>Ulang pengembaraan</button>{review.done&&(onMap?<button className={primary} onClick={onMap}>Kembali ke peta</button>:<Link className={primary} to="/admin/content-studio/peta-pulau">Kembali ke Peta</Link>)}</div></>;
}
function Lesson({onMap,onCoreComplete,onBonusComplete}){
 const [stage,S]=useState(0),[step,I]=useState(0),[set,K]=useState("core"),[busy,B]=useState(false),[err,E]=useState("");
 const answers=useRef([]),bonusAnswers=useRef([]),saving=useRef(false);
 const go=(s,i=0)=>{I(i);S(s);if(s===0){K("core");answers.current=[];bonusAnswers.current=[];}};
 const list=set==="bonus"?bonus:core;
 async function submit(a){
  if(saving.current)return;
  const target=set==="bonus"?bonusAnswers:answers;target.current[step]=a;E("");
  if(step<list.length-1){I(step+1);return;}
  if(!checkResponses(set,target.current)){E("Respons belum lengkap.");return;}
  // Admin preview passes no callbacks, never writes student data.
  saving.current=true;B(true);
  try{if(set==="core"){if(onCoreComplete)await onCoreComplete([...target.current]);K("choice");}else{if(onBonusComplete)await onBonusComplete([...target.current]);go(6);}}
  catch{E("Simpanan belum disahkan. Cuba sekali lagi.");}finally{B(false);saving.current=false;}
 }
 return <main className="kd-lesson mx-auto max-w-5xl space-y-3 p-3 sm:p-5">
  <p className="kd-draft">Draf QA · KP2027 SP {SCOPE.sp} · Skrip dan simulasi sorotan; audio baharu belum dijana. Tiada perubahan rekod murid.</p>
  <header className="rounded-2xl bg-emerald-950 p-4 text-white"><p>Kebun Suku Penyu</p><h1 className="text-2xl font-black">{SCOPE.title}</h1></header>
  {stage>0&&<SukuTrail stage={Math.min(stage-1,4)} furthest={Math.min(stage-1,4)} complete={stage===7}/>}
  {stage===0&&<Card kind="sapaan" title="Kenali misi hari ini"><Intro text={greeting} visual={<div className="kd-greeting"><img src={sukuPortrait} alt="Suku Penyu"/></div>} label="Ke Misi" next={()=>go(1)}/></Card>}
  {stage===1&&<Card kind="misi" title="Bantu Suku cari beg"><Intro text={missionSafe} visual={<SukuScene/>} label="Ke Teroka" next={()=>go(2)}/></Card>}
  {stage===2&&<Card key={demos[step].id} kind="teroka" title={demos[step].title} step={(step+1)+" / "+demos.length}><Demo demo={demos[step]} next={()=>step===demos.length-1?go(3):I(step+1)}/></Card>}
  {stage===3&&<Card key={practice[step].id} kind="cuba" title="Cuba sendiri" step={(step+1)+" / "+practice.length}><Question q={practice[step]} next={()=>step===practice.length-1?go(4):I(step+1)}/></Card>}
  {stage===4&&<Card key={recalls[step].id} kind="ingat" title="Kad Ingat" step={(step+1)+" / "+recalls.length}><Recall r={recalls[step]} next={()=>step===recalls.length-1?go(5):I(step+1)}/></Card>}
  {stage===5&&<Card key={set+step} kind="pengukuhan" title={set==="choice"?"Syabas!":set==="bonus"?"Bonus":"Pengukuhan"} step={set==="choice"?null:(step+1)+" / "+list.length}>{set==="choice"?<Bonus choose={()=>{K("bonus");I(0);}} skip={()=>go(6)}/>:<><Question q={list[step]} next={submit}/>{busy&&<p role="status">Menyimpan...</p>}{err&&<p role="alert">{err}</p>}</>}</Card>}
  {stage===6&&<Card kind="misi-akhir" title="Selesaikan penghantaran"><Question q={finishQ} next={()=>go(7)}/></Card>}
  {stage===7&&<Card kind="penutup" title="Misi Berjaya!"><End restart={()=>go(0)} onMap={onMap}/></Card>}
 </main>;
}
export default function Kp2027KedudukanDraft(props){return <CompareVoiceProvider recorded={kedudukanRecorded}><Lesson {...props}/></CompareVoiceProvider>;}
