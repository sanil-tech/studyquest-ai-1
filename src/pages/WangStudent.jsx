import React,{useCallback,useEffect,useRef,useState} from "react";
import {Link,useSearchParams} from "react-router-dom";
import {base44} from "@/api/base44Client";
import {useStudentData} from "@/hooks/useStudentData";
import {useAuth} from "@/lib/AuthContext";
import {useViewMode} from "@/lib/ViewModeContext";
import {getChildSessionToken,setChildSessionToken} from "@/lib/childSessionToken";
import {requestPortalChildSession} from "@/lib/portalChildSession.mjs";
import {WANG_MISSIONS,WANG_CUBA} from "@/data/kssr/wangTahun1.mjs";
import {WANG_LEDA_PLAN} from "@/data/kssr/wangLedaPlan.mjs";
import {WANG_ANSWER_PLAN} from "@/data/kssr/wangAnswerCuePlan.mjs";
import {WANG_TEROKA_CUES} from "@/data/kssr/wangCuePlan.mjs";
import {WangVoice,WangNarration} from "@/components/wang/WangNarration";
import WangQuestion from "@/components/wang/WangQuestion";
import WangStory from "@/components/wang/WangStory";
import WangTeach from "@/components/wang/WangTeach";
import WangFlashcards from "@/components/wang/WangFlashcards";
import StudyQuestPreviewTrail from "@/components/StudyQuestPreviewTrail";
import MissionEndReward from "@/components/lesson/MissionEndReward";
import SubtopicRewardNotice from "@/components/lesson/SubtopicRewardNotice";
const clips={
 ...(Object.values(import.meta.glob("../data/kssr/wangLiveAudio.mjs",{eager:true}))[0]?.WANG_LIVE_AUDIO||{}),
 ...(Object.values(import.meta.glob("../data/kssr/wangCueAudio.mjs",{eager:true}))[0]?.WANG_CUE_AUDIO||{}),
 ...(Object.values(import.meta.glob("../data/kssr/wangAnswerCueAudio.mjs",{eager:true}))[0]?.WANG_ANSWER_AUDIO||{}),
 ...(Object.values(import.meta.glob("../data/kssr/wangAudioCorrections.mjs",{eager:true}))[0]?.WANG_AUDIO_CORRECTIONS||{})
};
const safe=url=>typeof url==="string"&&url.startsWith("https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/");
const focusReady=Object.entries(WANG_TEROKA_CUES).every(([mission,frames])=>frames.every((steps,i)=>steps.every((_,j)=>safe(clips[mission+"--teroka-"+i+"-cue-"+j]))));
export const WANG_AUDIO_READY=focusReady&&[...WANG_LEDA_PLAN,...WANG_ANSWER_PLAN].every(x=>safe(clips[x.id]));
const button="min-h-11 rounded-xl border border-emerald-800 bg-white px-3 py-2 text-sm font-bold text-emerald-950";
const primary=button+" !bg-emerald-900 !text-white";
const mapPath="/study/6a3f275441dc4ee0d0d5abe9";
const expired=()=>Object.assign(Error("Sahkan sesi murid untuk sambung belajar."),{session:true});
async function call(mode,body={}){
 const child_session_token=getChildSessionToken();
 if(!child_session_token)throw expired();
 try{
  const r=await base44.functions.invoke("completeReviewedWangPractice",{mode,child_session_token,...body});
  if(!r.data?.success)throw Error(r.data?.error||"Rekod belum disahkan.");
  return r.data;
 }catch(e){if((e.response?.status||e.status)===401)throw expired();throw Error(e.response?.data?.error||e.message);}
}
function Session({child,reload}){
 const [pin,setPin]=useState(""),[busy,setBusy]=useState(false),[note,setNote]=useState("");
 const active=useRef(true);
 useEffect(()=>{active.current=true;return()=>{active.current=false}},[]);
 async function submit(e){
  e.preventDefault();if(busy||!/^\d{4,6}$/.test(pin))return;
  setBusy(true);setNote("");setPin("");
  try{const token=await requestPortalChildSession((name,data)=>base44.functions.invoke(name,data),child,pin);
   if(active.current){setChildSessionToken(token);reload();}}
  catch(e){if(active.current)setNote(e.message);}
  finally{if(active.current)setBusy(false);}
 }
 return <section className="space-y-3 rounded-2xl border bg-white p-4">
  <h2 className="font-bold">Sambung belajar</h2>
  {child?<form onSubmit={submit} className="space-y-3">
   <label className="block">PIN Murid <input className="rounded-lg border p-2" type="password" inputMode="numeric" autoComplete="off" value={pin}
    onChange={e=>setPin(e.target.value.replace(/\D/g,"").slice(0,6))} maxLength={6}/></label>
   {note&&<p role="alert">{note}</p>}
   <button type="submit" className={primary} disabled={busy||pin.length<4}>{busy?"Mengesahkan…":"Sahkan PIN Murid"}</button>
  </form>:<Link className={button} to="/child-login">Log masuk sebagai murid</Link>}
 </section>;
}
function Journey({lesson,status,mode,enabled,nickname,run,onMap,onNext,startingStage=0}){
 const review=mode==="ulang";
 const initialBonus=mode==="bonus"&&status?.completed&&!status?.bonusClaimed;
 const [stage,stageSet]=useState(startingStage),[furthest,furthestSet]=useState(status?.checkpoint?.furthest??0);
 const [cuba,cubaSet]=useState(0),[question,questionSet]=useState(0),[answers,answersSet]=useState([]);
 const [done,doneSet]=useState(initialBonus),[bonus,bonusSet]=useState(initialBonus),[bonusDone,bonusDoneSet]=useState(false);
 const [award,awardSet]=useState(null),[bonusAward,bonusAwardSet]=useState(null),[voiceStatus,setVoiceStatus]=useState("loading");
 const [busy,busySet]=useState(false),[error,errorSet]=useState("");
 const lock=useRef(false);
 const items=bonus?lesson.bonus:lesson.core, practice=WANG_CUBA[lesson.id];
 async function act(work){
  if(lock.current)return;
  lock.current=true;busySet(true);errorSet("");
  try{await work();}catch(e){if(!e.session)errorSet(e.message||"Cuba lagi.");}
  finally{lock.current=false;busySet(false);}
 }
 function go(i){
  if(done||bonus||i>furthest+1||i===stage)return;
  act(async()=>{
   if(!review)await run("save",{mission:lesson.id,stage:i});
   stageSet(i);furthestSet(v=>Math.max(v,i));
  });
 }
 function answer(choice){
  if(choice!==items[question].answer)return;
  act(async()=>{
   const next=[...answers,items[question].choices.indexOf(choice)];
   if(question<items.length-1){answersSet(next);questionSet(question+1);return;}
   if(review){doneSet(true);return;}
   const r=await run(bonus?"bonus":"complete",{mission:lesson.id,answers:next});
   const data=r.reward?{...r.reward,celebration:r.celebration}:null;
   if(bonus){bonusAwardSet(data);bonusDoneSet(true);}else{setVoiceStatus("loading");awardSet(data);doneSet(true);}
  });
 }
 function openBonus(){questionSet(0);answersSet([]);bonusSet(true);bonusDoneSet(false);}
 return <WangVoice.Provider value={{mission:lesson.id,enabled,clips}}>
  {!bonus&&<StudyQuestPreviewTrail stage={stage} furthest={furthest} onSelect={i=>{if(i<=furthest)go(i);}} done={done}/>}
  <article className="space-y-3 rounded-2xl border bg-white p-3 sm:p-5" aria-busy={busy}>
   {error&&<p className="rounded-lg bg-amber-50 p-2" role="alert">{error}</p>}
   {!done&&stage===0&&<><WangStory lesson={lesson} name={nickname}/><WangNarration slot="opening" waitForArt/><div className="text-center"><button className={primary} disabled={busy} onClick={()=>go(1)}>Mulakan Pengembaraan</button></div></>}
   {!done&&stage===1&&<WangTeach frames={lesson.teach} onFinish={()=>go(2)} button={button}/>}
   {!done&&stage===2&&<><p className="text-center">Latihan {cuba+1} / {practice.length}</p><WangQuestion key={"cuba-"+cuba} data={practice[cuba]} audioSlot={"cuba-"+cuba}
    primaryText={cuba===practice.length-1?"Pergi ke Ingat":"Latihan seterusnya"} onSuccess={()=>cuba===practice.length-1?go(3):cubaSet(cuba+1)}/></>}
   {!done&&stage===3&&<WangFlashcards cards={lesson.cards} onFinish={()=>go(4)} button={button}/>}
   {stage===4&&(!done||bonus)&&!bonusDone&&<><p className="text-center">{bonus?"Bonus":"Pengukuhan"} · Soalan {question+1} / {items.length}</p>
    <WangQuestion key={(bonus?"b":"q")+question} data={items[question]} audioSlot={(bonus?"bonus":"core")+"-"+question} primaryText={question===items.length-1?"Selesai":"Soalan seterusnya"} onSuccess={answer}/></>}
   {done&&!bonus&&review&&<><h2 className="text-xl font-extrabold">Bagus, kamu sudah ulang kaji!</h2><p>Ganjaran asal kamu kekal.</p><button className={primary} onClick={onMap}>Kembali ke peta</button></>}
   {done&&!bonus&&!review&&<><WangStory lesson={lesson} ending name={nickname}/><WangNarration slot="closing" waitForArt onStatus={setVoiceStatus}/>
    <div className="flex flex-wrap justify-center gap-2"><MissionEndReward reward={award} hasClip={!!clips[lesson.id+"--closing"]} voiceEnabled={enabled} voiceStatus={voiceStatus}
     sound={enabled} onMap={onMap} onNext={onNext} onBonus={!status?.bonusClaimed?openBonus:undefined}/>
    {award?.status!=="awarded"&&<><button className={button} onClick={onMap}>Kembali ke peta</button>{!status?.bonusClaimed&&<button className={button} onClick={openBonus}>Cuba Bonus</button>}</>}</div></>}
   {bonusDone&&<><h2 className="text-xl font-black">Bonus selesai!</h2><SubtopicRewardNotice reward={bonusAward} audioEnabled={enabled}/><button className={primary} onClick={onMap}>Kembali ke peta</button></>}
  </article>
 </WangVoice.Provider>;
}
export default function WangStudent(){
 const d=useStudentData();
 const {user}=useAuth();const {isChildMode,selectedChildProfile}=useViewMode();
 const child=user?.app_role==="parent"&&isChildMode&&selectedChildProfile?.id===d.studentId?selectedChildProfile:null;
 if(d.loading)return <p role="status">Memuatkan pengembaraan…</p>;
 if(!WANG_AUDIO_READY||!d.studentId||(!child&&user?.app_role!=="student"))return <main><h1>Bab 4: Wang</h1><p>Pengembaraan ini belum tersedia untuk profil ini.</p><Link to={mapPath}>Kembali ke Peta Pengembaraan</Link></main>;
 return <WangLessons key={d.studentId} studentId={d.studentId} child={child} nickname={(child||d.studentUser)?.nickname||""}/>;
}
function WangLessons({studentId,child,nickname}){
 const [params,setParams]=useSearchParams();
 const [startedMode,setStartedMode]=useState(null);
 const key="sq:wang:suara:"+studentId;
 const [enabled,setEnabled]=useState(()=>{try{return localStorage.getItem(key)!=="off";}catch{return true;}});
 const [statuses,setStatuses]=useState(null),[error,setError]=useState(null),[attempt,setAttempt]=useState(0);
 const load=()=>{setError(null);setAttempt(v=>v+1);};
 useEffect(()=>{let active=true; call("catalog").then(x=>{if(active)setStatuses(x.statuses);}).catch(e=>{if(active)setError(e)});return()=>{active=false}},[attempt]);
 const run=useCallback(async(mode,input)=>{
  try{
   setStartedMode(v=>v?.mission===input.mission?v:{mission:input.mission,mode:mode==="bonus"?"bonus":""});
   const r=await call(mode,input);
   setStatuses(prev=>({...prev,[input.mission]:r.status||{...prev?.[input.mission],completed:true,
    bonusClaimed:mode==="bonus"?["awarded","already_claimed"].includes(r.reward?.status):prev?.[input.mission]?.bonusClaimed}}));
   return r;
  }catch(e){if(e.session)setError(e);throw e;}
 },[]);
 const lesson=WANG_MISSIONS.find(x=>x.id===params.get("misi"));
 const status=lesson?statuses?.[lesson.id]:null;
 const inferredMode=status?.completed?(params.get("mod")==="bonus"&&!status.bonusClaimed?"bonus":"ulang"):"";
 const mode=lesson&&startedMode?.mission===lesson.id?startedMode.mode:inferredMode;
 const select=(id,mod)=>{setStartedMode(id?{mission:id,mode:statuses?.[id]?.completed?(mod==="bonus"?"bonus":"ulang"):""}:null);setParams(id?{misi:id,...(mod?{mod}:{})}:{});window.scrollTo(0,0);};
 const next=lesson?WANG_MISSIONS[WANG_MISSIONS.indexOf(lesson)+1]:undefined;
 return <main className="mx-auto max-w-4xl space-y-4 p-3 text-emerald-950" lang="ms-MY">
  <header className="flex flex-wrap items-start justify-between gap-3">
   <div>{lesson?<button type="button" onClick={()=>select(null)} className={button}>Peta Wang</button>:<Link to={mapPath} className={button}>Peta Pengembaraan</Link>}
   <p className="mt-2 text-sm font-bold">Bab 4 · Tahun 1</p><h1 className="text-3xl font-black">{lesson?.title||"Wang"}</h1></div>
   {lesson&&<button type="button" className={button} aria-pressed={enabled} onClick={()=>{const v=!enabled;setEnabled(v);try{localStorage.setItem(key,v?"on":"off");}catch{}}}>Suara Suku: {enabled?"Hidup":"Mati"}</button>}
  </header>
  {error?.session?<Session child={child} reload={load}/>:error?<p role="alert">{error.message} <button onClick={load} className={button}>Cuba lagi</button></p>:!statuses?<p role="status">Memuatkan rekod misi…</p>:
   lesson?<Journey key={lesson.id+":"+mode} lesson={lesson} enabled={enabled} nickname={nickname} status={status} mode={mode} run={run}
    startingStage={mode==="bonus"?4:mode==="ulang"?0:(status?.checkpoint?.stage??0)}
    onMap={()=>select(null)} onNext={next?()=>select(next.id):undefined}/>:
   <section aria-label="Pilih misi Wang" className="grid gap-3 sm:grid-cols-2">{WANG_MISSIONS.map((x,i)=><article key={x.id} className="space-y-2 rounded-2xl border bg-emerald-50 p-4">
    <p className="text-sm font-bold">Misi {i+1} / {WANG_MISSIONS.length}</p><h2 className="text-xl font-black">{x.title}</h2>
    <p>{statuses[x.id]?.completed?"Selesai":statuses[x.id]?.checkpoint?"Sedang belajar":"Belum mula"}</p>
    <div className="flex flex-wrap gap-2"><button className={primary} onClick={()=>select(x.id)}>{statuses[x.id]?.completed?"Ulang kaji":statuses[x.id]?.checkpoint?"Sambung misi":"Mula misi"}</button>
    {statuses[x.id]?.completed&&!statuses[x.id]?.bonusClaimed&&<button className={button} onClick={()=>select(x.id,"bonus")}>Cuba Bonus</button>}</div>
   </article>)}</section>}
 </main>;
}
