import {cubaPraiseFor} from "@/data/kssr/studioCubaPraise.mjs";
import cubaPraiseAssets from "@/data/kssr/bab6CubaPraiseAssets.json";
import {prepareJisimPlacementPreview,jisimPlacementAudio,JISIM_FRUIT_STORY,JISIM_BOX_RESULT_CUE} from "@/data/kssr/bab6JisimFruitStory.mjs";
import {prepareRibbonPracticePreview,ribbonPracticeActionAudio} from "@/data/kssr/bab6RibbonPracticePreview.mjs";
import {MASS_RECORD_TEACHER,massRecordManual,massRecordClipMatches,massRecordDiagramMatches,massRecordTeacherBeat,massRecordTeacherState} from "@/data/kssr/bab6MassRecordTeacherCue.mjs";
import {ribbonTeacherClipMatches,ribbonTeacherBeat,ribbonTextDepth,ribbonVisualFocus} from "@/data/kssr/bab6RibbonTeacherCue.mjs";
import {BAB6_INTERACTION_SCRIPTS,RIBBON_RECAP_CUE,FRUIT_PLACED_CUE,BAG_PLACED_CUE,MASS_REMINDER_CUE,bab6CubeStatus,bab6InteractionCue} from "@/data/kssr/bab6InteractionAudio.mjs";
import {applyBab6StudioAudioCorrections,RIBBON_ALIGNED_CUE,RIBBON_ALIGNED_SCRIPT} from "@/data/kssr/applyBab6StudioAudioCorrections.mjs";
import {prepareMassPreview,prepareMassQuestions,equalMassState} from "@/lib/sukatanMassPreview.mjs";
import { independentMeasureMove } from "@/lib/sukatanIndependentMeasure.mjs";
import React,{useState} from "react";
import confetti from "canvas-confetti";
import StudyQuestPreviewTrail from "@/components/StudyQuestPreviewTrail";
import {WANG_BUTTON,WANG_PRIMARY} from "@/components/wang/wangButtons.mjs";
import {WangVoice,WangNarration} from "@/components/wang/WangNarration";
import portrait from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";
import SukatanDiagram,{RibbonTeachingDiagram,SameSizeWeightEvidence,sukatanIcon} from "./SukatanDiagram";
import SukatanStoryHero from "./SukatanStoryHero";
import {sukatanDraftArt} from "./sukatanStoryDraftArt.mjs";
import SpokenChoiceButtons from "./SpokenChoiceButtons";
import MissionEndReward from "./MissionEndReward";
import SubtopicRewardNotice from "./SubtopicRewardNotice";
import {spokenChoicePlan} from "@/lib/spokenChoicePlan.mjs";

const title="text-xl font-black text-emerald-950 sm:text-2xl";
const card="mx-auto max-w-2xl space-y-4 rounded-2xl border border-emerald-200 bg-white p-4 text-center sm:p-6";
const sectionName="Pengembaraan Suku";
import {previewMissionAward} from "@/lib/missionClosingFlow.mjs";

function DraftDiagram({media,spec,...attrs}){
 if(media.diagrams==="sukatan-v1")return <SukatanDiagram spec={spec} {...attrs}/>;
 if(!spec)return null;
 return <aside className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm" role="note">Rajah draf belum dipasang.</aside>;
}

export default function StudioDraftJourney({lesson,onExit,onPreviewComplete,live=false,rewardActions,onMap}){
 const parts=Object.fromEntries(lesson.blocks.map(b=>[b.block_type,b.content]));
 const rawMedia=parts.STORY_HOOK.suku_journey;
 const sourceQuestions=parts.KNOWLEDGE_CHECK.questions;
 const corrected=React.useMemo(()=>{
  const prepared=prepareMassPreview(rawMedia,live);
  const audio=applyBab6StudioAudioCorrections(prepared,prepareMassQuestions(prepared,sourceQuestions),{live});
  return {...audio,media:prepareJisimPlacementPreview(prepareRibbonPracticePreview(audio.media,live),live)};
 },[rawMedia,sourceQuestions,live]);
 const media=corrected.media,all=corrected.questions;
 const [voice,setVoice]=useState(true),[phase,setPhase]=useState(0),[furthest,setFurthest]=useState(0);
 const [example,setExample]=useState(0),[taskIndex,setTask]=useState(0),[step,setStep]=useState(0),[taskWrong,setTaskWrong]=useState(false);
 const [wonTask,setWonTask]=useState(null),[praisePlayed,setPraisePlayed]=useState(false);
 const [ribbonAligned,setRibbonAligned]=useState(false);
 const [ribbonBeat,setRibbonBeat]=useState("idle"),[ribbonManualStep,setRibbonManualStep]=useState(0);
 const [massRecordBeat,setMassRecordBeat]=useState("idle"),[massManualStep,setMassManualStep]=useState(0);
 const [fruitPlaced,setFruitPlaced]=useState(false),[jisimBoxesChecked,setJisimBoxesChecked]=useState(false);
 const [ribbonRecapReady,setRibbonRecapReady]=useState(false),[practiceReminderDone,setPracticeReminderDone]=useState(false);
 const [massObject,setMassObject]=useState(false),[massCubes,setMassCubes]=useState(0);
 const fruitIllustration=!live&&phase===1&&media.kind==="kenali-jisim"&&example===1;
 const fruitBoxObservation=!live&&phase===1&&media.fruitStoryDraft&&example===3;
 const ribbonStage=!live&&phase===1&&media.kind==="kenali-panjang"?media.explore[example]?.visual?.ribbonStage:null;
 const resetRibbonTeacher=()=>{setRibbonRecapReady(false);setRibbonBeat("idle");setRibbonManualStep(0);};
 const resetMassTeacher=()=>{setMassRecordBeat("idle");setMassManualStep(0);};
 const selectExample=i=>{resetRibbonTeacher();resetMassTeacher();setRibbonAligned(false);setFruitPlaced(false);setJisimBoxesChecked(false);setMassObject(false);setMassCubes(0);setExample(i);};
 const [memory,setMemory]=useState(0),[revealed,reveal]=useState(false);
 const [settlement,setSettlement]=useState({core:null,bonus:null});
 const [saving,setSaving]=useState(false),[serverError,setError]=useState(""),[checked,setChecked]=useState(null);
 const actionBusy=React.useRef(false), selections=React.useRef({});
 const [page,setPage]=useState("core"),[index,setQuestion]=useState(0),[answer,setAnswer]=useState(null),[replay,setReplay]=useState(0);
 const go=n=>{setWonTask(null);setPraisePlayed(false);resetRibbonTeacher();resetMassTeacher();setPracticeReminderDone(false);setRibbonAligned(false);setFruitPlaced(false);setJisimBoxesChecked(false);setMassObject(false);setMassCubes(0);setPhase(n);setFurthest(f=>Math.max(f,n));};
 const pickPhase=n=>{if(page==="core"&&phase<5&&n<=furthest)go(n);};
 const qIndex=page==="bonus"?index+5:index;
 const q=all[qIndex];
 const right=live?checked?.index===qIndex&&checked?.choice===answer&&checked?.correct===true:answer===q?.correct_index;
 const feedback=live?checked?.feedback:q?.explanation;
 const task=media.practice[taskIndex], stepSpec=task.steps[step];
 const taskDone=step>=task.steps.length;
 // Draf Kenali: the task-wide hint describes the later half-fill step.
 // When retrying the empty-jug step, reuse its own narration verbatim.
 const emptyJugRetry=!live&&media.kind==="kenali-cecair"&&taskIndex===0&&step===0;
 const taskRetryText=emptyJugRetry?stepSpec?.say:stepSpec?.hint||task.hint;
 const taskRetryCue=emptyJugRetry?"cuba-"+taskIndex+"-"+step:
  stepSpec?.hint?"cuba-"+taskIndex+"-"+step+"-cuba":"cuba-"+taskIndex+"-cuba";
 // Keep countable cups visible. The labelled total belongs to feedback.
 const hideRecordedCount=!live&&media.kind==="sukat-cecair"&&qIndex===0&&!right;
 const flash=media.cards[memory];
 const pictureReveal=media.kind==="ukur-panjang"&&Boolean(flash.visual);
 const memoryAnswerId=React.useId();
 const massSetup=media.massPreview&&phase===1&&example===0;
 const massBalance=media.massPreview&&phase===1&&example===1;
 const massTotal=massBalance?media.explore[example].visual.total:0;
 const massDemoState=massBalance?equalMassState(massCubes,massTotal):null;
 const extraTeroka=bab6InteractionCue({fruitIllustration,fruitPlaced,massSetup,massObject,massBalance,count:massDemoState?.count,target:massTotal,ribbonStage,ribbonRecapReady});
 const alignCue=ribbonStage==="align"&&ribbonAligned?RIBBON_ALIGNED_CUE:null;
 const routedTeroka=fruitBoxObservation&&jisimBoxesChecked?JISIM_BOX_RESULT_CUE:alignCue??extraTeroka;
 // Play the first hands-on reminder before the original instruction/picks, not over them.
 const practiceReminder=!live&&voice&&media.massPreview&&phase===2&&taskIndex===0&&step===1&&!taskDone&&!taskWrong&&!practiceReminderDone&&Boolean(media.clips?.[MASS_REMINDER_CUE]);
 const standardCue=page==="bonus-intro"?"bonus-intro":page==="bonus-done"?"bonus-done":phase===5&&page==="core"?"closing":phase===0?"opening":phase===1?(routedTeroka&&media.clips?.[routedTeroka]?routedTeroka:"teroka-"+example):phase===2?practiceReminder?MASS_REMINDER_CUE:taskDone?"cuba-"+taskIndex+"-betul":taskWrong?taskRetryCue:"cuba-"+taskIndex+"-"+step:phase===3?"ingat-"+memory+(revealed?"-jawapan":"-teka"):answer===null?"soalan-"+qIndex+"-stem":right?"soalan-"+qIndex+"-betul":"soalan-"+qIndex+"-cuba";
 const praise=cubaPraiseFor(media,{live,phase,taskIndex,done:taskDone,wonTask,assets:cubaPraiseAssets});
 const playsPracticePraise=Boolean(praise?.url&&voice&&!praisePlayed);
 const cue=playsPracticePraise?praise.key:standardCue;
 const cueUrl=playsPracticePraise?praise.url:media.clips?.[cue];
 const [clipDone,setClipDone]=useState("");
 const [builtUnits,setBuiltUnits]=useState({});
 const [visualAudio,setVisualAudio]=useState({});
 const visualStatus=(key,status,option=null)=>setVisualAudio({key,status,option,seconds:0});
 const visualTime=(key,seconds)=>setVisualAudio(v=>v.key===key?{...v,seconds}:v);
 const ribbonCompare=ribbonStage==="compare";
 const ribbonPrimaryCue="teroka-"+example;
 const ribbonCaption=ribbonCompare?media.explore[example].say:"";
 const ribbonTimed=ribbonCompare&&ribbonTeacherClipMatches(media.clips?.[ribbonPrimaryCue],media.scripts?.[ribbonPrimaryCue],ribbonCaption);
 const ribbonFrame=ribbonTimed&&cue===ribbonPrimaryCue;
 const ribbonBlocked=visualAudio.key===ribbonPrimaryCue&&visualAudio.status==="blocked";
 const ribbonManual=ribbonCompare&&(!voice||!ribbonTimed||ribbonBlocked);
 const ribbonFocus=ribbonManual?[null,"start","ends","blue"][ribbonManualStep]:
  ribbonFrame&&visualAudio.key===ribbonPrimaryCue&&visualAudio.status==="playing"?ribbonVisualFocus(ribbonBeat):null;
 const ribbonDepth=ribbonManual?Math.max(1,ribbonManualStep):ribbonRecapReady?3:ribbonTextDepth(ribbonBeat);
 const ribbonLines=(ribbonCaption.match(/[^.!?]+[.!?]*/gu)??[]).map(s=>s.trim()).filter(Boolean);
 const replayRibbon=()=>{resetRibbonTeacher();setReplay(r=>r+1);};
 const showMassTeacher=!live&&phase===1&&media.massPreview&&example===2&&massRecordDiagramMatches(media.explore[example]?.visual);
 const massRecordSlot="teroka-2";
 const massRecordTimed=showMassTeacher&&massRecordClipMatches(media.clips?.[massRecordSlot],media.scripts?.[massRecordSlot],media.explore[example]?.say);
 const massRecordFrame=massRecordTimed&&cue===massRecordSlot;
 const massRecordBlocked=visualAudio.key===massRecordSlot&&visualAudio.status==="blocked";
 const massRecordFallback=showMassTeacher&&(!voice||!massRecordTimed||massRecordBlocked);
 const massRenderedBeat=massRecordFallback?massRecordManual[massManualStep]:massRecordBeat;
 const massTeacher=massRecordTeacherState(massRenderedBeat);
 const massTeacherFocus=massRecordFallback||visualAudio.key===massRecordSlot&&visualAudio.status==="playing"?massTeacher.focus:[];
 const replayMass=()=>{resetMassTeacher();setReplay(r=>r+1);};
 const toggleVoice=()=>{if(praise&&!praisePlayed)setPraisePlayed(true);if(ribbonCompare)replayRibbon();if(showMassTeacher)replayMass();setVoice(x=>!x);};
 const narrated=clipDone===cue||!cueUrl||!voice;
 const repeatedMeasure=phase===2&&!taskDone&&task.interaction==="measure-build-compare"&&step<task.visual.rows.length;
 const taskPlan=!practiceReminder&&phase===2&&!taskDone&&(!taskWrong||repeatedMeasure)?
  ribbonPracticeActionAudio(media,taskIndex,step,stepSpec)??jisimPlacementAudio(media,taskIndex,step,stepSpec)??spokenChoicePlan(media.clips,"cuba-"+taskIndex+"-"+step,stepSpec.options,"cuba-"+taskIndex+"-"+step):null;
 const quizPlan=(phase===4||page==="bonus")&&answer===null?spokenChoicePlan(media.clips,"soalan-"+qIndex,q.options):null;
 const taskTake=!practiceReminder&&!live&&phase===2&&!taskDone&&(!taskWrong||emptyJugRetry)?media.choiceTakes?.["cuba-"+taskIndex+"-"+step]:null;
 const quizTake=!live&&(phase===4||page==="bonus")&&answer===null?media.choiceTakes?.["soalan-"+qIndex]:null;
 const noAudio=Object.keys(media.clips||{}).length===0;
 const goodCue=narrated?"ready":undefined;
 const resetQuestion=()=>{setAnswer(null);setChecked(null);setError("");setReplay(x=>x+1);};
 function startBonus(){setQuestion(0);resetQuestion();setPage("bonus");}
 async function chooseAnswer(i){
  if(actionBusy.current||right)return;
  if(!live){setAnswer(i);return;}
  actionBusy.current=true;setSaving(true);setError("");
  try {
   const result=await rewardActions.onCheck(qIndex,i);
   setChecked({index:qIndex,choice:i,...result});setAnswer(i);
   if(result.correct===true)selections.current[qIndex]=i;
  }catch{setError("Pilihan belum disemak. Sentuh jawapan sekali lagi.");}
  finally{actionBusy.current=false;setSaving(false);}
 }
 async function nextQuestion(){
  if(!right||actionBusy.current)return;
  if(index<4){setQuestion(n=>n+1);resetQuestion();return;}
  actionBusy.current=true;setSaving(true);setError("");
  try{
   if(live){
    const bonus=page==="bonus";
    const indexes=Array.from({length:5},(_,i)=>selections.current[i+(bonus?5:0)]);
    const reward=await (bonus?rewardActions.onBonusComplete:rewardActions.onCoreComplete)(indexes);
    if(!reward)throw Error("Ganjaran belum disahkan.");
    setSettlement(s=>({...s,[bonus?"bonus":"core"]:reward}));
   }
   if(page==="bonus"){setPage("bonus-done");if(!live)onPreviewComplete?.();return;}
   go(5);
   void confetti({particleCount:50,disableForReducedMotion:true,zIndex:160});
  }catch{setError("Kemajuan belum disimpan. Cuba tekan Selesai semula.");}
  finally{actionBusy.current=false;setSaving(false);}
 }
 function doTask(option){
  if(taskDone)return;
  if(task.interaction==="measure-build-compare"&&step<task.visual.rows.length){
   const key=taskIndex+":"+step;
   const move=independentMeasureMove(builtUnits[key]??0,task.visual.rows[step].amount,option);
   if(move.result==="retry"){setTaskWrong(true);setReplay(r=>r+1);return "retry";}
   if(move.result==="place"){
    setBuiltUnits(prev=>({...prev,[key]:move.next}));
    setTaskWrong(false);
    return "place";
   }
  }
  if(option!==stepSpec.target){setTaskWrong(true);setReplay(r=>r+1);return;}
  setTaskWrong(false);
  if(!live&&step===task.steps.length-1){setWonTask(taskIndex);setPraisePlayed(!voice);}
  setStep(s=>s+1);
 }
 function nextTask(){if(!taskDone)return;setWonTask(null);setPraisePlayed(false);if(taskIndex===media.practice.length-1)go(3);else {setTask(i=>i+1);setStep(0);setTaskWrong(false);}}
 const speaking=voice&&visualAudio.status==="playing";
 const prefix=phase===2?"cuba-"+taskIndex+"-"+step:phase===4||page==="bonus"?"soalan-"+qIndex:null;
 const optionList=phase===2&&!taskDone?stepSpec.options:q?.options;
 const spokenChoice=speaking&&prefix&&visualAudio.key?.startsWith(prefix+"-pilihan-")?optionList?.[visualAudio.option]:null;
 const cueInProgress=speaking&&visualAudio.key===cue;
 const demo=phase===1&&media.explore[example]?.visual?.mode==="align"&&Boolean(media.explore[example].visual.offsets);
 const weighDemo=live&&phase===1&&media.kind==="kenali-jisim"&&example===1;
 const weighTime=visualAudio.key===cue?visualAudio.seconds:0;
 const demoWeigh=fruitIllustration?(fruitPlaced?2:0):weighDemo&&voice&&media.clips?.[cue]?(visualAudio.key===cue&&visualAudio.status==="ended"?2:weighTime>=8.2?2:weighTime>=7?1:0):undefined;

 const weightDemo=live&&phase===1&&media.kind==="ukur-jisim"&&example===0;
 const wt=visualAudio.key===cue?visualAudio.seconds:0;
 const weightEnd=visualAudio.key===cue&&visualAudio.status==="ended";
 const demoWeight=massSetup?{object:massObject,count:0}:massBalance?{object:true,count:massDemoState.count}:weightDemo&&voice&&media.clips?.[cue]?{object:weightEnd||wt>=4,count:weightEnd?5:Math.max(0,Math.min(5,Math.floor((wt-6.3)/.85)))}:undefined;
 const firstClipDemo=phase===1&&media.kind==="ukur-panjang"&&example===0;
 const demoUnits=firstClipDemo&&voice&&media.clips?.[cue]&&!(visualAudio.key===cue&&["ended","blocked"].includes(visualAudio.status))?Math.max(0,Math.min(4,Math.floor((visualAudio.key===cue?visualAudio.seconds:0)-.3))):undefined;
 // Time ranges use this exact teroka-2 asset's pause boundaries, in audio time.
 const bodyDemo=phase===1&&media.kind==="ukur-panjang"&&example===2&&
  media.clips?.[cue]?.endsWith("_speech_90d995c3.audio");
 const sec=visualAudio.seconds??0;
 const bodyCue=bodyDemo&&cueInProgress?(sec>=13.12&&sec<17.22?"depa":sec>=9.54&&sec<12.56?"langkah":sec>=6.60&&sec<9.24?"jengkal":null):null;
 const measureCounts=task.interaction==="measure-build-compare"?
  task.visual.rows.map((r,i)=>step>i?r.amount:step===i?builtUnits[taskIndex+":"+i]??0:0):undefined;
 const demoMoved=demo&&(!voice||!media.clips?.[cue]||visualAudio.key===cue&&(["blocked","ended"].includes(visualAudio.status)||visualAudio.seconds>=1.9));
 const diagram=(spec,attrs)=> <DraftDiagram media={media} spec={spec} visualTheme={!live?media.kind:undefined} spokenChoice={spokenChoice} cueInProgress={cueInProgress} bodyCue={bodyCue} {...attrs}/>;
 const action=(label,onClick)=> <button type="button" className={WANG_PRIMARY} data-suku-next={goodCue} onClick={onClick}>{label}</button>;
 const opening=media.opening,closing=media.closing;
 const closingMeasures=media.kind==="ukur-panjang"?media.explore[1]?.visual:null;
 const bridgeRows=closingMeasures?.unit==="klip"?[...closingMeasures.rows].sort((a,b)=>b.amount-a.amount):[];

 const latestTask=media.practice[media.practice.length-1];
 const ending=phase===5;
 const art=media.massPreview?media.preflight?.art?.[ending?"ending":"opening"]:null;
 const scene=art?{url:art.url,alt:art.state}:sukatanDraftArt(media.kind,ending,live)??media.storyArt?.[ending?"ending":"opening"];
 const hero=media.diagrams==="sukatan-v1"?<SukatanStoryHero kind={media.kind} ending={ending} draftChoices={!live?closing.visualChoices:undefined} scene={scene} captionOverride={media.massPreview?(ending?closing.caption:opening.caption):undefined}/>:
  scene?.url?<img src={scene.url} alt={scene.alt||""} className="mx-auto aspect-[2/1] w-full rounded-xl object-cover" data-story-panel/>:
  <small>{ending?"Ilustrasi akhir belum dipasang.":"Ilustrasi misi belum dipasang."}</small>;
 return <WangVoice.Provider value={{enabled:voice,mission:"studio-draft",clips:{}}}>
 <section className="mx-auto max-w-2xl space-y-4" aria-label={sectionName}>
 <header className="flex flex-wrap items-center justify-center gap-3"><h2 className={title}>{lesson.meta?.title||lesson.metadata?.title}</h2>
 {!live&&<small className="rounded-lg bg-amber-100 px-2 py-1 font-semibold text-amber-950">Pratonton draf · Tidak menyimpan kemajuan</small>}
 {noAudio?<small>Draf · audio Suku belum dijana</small>:<button type="button" aria-pressed={voice} className={WANG_BUTTON} onClick={toggleVoice}>Suara Suku: {voice?"Hidup":"Mati"}</button>}</header>
 {page==="core"&&<StudyQuestPreviewTrail stage={Math.min(phase,4)} furthest={Math.min(furthest,4)} done={phase===5} onSelect={pickPhase}/>}
 <article className={card}>
 {!quizPlan&&!quizTake&&!taskTake&&(!taskPlan||repeatedMeasure&&taskWrong)&&cueUrl&&<WangNarration key={cue+":"+replay} slot={cue} clipUrl={cueUrl} playbackRate={.88} waitForArt={cue==="opening"||cue==="closing"}
  onFrame={ribbonFrame?t=>setRibbonBeat(ribbonTeacherBeat(t)):massRecordFrame?t=>setMassRecordBeat(massRecordTeacherBeat(t)):undefined} reportPauses={ribbonFrame||massRecordFrame}
  onTime={demo||firstClipDemo||weighDemo||weightDemo||bodyDemo?seconds=>visualTime(cue,seconds):undefined} onStatus={x=>{visualStatus(cue,x);if(["ended","blocked","disabled"].includes(x))setClipDone(cue);else setClipDone("");
   if(x==="ended"&&ribbonStage==="compare"&&cue==="teroka-"+example&&media.clips?.[RIBBON_RECAP_CUE])setRibbonRecapReady(true);
   if(x==="ended"&&massRecordFrame)setMassRecordBeat("ended");
   if(x==="ended"&&cue===MASS_REMINDER_CUE)setPracticeReminderDone(true);
   if(playsPracticePraise&&["ended","blocked","disabled"].includes(x))setPraisePlayed(true);}}/>}
 {page==="bonus-intro"?<><h3 className={title}>Latihan Bonus</h3><p>Nak cuba lagi? Jom jawab lima soalan bonus.</p>{action("Mula Bonus",startBonus)}</>:
 page==="bonus-done"?<><h3 className={title}>Syabas! Bonus selesai.</h3>{live?<SubtopicRewardNotice reward={settlement.bonus}/>:<p>Pratonton · +5 syiling contoh</p>}{action("Kembali ke Misi Berjaya",()=>setPage("core"))}</>:
 phase===5&&page==="core"?<><h3 className={title}>Misi Berjaya!</h3>{hero}
 {bridgeRows.length===2&&<div className="mx-auto grid w-full max-w-sm grid-cols-2 gap-2" aria-label="Ukuran jalur jambatan">
  {bridgeRows.map((row,i)=><div key={row.label} className={`rounded-xl border p-2 text-sm font-bold ${i===0?"border-[#AACCF0] bg-[#EAF4FF] text-[#173D6C]":"border-[#E6C981] bg-[#FFF5D9] text-[#5F4018]"}`}>
   <span className="block">{row.label}</span><span className="block text-base">{row.amount} {closingMeasures.unit}</span>
  </div>)}
 </div>}
 <p>{closing.text}</p>{!live&&!media.clips?.closing&&(media.massPreview||closing.audioRevision==="prasemakan-sebab-penutup")&&<small className="block text-slate-600">Audio Leda cerita penutup belum lengkap.</small>}<MissionEndReward reward={live?settlement.core:previewMissionAward(media.kind)} preview={!live} onMap={live?onMap:undefined} hasClip={Boolean(media.clips?.closing)} voiceEnabled={voice} voiceStatus={narrated?"ended":"loading"} sound={false} onBonus={()=>setPage("bonus-intro")}/>
 <div className="flex flex-wrap justify-center gap-2">{action("Cuba Bonus",()=>setPage("bonus-intro"))}{live&&onMap?<button type="button" className={WANG_BUTTON} onClick={onMap}>Kembali ke Peta</button>:onExit&&<button type="button" className={WANG_BUTTON} onClick={onExit}>Kembali ke Studio</button>}</div></>:
 phase===0?<><div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-left" data-suku-greeting>
 <img src={portrait} width="56" height="56" alt="" className="size-12 shrink-0 rounded-full object-cover sm:size-14"/><div><p className="text-sm font-bold">Suku Penyu</p><p className="font-semibold">{opening.greeting}</p></div></div>
 <h3 className={title}>Misi: {opening.title}</h3>{hero}
 <p>{opening.text}</p><p className="font-semibold">{opening.task}</p>{media.massPreview&&!media.clips?.opening&&<small className="block text-slate-600">Audio Leda cerita pembukaan belum lengkap.</small>}{action("Mulakan Pengembaraan",()=>go(1))}</>:
 phase===1?<><p className="text-sm font-bold">Teroka · {example+1} / {media.explore.length}</p><h3 className={title}>{media.explore[example].title}</h3>
 {ribbonStage?<RibbonTeachingDiagram spec={media.explore[example].visual} aligned={ribbonAligned} teacherFocus={ribbonFocus}/>:diagram(media.explore[example].visual,{key:example+":"+replay,demoMoved,demoUnits,demoWeigh,demoWeight,showEmptyBaseline:fruitIllustration,showEqualPanLine:fruitBoxObservation&&jisimBoxesChecked,recordTeacher:showMassTeacher?{beat:massRenderedBeat,count:massTeacher.count,focus:massTeacherFocus}:undefined})}
 {ribbonCompare?<div className="space-y-2" data-ribbon-transcript>
  {ribbonLines.slice(0,ribbonDepth).map((line,i)=><p key={i} data-ribbon-transcript-sentence={i+1}>{line}</p>)}
  {ribbonManual&&<button type="button" className={WANG_BUTTON} data-ribbon-manual onClick={()=>setRibbonManualStep(n=>n>=3?0:n+1)}>
   {["Tunjuk garisan mula","Tunjuk kedua-dua hujung kanan","Tunjuk reben yang lebih panjang","Ulang langkah tunjuk"][ribbonManualStep]}</button>}
  {voice&&ribbonTimed&&!ribbonBlocked&&<button type="button" className={WANG_BUTTON} onClick={replayRibbon}>Ulang panduan reben</button>}
 </div>:showMassTeacher?<div className="space-y-2" data-mass-teacher-transcript>
  {MASS_RECORD_TEACHER.lines.slice(0,massTeacher.caption).map((line,i)=><p key={i} data-mass-teacher-sentence={i+1}>{line}</p>)}
  {massRecordFallback&&<button type="button" className={WANG_BUTTON} onClick={()=>setMassManualStep(n=>(n+1)%massRecordManual.length)}>
   {["Tunjuk rekod kantung merah","Tunjuk rekod kantung hijau","Banding kiub yang sama jisim","Tunjuk kantung yang lebih ringan","Ulang langkah timbang"][massManualStep]}</button>}
  {voice&&massRecordTimed&&!massRecordBlocked&&<button type="button" className={WANG_BUTTON} onClick={replayMass}>Ulang panduan timbangan</button>}
 </div>:<p>{fruitIllustration&&fruitPlaced?BAB6_INTERACTION_SCRIPTS["kenali-jisim"][FRUIT_PLACED_CUE]:media.explore[example].say}</p>}
 {massSetup&&(!massObject?action("Letak kantung merah",()=>setMassObject(true)):<p role="status" className="font-bold">{BAB6_INTERACTION_SCRIPTS["ukur-jisim"][BAG_PLACED_CUE]}</p>)}
 {massBalance&&<div className="space-y-2">{massDemoState.balanced?<p role="status" className="font-bold">{bab6CubeStatus(massDemoState.count,massTotal)}</p>:<>{massDemoState.count>0&&<p role="status">{bab6CubeStatus(massDemoState.count,massTotal)}</p>}{action("Tambah satu kiub",()=>setMassCubes(n=>Math.min(massTotal,n+1)))}</>}<button type="button" className={WANG_BUTTON} onClick={()=>setMassCubes(0)}>Ulang timbangan</button></div>}
 {media.massPreview&&example===2&&(!showMassTeacher||massTeacher.caption>=3)&&<SameSizeWeightEvidence/>}
 {media.massPreview&&example<3&&!media.clips?.[cue]&&<small className="block text-slate-600">Audio Leda bagi penerangan baharu belum lengkap.</small>}
 {fruitIllustration&&<>{fruitPlaced?<button type="button" className={WANG_BUTTON} onClick={()=>{setFruitPlaced(false);setReplay(r=>r+1);}}>Lihat penimbang kosong</button>:action("Letak kedua-dua buah",()=>setFruitPlaced(true))}</>}
 {fruitBoxObservation&&(jisimBoxesChecked?<p role="status" data-jisim-equal-observed>{JISIM_FRUIT_STORY.equalReveal}</p>:action("Semak kedudukan piring",()=>setJisimBoxesChecked(true)))}
 {ribbonStage==="align"&&(ribbonAligned?<p role="status">{RIBBON_ALIGNED_SCRIPT}</p>:action("Rapatkan reben",()=>setRibbonAligned(true)))}
 {ribbonCompare&&ribbonDepth===3&&<p className="font-bold text-emerald-900">{BAB6_INTERACTION_SCRIPTS["kenali-panjang"][RIBBON_RECAP_CUE]}</p>}
 {ribbonStage&&media.pendingRibbonAudio?.includes(cue)&&<small className="block text-slate-600">Audio contoh ini belum dikemas kini.</small>}
 <div className="flex flex-wrap justify-center gap-2">{example>0&&<button type="button" className={WANG_BUTTON} onClick={()=>selectExample(example-1)}>Contoh sebelumnya</button>}
 {(ribbonStage==="align"&&!ribbonAligned)||(massSetup&&!massObject)||(massBalance&&!massDemoState.balanced)||(fruitBoxObservation&&!jisimBoxesChecked)?null:example<media.explore.length-1?action("Lihat contoh seterusnya",()=>selectExample(example+1)):action("Pergi ke Cuba",()=>go(2))}</div></>:
 phase===2?<><h3 className={title}>Cuba · {taskIndex+1} / {media.practice.length}</h3>
 {praise&&<p role="status" data-cuba-praise className="mx-auto w-fit rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 font-bold text-emerald-950">{praise.text}</p>}
 <p className="font-bold">{taskDone?task.feedback:stepSpec.say}</p>
 {media.massPreview&&taskIndex===0&&step>0&&!taskDone&&<p>{BAB6_INTERACTION_SCRIPTS["ukur-jisim"][MASS_REMINDER_CUE]}</p>}
 {media.massPreview&&!taskDone&&((taskIndex===1&&step===2&&!media.choiceTakes?.["cuba-1-2"])||(taskIndex===0&&(step===0||step===task.steps.length-1)&&!media.clips?.[cue]))&&<small className="block text-slate-600">{taskIndex===1?"Audio Leda pilihan A dan B perlu disemak.":"Audio Leda bagi arahan baharu belum lengkap."}</small>}
 {diagram(task.visual,{phase:step,task,done:taskDone,onPick:taskDone?undefined:doTask,options:taskDone?[]:stepSpec.options,measureCounts})}
 {!taskDone&&(taskPlan||taskTake?<SpokenChoiceButtons key={"task-"+taskIndex+"-"+step+(emptyJugRetry?":"+replay:"")} plan={taskPlan} continuousTake={taskTake} choices={stepSpec.options} label="Pilihan tindakan" active={!taskWrong||emptyJugRetry} locked={false} selected={null} onChoose={i=>doTask(stepSpec.options[i])} onRestart={repeatedMeasure?()=>setTaskWrong(false):undefined} retainAudioOnAction={repeatedMeasure} rate={.88} onCue={visualStatus}/>:
 <div role="group" aria-label="Pilihan tindakan" className="grid gap-2 sm:grid-cols-2" data-suku-actions={goodCue}>
 {stepSpec.options.map(o=><button type="button" key={o} className={WANG_BUTTON+" leading-snug"} onClick={()=>doTask(o)}><span aria-hidden="true">{sukatanIcon(o)}</span>{o}</button>)}</div>)}
 {taskWrong&&<p role="status">Cuba lagi. {taskRetryText}</p>}
 {taskDone&&action(task===latestTask?"Pergi ke Ingat":"Cuba seterusnya",nextTask)}</>:
 phase===3?<><h3 className={title}>Kad Ingat {memory+1} / {media.cards.length}</h3>
 {pictureReveal?<><p className="font-bold">{flash.front}</p>
  <div className="relative mx-auto w-full max-w-lg rounded-2xl">
   {diagram(flash.visual,{hideFocus:!revealed})}
   <button type="button" aria-label={revealed?"Sembunyikan jawapan":"Sentuh gambar untuk semak"}
    aria-controls={memoryAnswerId} aria-expanded={revealed}
    className="absolute inset-0 z-10 w-full cursor-pointer rounded-2xl border-2 border-[#08765A] bg-transparent focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#08765A]"
    onClick={()=>reveal(value=>!value)}/>
  </div>
  {!revealed&&<p aria-hidden="true" className="text-sm font-semibold text-[#174D3E]">Sentuh gambar untuk semak</p>}
  <p id={memoryAnswerId} role="status" hidden={!revealed}>{revealed?flash.back:""}</p></>:
 <>{diagram(flash.visual,{hideFocus:!revealed})}<p className="font-bold">{flash.front}</p>{revealed?<p role="status">{flash.back}</p>:action("Sentuh kad untuk semak",()=>reveal(true))}</>}
 {revealed&&action(memory===media.cards.length-1?"Pergi ke Pengukuhan":"Kad seterusnya",()=>{if(memory===media.cards.length-1){go(4);return;}setMemory(x=>x+1);reveal(false);})}</>:
 <><h3 className={title}>{page==="bonus"?"Bonus":"Pengukuhan"} · Soalan {index+1} / 5</h3>
 <p className="font-bold">{q.stem}</p>{media.massPreview&&qIndex===2&&!media.choiceTakes?.["soalan-2"]&&<small className="block text-slate-600">Audio Leda pilihan Gambar A, B dan C perlu disemak.</small>}{diagram(q.visual,{hideFocus:true,hideRecordedCount})}
 <SpokenChoiceButtons key={qIndex+":"+replay} plan={quizPlan} continuousTake={quizTake} choices={q.options} label="Pilihan jawapan" selected={answer} locked={right||saving} active={answer===null&&!saving} onChoose={chooseAnswer} onRestart={resetQuestion} groupCue={goodCue} rate={.88} onCue={visualStatus}/>
 {answer!==null&&<p role="status">{(right?"Betul! "+feedback:"Cuba lagi. "+(q.retry||"Lihat rajah."))}</p>}
 {serverError&&<p role="alert">{serverError}</p>}{saving?<button type="button" disabled className={WANG_PRIMARY}>Sedang menyemak…</button>:right&&action(index<4?"Soalan seterusnya":page==="bonus"?"Selesai Bonus":"Selesai",nextQuestion)}</>}
 </article>
 </section></WangVoice.Provider>;
}