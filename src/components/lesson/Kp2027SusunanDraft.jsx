import React,{useState,useEffect,useRef} from "react";
import {Link} from "react-router-dom";
import Card from "@/components/Kp2027ActivityCard";
import SukuTrail from "./SukuTrail";
import MissionStoryFrame from "./MissionStoryFrame";
import NumberBoardTrack from "./NumberBoardTrack";
import {Board} from "./KenaliHundredJourney";
import {NUMBER_BOOK_ART} from "@/data/numberBookArt.mjs";
import suku from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";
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
const usePrompt=(texts)=>useComparePrompt(texts.map(x=>typeof x==="string"?cueItem(x):x));
function Action({children,onClick,locked=false}){
 const voice=useCompareVoice();return <div className="flex flex-wrap justify-center gap-2"><button className={go} disabled={locked||voice.busy} data-suku-next={!voice.enabled?"quiet":voice.ready||voice.failed?"ready":undefined} onClick={onClick}>{children}</button></div>;
}
function Controls(){
 const v=useCompareVoice();return <div className="flex flex-wrap justify-center gap-2"><button className={soft} onClick={v.toggle}>{v.enabled?"Senyapkan Suku":"Hidupkan suara Suku"}</button>{v.enabled&&<><button className={soft} onClick={v.replay}>Dengar semula</button>{v.busy&&<><button className={soft} onClick={v.pause}>Jeda</button><button className={soft} onClick={v.resume}>Sambung</button></>}</>}{v.failed&&<p role="status" className="w-full text-center">Audio tidak dapat dimainkan. Dengar semula atau pilih mod senyap.</p>}</div>;
}
function NumberLine({values,focus=-1,step=1,revealed=true}){
 const min=Math.min(...values),max=Math.max(...values),span=max-min,at=n=>20+(n-min)*260/Math.max(1,span);
 // Every tick represents one unit, and all values rise left to right.
 return <figure className="su-line" data-line-min={min} data-line-max={max}><svg viewBox="0 0 300 102" role="img" aria-label={"Garis nombor "+min+" hingga "+max+". Nombor kecil di kiri, besar di kanan."}>
  <defs><marker id="su-arrow" markerHeight="8" markerWidth="8" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#12604c"/></marker></defs>
  <line x1="20" y1="54" x2="280" y2="54" stroke="#164c3d" strokeWidth="2"/>
  {Array.from({length:span+1},(_,i)=>min+i).map(n=><g key={n}><line x1={at(n)} x2={at(n)} y1={values.includes(n)?46:51} y2="62" stroke="#164c3d"/>{values.includes(n)&&<text x={at(n)} y="82" textAnchor="middle" fontSize="13" fontWeight="700">{n}</text>}</g>)}
  {values.slice(1).map((n,i)=>(revealed||i+1<=focus)&&<path data-su-jump={i+1} key={n} d={"M"+at(values[i])+" 45 Q"+((at(values[i])+at(n))/2)+" 4 "+at(n)+" 45"} fill="none" stroke={focus===i+1?"#12604c":"#879e92"} strokeWidth="2.5" markerEnd="url(#su-arrow)"/>)}
  {focus>=0&&<circle data-line-focus={values[focus]} cx={at(values[focus])} cy="54" r="7" fill="#f6b83b" stroke="#164c3d" strokeWidth="2"/>}
 </svg><figcaption>{step===10?"Setiap lompatan 10 unit.":"Setiap lompatan 1 unit."} {values[0]<values.at(-1)?"Ke kanan: menaik.":"Ke kiri: menurun."}</figcaption></figure>
}
function SeedModel({n}){return <div className="su-seed-model" style={{"--su-seed":`url(${seed})`}}><Board trays={Math.floor(n/10)} loose={n%10}/><p className="font-bold text-center">{Math.floor(n/10)} puluh · {n%10} sa</p></div>;}
function StoryScene(){
 const voice=useCompareVoice();const raw=String(voice.cue??"");const active=raw.startsWith("story:")?Number(raw.split(":")[1]):-1;
 return <><MissionStoryFrame className="relative" src={storyArt} width={1200} height={800} alt="Suku di laluan kebun dengan papan 29, papan kosong dan 31." overlay={active>=0?<span aria-hidden="true" className="su-story-outline" data-story-focus={active}/>:null}/><NumberBoardTrack values={[29,null,31]} active={active} caption="Papan tanda belum lengkap"/></>;
}
function LessonIntro({text,children,onNext,label}){const gate=usePrompt([text]);return <>{children}<p className="text-lg leading-relaxed">{text}</p><Action locked={!gate.unlocked} onClick={onNext}>{label}</Action></>;}
function Demo({item,next}){
 const voice=useCompareVoice(),gate=usePrompt([item.spoken]);const focus=Number(String(voice.cue??"").split(":")[1]);
 const [seen,U]=useState(0);useEffect(()=>{if(Number.isInteger(focus)&&focus>=0)U(i=>Math.max(i,focus+1));},[focus]);const showAll=!voice.enabled||gate.unlocked;
 const active=Number.isInteger(focus)?focus:-1;
 return <><p className="text-lg font-semibold">{item.lead}</p>
 <NumberBoardTrack values={item.values.map((n,i)=>showAll||i<seen?n:null)} active={active} caption={item.title}/>
 {item.kind!=="sort"&&<NumberLine values={item.values} focus={active} revealed={showAll} step={item.kind==="ten"?10:1}/>}
 {item.kind==="ten"&&<SeedModel n={item.values[active>=0?active:showAll?item.values.length-1:Math.max(0,seen-1)]}/>}
 <p className="su-cue-text">{showAll?item.reason:active>=0?item.lines[active]:"Dengar penerangan Suku."}</p>
 <Action locked={!gate.unlocked} onClick={next}>Langkah seterusnya</Action></>;
}
function Choices({q,next,practiceMode=false}){
 const voice=useCompareVoice();const [picked,P]=useState([]),[miss,M]=useState(0),[bad,B]=useState(false),[hinted,H]=useState(false);
 const done=picked.length===q.answer.length;
 const items=done?[q.reason]:bad?[{...cueItem(wrong),attempt:miss},cueItem(q.hint),...(picked.length?[]:[cueItem(q.read)])]:picked.length?[partial]:[q.read];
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
 const [show,S]=useState(false);const gate=usePrompt([show?entry.answer:entry.ask+" "+promptRecall]);return <><p className="text-lg font-bold">{entry.ask}</p>
 {show&&<><NumberBoardTrack values={entry.values} caption="Lihat contoh"/><p>{entry.answer}</p></>}
 <Action locked={!gate.unlocked} onClick={show?next:()=>S(true)}>{show?"Seterusnya":"Lihat jawapan"}</Action></>;
}
function EndCard({restart,onMap,award}){
 const voice=useCompareVoice();const [transfer,T]=useState(false),[celebrated,C]=useState(false);const gate=usePrompt([transfer?extra:finish]);const celebration=usePracticeCelebration("susunan-end",voice.enabled);
 useEffect(()=>{if(gate.unlocked&&!celebrated){C(true);celebration.reward();}},[gate.unlocked,celebrated]);
 return <><MissionStoryFrame src={NUMBER_BOOK_ART.order} alt="Laluan kebun selepas papan tanda dilengkapkan."/><NumberBoardTrack values={[29,30,31]} caption="Laluan siap"/><p>{finish}</p>
 {award&&onMap&&<MissionEndReward reward={award} onMap={onMap} hasClip voiceEnabled={voice.enabled} voiceStatus={voice.failed?"blocked":gate.unlocked?"ended":"waiting"} sound={voice.enabled}/>}
 <button className={soft} disabled={!gate.unlocked} onClick={()=>T(v=>!v)}>Cuba di rumah (pilihan)</button>{transfer&&<p>{extra}</p>}
 <div className="flex flex-wrap justify-center gap-2"><button className={soft} disabled={!gate.unlocked&&!voice.failed} onClick={restart}>Ulang pengembaraan</button>{onMap?<button className={go} disabled={!gate.unlocked} onClick={onMap}>Kembali ke Peta</button>:<Link className={go} to="/admin/content-studio/peta-pulau">Kembali ke Peta</Link>}</div></>;
}
function BonusChoice({choose,skip}){const gate=usePrompt([interlude]);return <><p>{interlude}</p><div className="flex flex-wrap justify-center gap-2"><button className={go} disabled={!gate.unlocked} onClick={choose}>Cuba bonus</button><button className={soft} disabled={!gate.unlocked} onClick={skip}>Langkau bonus</button></div></>;}
function Lesson({onMap,onCoreComplete,onBonusComplete}){
 const voice=useCompareVoice();const [stage,S]=useState(0),[step,I]=useState(0),[set,K]=useState("core"),[award,A]=useState(null),[busy,B]=useState(false),[err,E]=useState("");
 const results=useRef([]),bonusResults=useRef([]),saving=useRef(false);
 const goStage=(s,i=0)=>{if(s===1)voice.play([cueItem(mission.story)]);if(s===0){K("core");results.current=[];bonusResults.current=[];A(null);}I(i);S(s);};
 const list=set==="bonus"?bonus:review;
 async function complete(a){if(saving.current)return;const target=set==="bonus"?bonusResults:results;target.current[step]=a;E("");if(step<list.length-1){I(step+1);return;}saving.current=true;B(true);try{if(set==="core"){const val=onCoreComplete?await onCoreComplete([...target.current]):null;A(val);K("choice");}else{if(onBonusComplete)await onBonusComplete([...target.current]);goStage(6);}}catch(e){E("Kemajuan belum disimpan. Cuba sekali lagi.");}finally{B(false);saving.current=false;}}
 return <main className="kc su-lesson mx-auto max-w-4xl space-y-3 p-3 sm:p-5">
 <p className="rounded-xl bg-amber-50 p-3 text-sm">Draf KP2027 · SP {SCOPE.sp} · Tiada perubahan rekod murid.</p>
 <header className="rounded-2xl bg-emerald-950 p-4 text-white"><p>Kebun Suku Penyu</p><h1 className="text-2xl font-black">Susunan Nombor</h1></header><Controls/>
 {stage>0&&<SukuTrail stage={Math.min(stage-1,4)} furthest={Math.min(stage-1,4)} complete={stage===7}/>}
 {stage===0&&<Card kind="sapaan" title="Kenali misi hari ini"><LessonIntro text={mission.greeting} onNext={()=>goStage(1)} label="Ke Misi"><img src={suku} alt="Suku Penyu" className="kc-sapaan-avatar"/></LessonIntro></Card>}
 {stage===1&&<Card kind="misi" title="Cari papan tanda yang hilang"><LessonIntro text={mission.story} onNext={()=>goStage(2)} label="Ke Teroka"><StoryScene/></LessonIntro></Card>}
 {stage===2&&<Card key={"demo"+step} kind="teroka" title={explore[step].title} step={(step+1)+" / 6"}><Demo item={explore[step]} next={()=>step===5?goStage(3):I(step+1)}/></Card>}
 {stage===3&&<Card key={"cuba"+step} kind="cuba" title="Cuba sendiri" step={(step+1)+" / 4"}><Choices q={practice[step]} practiceMode next={()=>step===3?goStage(4):I(step+1)}/></Card>}
 {stage===4&&<Card key={"ingat"+step} kind="ingat" title="Kad Ingat" step={(step+1)+" / 4"}><Recall entry={recall[step]} next={()=>step===3?goStage(5):I(step+1)}/></Card>}
 {stage===5&&<Card key={set+step} kind="pengukuhan" title={set==="choice"?"Syabas!":set==="bonus"?"Bonus":"Pengukuhan"} step={set==="choice"?null:(step+1)+" / "+list.length}>
 {set==="choice"?<BonusChoice choose={()=>{K("bonus");I(0);}} skip={()=>goStage(6)}/>:<><Choices q={list[step]} next={complete}/>{busy&&<p role="status">Menyimpan kemajuan...</p>}{err&&<p role="alert">{err}</p>}</>}</Card>}
 {stage===6&&<Card kind="misi-akhir" title="Selesaikan papan tanda Suku"><MissionStoryFrame src={storyArt} alt="Suku dan papan tanda kosong"/><Choices q={finishQuestion} next={()=>goStage(7)}/></Card>}
 {stage===7&&<Card kind="penutup" title="Misi Berjaya!"><EndCard restart={()=>goStage(0)} onMap={onMap} award={award}/></Card>}
 </main>;
}
export default function Kp2027SusunanDraft(props){return <CompareVoiceProvider recorded={susunanRecorded}><Lesson {...props}/></CompareVoiceProvider>;}
