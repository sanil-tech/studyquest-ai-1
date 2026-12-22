import MissionEndReward from "./MissionEndReward";
import SubtopicRewardNotice from "./SubtopicRewardNotice";
import React,{useEffect,useMemo,useRef,useState} from "react";
import {Link} from "react-router-dom";
import {Star,Moon,Sun,Leaf,Flower2,Heart,Fish,Apple,Cloud,Flag,ArrowRight,ArrowLeft,ArrowDown,ArrowUp} from "lucide-react";
import Card from "@/components/Kp2027ActivityCard";
import SukuTrail from "./SukuTrail";
import MissionStoryFrame from "./MissionStoryFrame";
import {CompareVoiceProvider,useCompareVoice,useComparePrompt} from "./CompareReviewVoice";
import {usePracticeCelebration} from "./PracticeCelebration";
import KEDUDUKAN_SCENE from "@/assets/images/kedudukan-kebun-pintu.webp";
import KEDUDUKAN_GREETING from "@/assets/images/kedudukan-sapaan-suku.webp";
import realSeed from "@/assets/images/kp2027-pumpkin-seed-real.webp";
import {kedudukanRecorded} from "@/data/kp2027KedudukanRecorded.mjs";
import {SCOPE,ORDINAL,CONTEXTS,objectLabel,positionOf,greeting,missionSafe,demos,practice,core,bonus,recalls,finishQ,missionItems,closing,transfer,wrong,bonusIntro,questionCues,checkResponses} from "../../../base44/shared/kp2027KedudukanModel.mjs";
import "./suku-next-cue.css";
import "./kp2027KedudukanDraft.css";
function Butterfly(props){return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" {...props}><path d="M12 11C8 1 1 3 3 10c1 3 4 4 7 5-6 0-6 7-2 6 2 0 4-3 4-6 0 3 2 6 4 6 4 1 4-6-2-6 3-1 6-2 7-5 2-7-5-9-9 1ZM12 10V17M10 5 8 2M14 5l2-3"/></svg>;}
const pictos={bintang:Star,bulan:Moon,matahari:Sun,daun:Leaf,bunga:Flower2,hati:Heart,ikan:Fish,"rama-rama":Butterfly,epal:Apple,awan:Cloud};
const primary="min-h-12 rounded-xl bg-teal-900 px-4 py-2 font-bold text-white disabled:opacity-45";
const soft="min-h-12 rounded-xl border border-teal-800 bg-white px-3 py-2 font-semibold text-teal-950 disabled:opacity-45";
const sentence=(text,focus)=>[{text,focus}];
function useCues(segments){
 const voice=useCompareVoice();
 const key=JSON.stringify(segments),stable=useMemo(()=>JSON.parse(key),[key]);
 // Each recorded phrase has its own native playback cue. No guessed timers.
 const queue=useMemo(()=>stable.map((s,i)=>({text:s.text,focus:"kd:"+i})),[stable]);
 const gate=useComparePrompt(queue),run=voice.playbackId;
 const current=gate.current&&typeof voice.cue==="string"&&voice.cue.startsWith("kd:")?Number(voice.cue.slice(3)):-1;
 const [prior,setPrior]=useState({key,run,index:0});
 const old=prior.key===key&&prior.run===run?prior.index:0;
 const seen=Math.max(old,Number.isInteger(current)&&current>=0?current:0);
 useEffect(()=>{setPrior(p=>p.key===key&&p.run===run&&p.index===seen?p:{key,run,index:seen});},[key,run,seen]);
 const done=gate.unlocked;
 return {index:done?stable.length:seen,done,cue:!done&&current>=0?stable[current]:null,segments:stable,enabled:voice.enabled,busy:voice.busy,failed:voice.failed,replay:voice.replay};
}
function CuePanel({review,showControls=true,doneText="Sorotan selesai. Teruskan apabila sedia."}){
 const voice=useCompareVoice(),text=review.cue?.text||review.segments[Math.min(review.index,review.segments.length-1)]?.text;
 return <aside className="kd-script" aria-label="Suara Suku">
  <div className="flex flex-wrap items-center justify-between gap-2"><span className="kd-script-label">Suara Suku</span><span className="text-xs font-semibold">{!voice.enabled?"Mod senyap":review.done?"Selesai":voice.failed?"Audio belum dimainkan":(review.index+1)+" / "+review.segments.length}</span></div>
  <p aria-live="polite">{review.done?doneText:text}</p>
  {voice.failed&&voice.enabled&&<p role="status" className="text-sm font-semibold text-amber-900">Audio tidak dapat dimainkan. Ketik Dengar semula atau pilih mod senyap.</p>}
  {showControls&&<div className="flex flex-wrap justify-center gap-2">
   <button className={soft} onClick={voice.toggle}>{voice.enabled?"Senyapkan Suku":"Hidupkan suara Suku"}</button>
   {voice.enabled&&<><button className={soft} onClick={voice.replay}>Dengar semula</button>{voice.busy&&<><button className={soft} onClick={voice.pause}>Jeda</button><button className={soft} onClick={voice.resume}>Sambung</button></>}</>}
  </div>}
 </aside>;
}
function Action({locked,next,children="Seterusnya"}){
 const voice=useCompareVoice(),ref=useRef(null);
 useEffect(()=>{if(locked||voice.busy||!ref.current||!matchMedia("(max-width: 650px)").matches||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 const rect=ref.current.getBoundingClientRect();if(rect.bottom>innerHeight-8&&rect.top>=0)ref.current.scrollIntoView({block:"nearest",behavior:"smooth"});
 },[locked,voice.busy]);
 return <div className="flex justify-center"><button ref={ref} className={primary} disabled={locked||voice.busy} data-suku-next={locked||voice.busy?undefined:"ready"} onClick={next}>{children}</button></div>;
}
function Bag({name,context="bag"}){
 const Icon=pictos[name];
 return <span className={"kd-bag kd-object-"+context} aria-hidden="true"><span className="kd-bag-label"><Icon strokeWidth={2.5}/></span>{context==="bag"?<i style={{backgroundImage:"url("+realSeed+")"}}/>:<><span className="kd-vehicle-window"/><span className="kd-wheel kd-wheel-front"/><span className="kd-wheel kd-wheel-back"/></>}</span>;
}
function Lane({items,start,context="bag",focus=null,labels=[],onPick,disabled=false,chosen=null,subject=null,options=[],reading=null,delivered=false,shift=false,animating=true,showOld=false,scrollCue=false,keepSlots=false}){
 const fromFar=start==="far",wrap=useRef(null),scroller=useRef(null);
 const noun=CONTEXTS[context].noun;
 const active=focus?.startsWith("item:")?focus.slice(5):focus?.startsWith("subject:")?focus.slice(8):null;
 useEffect(()=>{
  if(!scrollCue||!wrap.current||!matchMedia("(max-width: 850px)").matches||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const target=active||reading,el=target?Array.from(wrap.current.querySelectorAll("[data-bag]")).find(e=>e.dataset.bag===target):focus==="start"||focus==="shift-start"?wrap.current.querySelector("[data-marker-active]"):null;
  // Only move the internal queue when narrated focus is outside its viewport.
  const list=scroller.current;if(!el||!list||list.scrollHeight<=list.clientHeight)return;
  const rect=el.getBoundingClientRect(),box=list.getBoundingClientRect();
  if(rect.top<box.top||rect.bottom>box.bottom)list.scrollTo({top:list.scrollTop+rect.top-box.top-(box.height-rect.height)/2,behavior:"smooth"});
 },[active,reading,focus,scrollCue,fromFar]);
 const marker=<div className="kd-start" data-highlight={focus==="start"||focus==="shift-start"||undefined} data-marker-active="true"><Flag aria-hidden="true" size={19}/><strong>MULA</strong><span className="kd-arrow horizontal">{fromFar?<ArrowLeft/>:<ArrowRight/>}</span><span className="kd-arrow vertical">{fromFar?<ArrowUp/>:<ArrowDown/>}</span></div>;
 return <figure className={"kd-lane kd-context-"+context} data-start={start} data-delivered={delivered||undefined} data-shift={shift||undefined} data-shift-playing={animating||undefined} data-reviewing={scrollCue||undefined} data-keep-slots={keepSlots||undefined}>
  <figcaption><span className="kd-dir-horizontal">{fromFar?"Mula di kanan. Ikut anak panah ke kiri.":"Mula di kiri. Ikut anak panah ke kanan."}</span><span className="kd-dir-vertical">{fromFar?"Mula di bawah. Ikut anak panah ke atas.":"Mula di atas. Ikut anak panah ke bawah."}</span></figcaption>
  <div ref={scroller} className="kd-line-viewport"><div ref={wrap} className="kd-line" aria-label={"Barisan "+noun}>
   <div className="kd-marker-zone kd-marker-near">{!fromFar&&marker}</div>
   <div className="kd-bags" style={{"--bag-count":items.length}}>
    {items.map(name=>{
     const selected=chosen===name,read=reading===name,marked=active===name,show=labels.includes(name),rank=positionOf(items,start,name);
     const content=<><Bag name={name} context={context}/><span className="kd-name">{name}</span>{show&&<span className="kd-ordinal">{ORDINAL[rank]}</span>}{selected&&<span className="kd-check" aria-label="Pilihan tepat">✓</span>}</>;
     return onPick?<button type="button" key={name} data-bag={name} data-active={marked||read||undefined} data-chosen={selected||undefined} className="kd-slot" aria-label={objectLabel(context,name)} disabled={disabled||!options.includes(name)} onClick={()=>onPick(name)}>{content}</button>:
     <div key={name} data-bag={name} data-active={marked||read||undefined} data-chosen={selected||undefined} data-subject={subject===name||undefined} className="kd-slot">{content}</div>
    })}
   </div>
   <div className="kd-marker-zone kd-marker-far">{fromFar&&marker}</div>
   {shift&&<div className="kd-moving-marker" aria-hidden="true"><Flag size={20}/> MULA</div>}
  </div></div>
  {delivered&&<p className="kd-done" role="status">✓ Bekalan diterima!</p>}
 </figure>
}
function SukuScene({finished=false}){
 const [close,C]=useState(false);
 // Raster background is intentionally empty. Exactly ten independently modelled parcels form the story scene.
 return <MissionStoryFrame className="kd-story-frame"><div className="kd-story-scene" data-story-complete={finished||undefined}>
  <img src={KEDUDUKAN_SCENE} alt="Suku tersenyum di pintu kebun dengan pelantar penghantaran."/>
  <div className="kd-story-overlay" role="img" aria-label={finished?"Sepuluh beg dalam barisan. Beg bunga ketiga telah dipilih.":"Sepuluh beg berlabel simbol dalam satu barisan di pelantar kebun."}>
   <span className="kd-story-marker"><Flag/><ArrowRight/><span>MULA</span></span>
   {missionItems.map((name)=><span key={name} data-story-bag={name} data-delivered={finished&&name===finishQ.answer||undefined}><Bag name={name}/>{finished&&name===finishQ.answer&&<b>ketiga ✓</b>}</span>)}
  </div>
  {finished&&<div className="kd-story-receipt">✓ Bekalan diterima!</div>}
 </div><div className="kd-story-caption"><strong>{finished?"Bekalan sampai!":"Pintu Kebun Suku"}</strong><button type="button" className={soft} aria-expanded={close} onClick={()=>C(x=>!x)}>{close?"Tutup paparan dekat":"Lihat barisan dengan dekat"}</button></div>
 {close&&<Lane items={missionItems} start="near" chosen={finished?finishQ.answer:null} labels={finished?[finishQ.answer]:[]} delivered={finished}/>}</MissionStoryFrame>;
}
function Intro({text,visual,next,label}){
 const review=useCues(sentence(text,"start"));
 return <>{visual}<CuePanel review={review} doneText={text}/><Action locked={!review.done} next={next}>{label}</Action></>;
}
function Demo({demo,next}){
 const segments=useMemo(()=>[{text:demo.lead,focus:"start"},...demo.positions,{text:demo.summary,focus:"summary"}],[demo]);
 const review=useCues(segments);
 const focus=review.cue?.focus,reverseDemo=demo.id==="d-reverse";
 // The same ordered items and keys persist throughout the shift.
 const start=reverseDemo&&review.index===0&&!review.done?"near":demo.start;
 const introduced=review.done?demo.positions:segments.slice(0,review.index+1);
 const labels=reverseDemo&&start==="near"?demo.items:introduced.filter(c=>c.focus?.startsWith("item:")).map(c=>c.focus.slice(5));
 const shifting=reverseDemo&&review.index===1&&!review.done;
 return <><p className="text-lg font-bold">{demo.lead}</p>
 <Lane items={demo.items} start={start} focus={focus} labels={labels} shift={shifting} animating={focus==="shift-start"} keepSlots={reverseDemo} scrollCue={!review.done}/>
 {demo.id==="d-bilangan"&&(review.done||review.cue?.focus==="all")&&<div className="kd-contrast"><strong>Bilangan: tiga beg</strong><strong>Kedudukan: tempat kedua</strong></div>}
 {reverseDemo&&<div className="kd-direction-compare"><div><span>Tadi</span><Bag name="bunga"/><strong>kelima</strong></div><ArrowRight aria-hidden="true"/><div><span>Sekarang</span><Bag name="bunga"/><strong>{review.done||review.index>=2?"pertama":"?"}</strong></div></div>}
 <CuePanel review={review} doneText={demo.summary}/><Action locked={!review.done} next={next}>Langkah seterusnya</Action></>;
}
function Question({q,next}){
 const [wrongCount,W]=useState(0),[right,R]=useState(false),[bad,B]=useState(false),[picked,P]=useState(null),voice=useCompareVoice();
 const segments=useMemo(()=>right?sentence(q.reason,"correct"):bad?[{text:wrong},{text:q.hint,focus:"start"},...questionCues(q)]:questionCues(q),[q,right,bad,wrongCount]);
 const review=useCues(segments),cue=review.cue?.focus??null;
 const idx=cue?.startsWith("option:")?Number(cue.split(":")[1]):-1;
 const reading=q.kind==="object"?q.options[idx]:null;
 const applause=usePracticeCelebration(q.id,false),context=q.context??"bag",noun=CONTEXTS[context].noun;
 const pick=value=>{if(right||!review.done||voice.busy)return;P(value);if(value===q.answer){B(false);R(true);applause.reward();}else{W(n=>n+1);if(bad)review.replay();B(true);}};
 return <><p className="kd-context-label">{CONTEXTS[context].title}</p><p className="text-lg font-bold">{q.ask}</p>
 <div className={"kd-q-layout "+(q.kind==="object"?"kd-object-question":"kd-word-question")}>
 <Lane items={q.items} start={q.start} context={context} focus={cue?.startsWith("subject:")?cue:cue==="start"?"start":null}
  onPick={q.kind==="object"?pick:null} disabled={!review.done||right||voice.busy} options={q.options} reading={reading} subject={q.kind==="rank"?q.item:null}
  labels={right&&q.kind!=="quantity"?[q.kind==="object"?q.answer:q.item]:[]} chosen={right?(q.kind==="object"?q.answer:q.kind==="rank"?q.item:null):null} scrollCue={!review.done}/>
  {q.kind!=="object"&&<div className="kd-answer-column">
  {q.kind==="rank"&&<div className="kd-target"><span>{noun.charAt(0).toUpperCase()+noun.slice(1)} yang ditanya:</span><Bag name={q.item} context={context}/><strong>{q.item}</strong></div>}
  <div className="kd-options" role="group" aria-label="Pilihan jawapan">{q.options.map((o,i)=><button className="kd-choice" key={o} type="button" disabled={!review.done||right||voice.busy} data-active={idx===i||undefined} data-correct={right&&o===q.answer||undefined} onClick={()=>pick(o)}>{o}</button>)}</div></div>}
 </div>
  {bad&&<p className="kd-wrong" role="status">{wrong} {q.hint}</p>}
  {right&&<p className="kd-correct" role="status">{q.reason}</p>}
  <CuePanel review={review} doneText={right?"Sorotan selesai. Teruskan apabila sedia.":"Sekarang giliran kamu. Pilih jawapan."}/>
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
function End({restart,onMap,onNext,award,bonusAward}){
 const [extra,E]=useState(false),review=useCues(sentence(extra?transfer:closing));
 const voice=useCompareVoice();
 const celebrate=usePracticeCelebration("kedudukan-finish",false);
 useEffect(()=>{celebrate.reward();},[]);
 return <><SukuScene finished/><p className="text-lg">{closing}</p><CuePanel review={review}/>{award&&onMap&&<MissionEndReward reward={award} onMap={onMap} onNext={onNext} hasClip voiceEnabled={voice.enabled} voiceStatus={voice.failed?"blocked":review.done?"ended":"waiting"} sound={voice.enabled}/>} {bonusAward&&review.done&&<SubtopicRewardNotice reward={bonusAward} audioEnabled={false}/>}<div className="flex flex-wrap justify-center gap-2"><button className={soft} disabled={!review.done} onClick={()=>E(v=>!v)}>Cuba di rumah (pilihan)</button>{extra&&<p className="w-full">{transfer}</p>}<button className={soft} disabled={!review.done} onClick={restart}>Ulang pengembaraan</button>{review.done&&(onMap?<button className={primary} onClick={onMap}>Kembali ke peta</button>:<Link className={primary} to="/admin/content-studio/peta-pulau">Kembali ke Peta</Link>)}</div></>;
}
function Lesson({live=false,onMap,onNext,onCoreComplete,onBonusComplete}){
 const [stage,S]=useState(0),[step,I]=useState(0),[set,K]=useState("core"),[busy,B]=useState(false),[err,E]=useState("");
 const [award,A]=useState(null),[bonusAward,BA]=useState(null);
 const answers=useRef([]),bonusAnswers=useRef([]),saving=useRef(false);
 const go=(s,i=0)=>{I(i);S(s);if(s===0){K("core");A(null);BA(null);answers.current=[];bonusAnswers.current=[];}};
 const list=set==="bonus"?bonus:core;
 async function submit(a){
  if(saving.current)return;
  const target=set==="bonus"?bonusAnswers:answers;target.current[step]=a;E("");
  if(step<list.length-1){I(step+1);return;}
  if(!checkResponses(set,target.current)){E("Respons belum lengkap.");return;}
  // Admin preview passes no callbacks, never writes student data.
  saving.current=true;B(true);
  try{if(set==="core"){if(onCoreComplete)A(await onCoreComplete([...target.current]));K("choice");}else{if(onBonusComplete)BA(await onBonusComplete([...target.current]));go(6);}}
  catch{E("Simpanan belum disahkan. Cuba sekali lagi.");}finally{B(false);saving.current=false;}
 }
 return <main className="kd-lesson mx-auto max-w-5xl space-y-3 p-3 sm:p-5">
  {!live&&<p className="kd-draft">Draf QA · KP2027 SP {SCOPE.sp} · Suara Suku Leda · Semakan audio pemilik · Tiada perubahan rekod murid.</p>}
  <header className="rounded-2xl bg-emerald-950 p-4 text-white"><p>Kebun Suku Penyu</p><h1 className="text-2xl font-black">{SCOPE.title}</h1></header>
  {stage>0&&<SukuTrail stage={Math.min(stage-1,4)} furthest={Math.min(stage-1,4)} complete={stage===7}/>}
  {stage===0&&<Card kind="sapaan" title="Kenali misi hari ini"><Intro text={greeting} visual={<div className="kd-greeting"><img src={KEDUDUKAN_GREETING} alt="Suku Penyu tersenyum dan melambai ke arah murid di pintu kebun" className="kd-greeting-img" width="560" height="672"/></div>} label="Ke Misi" next={()=>go(1)}/></Card>}
  {stage===1&&<Card kind="misi" title="Bantu Suku cari beg"><Intro text={missionSafe} visual={<SukuScene/>} label="Ke Teroka" next={()=>go(2)}/></Card>}
  {stage===2&&<Card key={demos[step].id} kind="teroka" title={demos[step].title} step={(step+1)+" / "+demos.length}><Demo demo={demos[step]} next={()=>step===demos.length-1?go(3):I(step+1)}/></Card>}
  {stage===3&&<Card key={practice[step].id} kind="cuba" title="Cuba sendiri" step={(step+1)+" / "+practice.length}><Question q={practice[step]} next={()=>step===practice.length-1?go(4):I(step+1)}/></Card>}
  {stage===4&&<Card key={recalls[step].id} kind="ingat" title="Kad Ingat" step={(step+1)+" / "+recalls.length}><Recall r={recalls[step]} next={()=>step===recalls.length-1?go(5):I(step+1)}/></Card>}
  {stage===5&&<Card key={set+step} kind="pengukuhan" title={set==="choice"?"Syabas!":set==="bonus"?"Bonus":"Pengukuhan"} step={set==="choice"?null:(step+1)+" / "+list.length}>{set==="choice"?<Bonus choose={()=>{K("bonus");I(0);}} skip={()=>go(6)}/>:<><Question q={list[step]} next={submit}/>{busy&&<p role="status">Menyimpan...</p>}{err&&<p role="alert">{err}</p>}</>}</Card>}
  {stage===6&&<Card kind="misi-akhir" title="Selesaikan penghantaran"><Question q={finishQ} next={()=>go(7)}/></Card>}
  {stage===7&&<Card kind="penutup" title="Misi Berjaya!"><End restart={()=>go(0)} onMap={onMap} onNext={onNext} award={award} bonusAward={bonusAward}/></Card>}
 </main>;
}
export default function Kp2027KedudukanDraft(props){return <CompareVoiceProvider recorded={kedudukanRecorded}><Lesson {...props}/></CompareVoiceProvider>;}
