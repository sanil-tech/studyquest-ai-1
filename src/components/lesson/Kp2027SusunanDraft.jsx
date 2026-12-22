import React,{useState,useEffect,useRef} from "react";
import {Link} from "react-router-dom";
import Card from "@/components/Kp2027ActivityCard";
import SukuTrail from "./SukuTrail";
import MissionStoryFrame from "./MissionStoryFrame";
import NumberBoardTrack from "./NumberBoardTrack";
import {Board} from "./KenaliHundredJourney";
import {visualProgress,trayTransition,guidedCuba,retrySegments} from "@/lib/kp2027SusunanVisual.mjs";
import {NUMBER_BOOK_ART} from "@/data/numberBookArt.mjs";
import {mission,explore,practice,review,bonus,recall,finishQuestion,finish,extra,interlude,wrong,promptRecall,partial,SCOPE} from "@/data/kp2027SusunanDraft.mjs";
import {susunanRecorded} from "@/data/kp2027SusunanRecorded.mjs";
import {CompareVoiceProvider,useCompareVoice,useComparePrompt} from "./CompareReviewVoice";
import {usePracticeCelebration} from "./PracticeCelebration";
import MissionEndReward from "./MissionEndReward";
import "./kp2027CompareReview.css";
import "./suku-next-cue.css";
import "./kp2027SusunanDraft.css";
import seed from "@/assets/images/kp2027-pumpkin-seed-real.webp";
const storyArt="https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/b413876d5be2fdff233a278f1d168695_pembukaan-susunan-nombor-29-31.webp";
const go="min-h-12 rounded-xl bg-teal-900 px-4 py-2 font-bold text-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-500";
const tile="min-h-12 min-w-12 rounded-xl border-2 border-emerald-700 bg-white px-3 text-xl font-bold text-teal-950 focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-500";
const soft="min-h-12 rounded-xl border border-teal-800 bg-white px-3 py-2 font-bold text-teal-950";
const cueItem=(text)=>({text,timeline:susunanRecorded[text]?.timeline});
const summaryClip=(id,focus=null)=>{const d=explore.find(x=>x.id===id),a=susunanRecorded[d.spoken],last=a.timeline.at(-1);return {text:d.spoken,focus,segment:{from:last.to,to:a.seconds}};};
const usePrompt=(texts)=>useComparePrompt(texts.map(x=>typeof x==="string"?cueItem(x):x));
function Action({children,onClick,locked=false}){
 const voice=useCompareVoice(),ref=useRef(null);
 useEffect(()=>{if(!voice.enabled||!voice.ready||locked||voice.busy||!ref.current)return;
  if(!matchMedia("(max-width: 480px)").matches||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const b=ref.current.getBoundingClientRect();
  if(b.bottom>window.innerHeight-8&&b.top>=0)ref.current.scrollIntoView({block:"nearest",behavior:"smooth"});
 },[voice.enabled,voice.ready,voice.busy,locked]);
 return <div className="flex flex-wrap justify-center gap-2"><button ref={ref} className={go} disabled={locked||voice.busy} data-suku-next={!voice.enabled?"quiet":voice.ready||voice.failed?"ready":undefined} onClick={onClick}>{children}</button></div>;
}
function Controls(){
 const v=useCompareVoice();return <div className="flex flex-wrap justify-center gap-2"><button className={soft} onClick={v.toggle}>{v.enabled?"Senyapkan Suku":"Hidupkan suara Suku"}</button>{v.enabled&&<><button className={soft} onClick={v.replay}>Dengar semula</button>{v.busy&&<><button className={soft} onClick={v.pause}>Jeda</button><button className={soft} onClick={v.resume}>Sambung</button></>}</>}{v.failed&&<p role="status" className="w-full text-center">Audio tidak dapat dimainkan. Dengar semula atau pilih mod senyap.</p>}</div>;
}
function NumberLine({values,focus=-1,step=1,revealed=true,progress=0}){
 const min=Math.min(...values),max=Math.max(...values),span=max-min,at=n=>20+(n-min)*260/Math.max(1,span);
 // Every tick represents one unit, and all values rise left to right.
 return <figure className="su-line" data-line-min={min} data-line-max={max}><svg viewBox="0 0 300 102" role="img" aria-label={"Garis nombor "+min+" hingga "+max+". Nombor kecil di kiri, besar di kanan."}>
  <defs><marker id="su-arrow" markerHeight="8" markerWidth="8" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#12604c"/></marker></defs>
  <line x1="20" y1="54" x2="280" y2="54" stroke="#164c3d" strokeWidth="2"/>
  {Array.from({length:span+1},(_,i)=>min+i).map(n=><g key={n}><line x1={at(n)} x2={at(n)} y1={values.includes(n)?46:51} y2="62" stroke="#164c3d"/>{values.includes(n)&&<text x={at(n)} y="82" textAnchor="middle" fontSize="13" fontWeight="700">{n}</text>}</g>)}
  {values.slice(1).map((n,i)=>(revealed||i+1<progress)&&<path data-su-jump={i+1} key={n} d={"M"+at(values[i])+" 45 Q"+((at(values[i])+at(n))/2)+" 4 "+at(n)+" 45"} fill="none" stroke={focus===i+1?"#12604c":"#879e92"} strokeWidth="2.5" markerEnd="url(#su-arrow)"/>)}
  {focus>=0&&<circle data-line-focus={values[focus]} cx={at(values[focus])} cy="54" r="7" fill="#f6b83b" stroke="#164c3d" strokeWidth="2"/>}
 </svg><figcaption>{step===10?"Setiap lompatan 10 unit.":"Setiap lompatan 1 unit."} {values[0]<values.at(-1)?"Ke kanan: menaik.":"Ke kiri: menurun."}</figcaption></figure>
}
function SeedModel({n}){return <div className="su-seed-model" style={{"--su-seed":`url(${seed})`}}><Board trays={Math.floor(n/10)} loose={n%10}/><p className="font-bold text-center">{Math.floor(n/10)} puluh · {n%10} sa</p></div>;}
function SeedTransfer({values,progress,showAll=false}){
 const m=trayTransition(values,progress,showAll),max=Math.max(...values.map(n=>Math.floor(n/10)));
 return <figure aria-label={m.count+" dulang penuh dan "+m.sa+" benih di luar"} className="su-seed-model" style={{"--su-seed":`url(${seed})`}} data-tray-total={m.count} data-sa={m.sa}>
 <p className="font-bold">Dulang penuh (10 benih setiap dulang)</p><div className="su-trays">
 {Array.from({length:max},(_,i)=>{
  const status=i<m.count?(m.change===1&&i===m.count-1?"added":"present"):m.change===-1&&i===m.before-1?"removed":"empty";
  return <div className="su-tray-slot" key={i} data-tray-state={status} aria-hidden={status==="empty"||status==="removed"}><div className="su-tray-inner">{Array.from({length:10},(_,j)=><i key={j}/>)}</div></div>;
 })}
 </div><p className="font-bold">Benih di luar dulang (sa)</p><div className="su-loose">{Array.from({length:m.sa},(_,i)=><i key={i}/>)}</div>
 <figcaption className="font-bold text-center">{m.count} puluh · {m.sa} sa {m.change===1?" · tambah 1 dulang":m.change===-1?" · kurang 1 dulang":""}</figcaption></figure>;
}
function StoryScene(){
 const voice=useCompareVoice();const raw=String(voice.cue??"");const active=raw.startsWith("story:")?Number(raw.split(":")[1]):-1;
 return <><MissionStoryFrame className="relative" src={storyArt} width={1200} height={800} alt="Suku di laluan kebun dengan papan 29, papan kosong dan 31." overlay={active>=0?<span aria-hidden="true" className="su-story-outline" data-story-focus={active}/>:null}/><NumberBoardTrack values={[29,null,31]} active={active} caption="Papan tanda belum lengkap"/></>;
}
function LessonIntro({text,children,onNext,label}){const gate=usePrompt([text]);return <>{children}<p className="text-lg leading-relaxed">{text}</p><Action locked={!gate.unlocked} onClick={onNext}>{label}</Action></>;}
function Demo({item,next}){
 const voice=useCompareVoice(),gate=usePrompt([item.spoken]);const focus=Number(String(voice.cue??"").split(":")[1]);
 const active=Number.isInteger(focus)?focus:-1,run=voice.playbackId;
 const [state,U]=useState({run,count:0});
 const seen=visualProgress(run,state,active);
 useEffect(()=>{U(old=>old.run===run&&old.count===seen?old:{run,count:seen});},[run,seen]);
 const showAll=!voice.enabled||gate.unlocked;
 return <><p className="text-lg font-semibold">{item.lead}</p>
 <NumberBoardTrack values={item.values.map((n,i)=>showAll||i<seen?n:null)} active={active} caption={item.title}/>
 {item.kind!=="sort"&&<NumberLine values={item.values} focus={active} progress={seen} revealed={showAll} step={item.kind==="ten"?10:1}/>}
 {item.kind==="ten"&&<SeedTransfer key={run} values={item.values} progress={seen} showAll={showAll}/>}
 <p className="su-cue-text">{showAll?item.reason:seen>0?item.lines[seen-1]:"Dengar penerangan Suku."}</p>
 <Action locked={!gate.unlocked} onClick={next}>Langkah seterusnya</Action></>;
}
// Dua latihan berpandu menggunakan penerangan yang telah diluluskan, bukan soalan teras.
function GuidedCuba({task,next}){
 const demo=explore.find(x=>x.id===task.demo),voice=useCompareVoice();
 const [step,S]=useState(0),[started,B]=useState(false),[miss,M]=useState(0);
 const done=step===task.values.length-1;
 const items=!started?[demo.spoken]:done?[summaryClip(demo.id)]:miss?[{...cueItem(wrong),attempt:miss},cueItem(task.step===1?"Lihat arah dan kira satu langkah.":"Perhatikan bilangan puluh. Bilangan sa tidak berubah.")]:[partial];
 const gate=usePrompt(items);const values=task.values,opts=[...values].sort((a,b)=>a-b);
 const spokenFocus=Number(String(voice.cue??"").split(":")[1]),active=Number.isInteger(spokenFocus)?spokenFocus:-1;
 const [visual,U]=useState({run:0,count:0}),count=visualProgress(voice.playbackId,visual,active);
 useEffect(()=>{U(old=>old.run===voice.playbackId&&old.count===count?old:{run:voice.playbackId,count});},[voice.playbackId,count]);
 const revealed=!voice.enabled||gate.unlocked,progress=started?step+1:count;
 const showAll=started?done:revealed;
 const goNext=n=>{if(!gate.unlocked||done)return;if(n!==values[step+1]){M(m=>m+1);return;}M(0);S(x=>x+1);};
 const {reward}=usePracticeCelebration(task.id,false);
 useEffect(()=>{if(done)reward();},[done]);
 return <><h4 className="font-bold text-lg">{demo.title}</h4><p>{!started?demo.lead:done?demo.reason:"Pilih nombor berikutnya."}</p>
 <NumberLine values={values} focus={started?step:active} progress={progress} revealed={showAll} step={task.step}/>
 <NumberBoardTrack values={values.map((x,i)=>showAll||i<progress?x:null)} active={started?step:active} caption="Laluan nombor"/>
 {task.step===10&&<SeedTransfer values={values} progress={progress} showAll={showAll}/>}
 {!started?<Action locked={!gate.unlocked} onClick={()=>B(true)}>Cuba ikut Suku</Action>:done?<Action locked={!gate.unlocked} onClick={next}>Seterusnya</Action>:<div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Pilih nombor berikutnya">{opts.filter(n=>!values.slice(0,step+1).includes(n)).map(n=><button key={n} className={tile} disabled={!gate.unlocked} onClick={()=>goNext(n)}>{n}</button>)}</div>}
 {miss>0&&<p role="status">{wrong}</p>}</>;
}
function Choices({q,next,practiceMode=false}){
 const voice=useCompareVoice();const [picked,P]=useState([]),[miss,M]=useState(0),[bad,B]=useState(false),[hinted,H]=useState(false);
 const done=picked.length===q.answer.length;
 const items=done?[q.reason]:bad?[{...cueItem(wrong),attempt:miss},cueItem(q.hint),...retrySegments(q,susunanRecorded,picked)]:picked.length?[partial]:[q.read];
 const gate=usePrompt(items);
 const {reward}=usePracticeCelebration(q.id,false);
 function pick(n){if(done||!gate.unlocked)return;if(n!==q.answer[picked.length]){M(m=>m+1);B(true);H(true);return;}B(false);const p=[...picked,n];if(p.length===q.answer.length)reward();P(p);}
 const cells=q.kind==="sort"?q.answer.map((_,i)=>picked[i]??null):q.values.map(n=>n??(done?picked[0]:null));
 return <><p className="text-lg font-bold">{q.title}</p><NumberBoardTrack values={cells} caption={q.kind==="sort"?"Letakkan nombor mengikut urutan.":"Cari nombor yang hilang."}/>
 {practiceMode&&q.kind==="gap"&&done&&<NumberLine values={cells} step={q.step}/>}
 {practiceMode&&q.id==="c3"&&!done?<div className="su-touch-line" role="group" aria-label="Pilih petak pada garis nombor">
 {[39,40,41,42,43].map(n=>q.choices.includes(n)?<button type="button" key={n} className={tile+" !min-w-0 !px-1"} disabled={!gate.unlocked} data-kc-reading={voice.cue==="option:"+q.choices.indexOf(n)||undefined} onClick={()=>pick(n)}>{n}</button>:<span key={n} data-start={n===42||undefined}>{n===42?"Mula ":null}{n}</span>)}
 </div>:<div role="group" aria-label="Pilihan nombor" className="flex flex-wrap justify-center gap-3">{q.choices.map((n,i)=>!picked.includes(n)&&<button type="button" className={tile} key={n} disabled={done||!gate.unlocked} data-kc-reading={voice.cue==="option:"+i||undefined} onClick={()=>pick(n)}>{n}</button>)}</div>}

 {bad&&<p className="rounded-lg bg-amber-50 p-3" role="status">{wrong} {q.hint}</p>}
 {done&&<><p className="rounded-lg bg-emerald-50 p-3" role="status">{q.reason}</p><Action locked={!gate.unlocked} onClick={()=>next({answer:[...picked],independent:!hinted})}>Seterusnya</Action></>}</>;
}
function Recall({entry,next}){
 const [show,S]=useState(false);const voice=useCompareVoice();const reverse=entry===recall[2]?"one-down":entry===recall[3]?"ten-down":null;
 const gate=usePrompt(show?[entry.answer,...(reverse?[summaryClip(reverse,"reverse")]:[])]:[entry.ask+" "+promptRecall]);return <><p className="text-lg font-bold">{entry.ask}</p>
 {show&&<><NumberBoardTrack values={entry.values} caption="Lihat contoh"/><p>{entry.answer}</p>
 {entry===recall[2]&&<><NumberLine values={entry.values} step={1}/><div data-kc-reading={voice.cue==="reverse"||undefined}><NumberLine values={[...entry.values].reverse()} step={1}/></div></>}
 {entry===recall[3]&&<><NumberLine values={entry.values} step={10}/><div data-kc-reading={voice.cue==="reverse"||undefined}><NumberLine values={[...entry.values].reverse()} step={10}/></div><SeedModel n={entry.values[1]}/></>}</>}
 <Action locked={!gate.unlocked} onClick={show?next:()=>S(true)}>{show?"Seterusnya":"Lihat jawapan"}</Action></>;
}
function EndCard({restart,onMap,onNext,award}){
 const voice=useCompareVoice();const [transfer,T]=useState(false),[celebrated,C]=useState(false);const gate=usePrompt([transfer?extra:finish]);const celebration=usePracticeCelebration("susunan-end",voice.enabled);
 useEffect(()=>{if(gate.unlocked&&!celebrated){C(true);celebration.reward();}},[gate.unlocked,celebrated]);
 return <><MissionStoryFrame src={NUMBER_BOOK_ART.order} alt="Laluan kebun selepas papan tanda dilengkapkan."/><NumberBoardTrack values={[29,30,31]} caption="Laluan siap"/><p>{finish}</p>
 {award&&onMap&&<MissionEndReward reward={award} onMap={onMap} onNext={onNext} hasClip voiceEnabled={voice.enabled} voiceStatus={voice.failed?"blocked":gate.unlocked?"ended":"waiting"} sound={voice.enabled}/>}
 <button className={soft} disabled={!gate.unlocked} onClick={()=>T(v=>!v)}>Cuba di rumah (pilihan)</button>{transfer&&<p>{extra}</p>}
 <div className="flex flex-wrap justify-center gap-2"><button className={soft} disabled={!gate.unlocked&&!voice.failed} onClick={restart}>Ulang pengembaraan</button>{onMap?<button className={go} disabled={!gate.unlocked} onClick={onMap}>Kembali ke Peta</button>:<Link className={go} to="/admin/content-studio/peta-pulau">Kembali ke Peta</Link>}</div></>;
}
function BonusChoice({choose,skip}){const gate=usePrompt([interlude]);return <><p>{interlude}</p><div className="flex flex-wrap justify-center gap-2"><button className={go} disabled={!gate.unlocked} onClick={choose}>Cuba bonus</button><button className={soft} disabled={!gate.unlocked} onClick={skip}>Langkau bonus</button></div></>;}
function Lesson({live=false,onMap,onNext,onCoreComplete,onBonusComplete}){
 const voice=useCompareVoice();const [stage,S]=useState(0),[step,I]=useState(0),[set,K]=useState("core"),[award,A]=useState(null),[busy,B]=useState(false),[err,E]=useState("");
 const results=useRef([]),bonusResults=useRef([]),saving=useRef(false);
 const goStage=(s,i=0)=>{if(s===1)voice.play([cueItem(mission.story)]);if(s===0){K("core");results.current=[];bonusResults.current=[];A(null);}I(i);S(s);};
 const list=set==="bonus"?bonus:review;
 async function complete(a){if(saving.current)return;const target=set==="bonus"?bonusResults:results;target.current[step]=a;E("");if(step<list.length-1){I(step+1);return;}saving.current=true;B(true);try{if(set==="core"){const val=onCoreComplete?await onCoreComplete([...target.current]):null;A(val);K("choice");}else{if(onBonusComplete)await onBonusComplete([...target.current]);goStage(6);}}catch(e){E("Kemajuan belum disimpan. Cuba sekali lagi.");}finally{B(false);saving.current=false;}}
 return <main className="kc su-lesson mx-auto max-w-4xl space-y-3 p-3 sm:p-5">
 {!live&&<p className="rounded-xl bg-amber-50 p-3 text-sm">Draf KP2027 · SP {SCOPE.sp} · Tiada perubahan rekod murid.</p>}
 <header className="rounded-2xl bg-emerald-950 p-4 text-white"><p>Kebun Suku Penyu</p><h1 className="text-2xl font-black">Susunan Nombor</h1></header><Controls/>
 {stage>0&&<SukuTrail stage={Math.min(stage-1,4)} furthest={Math.min(stage-1,4)} complete={stage===7}/>}
 {stage===0&&<Card kind="sapaan" title="Kenali misi hari ini"><LessonIntro text={mission.greeting} onNext={()=>goStage(1)} label="Ke Misi"><div role="img" aria-label="Suku Penyu di kebun" className="kc-sapaan-avatar su-garden-portrait" style={{backgroundImage:`url(${storyArt})`}}/></LessonIntro></Card>}
 {stage===1&&<Card kind="misi" title="Cari papan tanda yang hilang"><LessonIntro text={mission.story} onNext={()=>goStage(2)} label="Ke Teroka"><StoryScene/></LessonIntro></Card>}
 {stage===2&&<Card key={"demo"+step} kind="teroka" title={explore[step].title} step={(step+1)+" / 6"}><Demo item={explore[step]} next={()=>step===5?goStage(3):I(step+1)}/></Card>}
 {stage===3&&<Card key={"cuba"+step} kind="cuba" title="Cuba sendiri" step={(step+1)+" / 6"}>{step<4?<Choices q={practice[step]} practiceMode next={()=>I(step+1)}/>:<GuidedCuba task={guidedCuba[step-4]} next={()=>step===5?goStage(4):I(step+1)}/>}</Card>}
 {stage===4&&<Card key={"ingat"+step} kind="ingat" title="Kad Ingat" step={(step+1)+" / 4"}><Recall entry={recall[step]} next={()=>step===3?goStage(5):I(step+1)}/></Card>}
 {stage===5&&<Card key={set+step} kind="pengukuhan" title={set==="choice"?"Syabas!":set==="bonus"?"Bonus":"Pengukuhan"} step={set==="choice"?null:(step+1)+" / "+list.length}>
 {set==="choice"?<BonusChoice choose={()=>{K("bonus");I(0);}} skip={()=>goStage(6)}/>:<><Choices q={list[step]} next={complete}/>{busy&&<p role="status">Menyimpan kemajuan...</p>}{err&&<p role="alert">{err}</p>}</>}</Card>}
 {stage===6&&<Card kind="misi-akhir" title="Selesaikan papan tanda Suku"><MissionStoryFrame src={storyArt} alt="Suku dan papan tanda kosong"/><Choices q={finishQuestion} next={()=>goStage(7)}/></Card>}
 {stage===7&&<Card kind="penutup" title="Misi Berjaya!"><EndCard restart={()=>goStage(0)} onMap={onMap} onNext={onNext} award={award}/></Card>}
 </main>;
}
export default function Kp2027SusunanDraft(props){return <CompareVoiceProvider recorded={susunanRecorded}><Lesson {...props}/></CompareVoiceProvider>;}
