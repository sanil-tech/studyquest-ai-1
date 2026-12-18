import { missionInvitationText } from "@/data/kssr/missionInvitation.mjs";
import BentukLessonFocus from "./BentukLessonFocus";
import {createSukuSpeechChannel} from "@/lib/sukuSpeechChannel.mjs";
import {bentukFocusAt,bentukFocusPlans} from "@/data/kssr/bentukFocus.mjs";
import React,{useRef,useState} from "react";
import BentukGuidedPractice from "./BentukGuidedPractice";
import {guidedMission,emptyGuidedEvidence,recordGuidedEvent} from "@/data/kssr/bentukGuidedPilot.mjs";
import confetti from "canvas-confetti";
import StudyQuestPreviewTrail from "@/components/StudyQuestPreviewTrail";
import {WANG_BUTTON,WANG_PRIMARY} from "@/components/wang/wangButtons.mjs";
import {WangVoice,WangNarration} from "@/components/wang/WangNarration";
import portrait from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";
import BentukDiagram,{BentukStory} from "./BentukDiagram";
import BentukPractice from "./BentukPractice";
import ShapeMark,{shapeToken} from "./BentukShapeMark";
import BentukSolidMark from "./BentukSolidMark";
import DataTakeNarrator from "./DataTakeNarrator";
import SpokenChoiceButtons from "./SpokenChoiceButtons";
import MissionEndReward from "./MissionEndReward";
import {spokenChoicePlan} from "@/lib/spokenChoicePlan.mjs";

const title="text-xl font-black text-emerald-950 sm:text-2xl";
const card="mx-auto max-w-2xl space-y-4 rounded-2xl border border-emerald-200 bg-white p-4 text-center sm:p-6";
const sectionName="Pengembaraan Suku";
import {previewMissionAward} from "@/lib/missionClosingFlow.mjs";

function DraftDiagram({media,spec,...attrs}){
 if(media.diagrams==="bentuk-v1")return <BentukDiagram key={JSON.stringify(spec)} spec={spec} {...attrs}/>;
 if(!spec)return null;
 return <aside className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm" role="note">Rajah draf belum dipasang.</aside>;
}

export default function StudioDraftJourney({lesson,onExit,onGuidedAttempt,studentName}){
 const parts=Object.fromEntries(lesson.blocks.map(b=>[b.block_type,b.content]));
 const media=parts.STORY_HOOK.suku_journey, all=parts.KNOWLEDGE_CHECK.questions;
 const isBentuk=media.diagrams==="bentuk-v1";
 const guided=media.kind===guidedMission;
 const evidence=useRef(null);
 const [speechChannel]=useState(createSukuSpeechChannel);
 function logGuided(event){
  const next=recordGuidedEvent(evidence.current??emptyGuidedEvidence(),event);
  evidence.current=next.state;
  if(onGuidedAttempt)next.records.forEach(onGuidedAttempt);
 }
 const [voice,setVoice]=useState(true),[phase,setPhase]=useState(0),[furthest,setFurthest]=useState(0);
 const [example,setExample]=useState(0),[taskIndex,setTask]=useState(0),[step,setStep]=useState(0),[taskWrong,setTaskWrong]=useState(false);
 const [memory,setMemory]=useState(0),[revealed,reveal]=useState(false);
 const [page,setPage]=useState("core"),[index,setQuestion]=useState(0),[answer,setAnswer]=useState(null),[replay,setReplay]=useState(0);
 const go=n=>{
  if(n!==phase)speechChannel.stop();
  // Reset the parent completion flag to match the child's fresh state on re-entry.
  // Otherwise the prior success clip mounts beside the new practice instruction.
  if(isBentuk&&n===2&&phase!==2){setStep(0);setTaskWrong(false);setClipDone("");}
  setPhase(n);setFurthest(f=>Math.max(f,n));
 };
 const pickPhase=n=>{
  if(page!=="core"||phase>=5||n>furthest||n===phase)return;
  if(guided&&phase===2&&taskIndex===1)logGuided({activity:"practice",type:"reset",reason:"leave-card"});
  go(n);
 };
 const qIndex=page==="bonus"?index+5:index;
 const q=all[qIndex];
 const right=answer===q?.correct_index;
 const transfer=guided&&phase===4&&page==="core"&&index===0;
 const task=media.practice[taskIndex], stepSpec=task.steps[step];
 const taskDone=step>=task.steps.length;
 const flash=media.cards[memory];
 const cue=page==="bonus-intro"?"bonus-intro":page==="bonus-done"?"bonus-done":phase===5&&page==="core"?"closing":phase===0?"opening":phase===1?"teroka-"+example:phase===2?taskDone?"cuba-"+taskIndex+"-betul":taskWrong?"cuba-"+taskIndex+"-cuba":"cuba-"+taskIndex+"-"+step:phase===3?"ingat-"+memory+(revealed?"-jawapan":"-teka"):answer===null?"soalan-"+qIndex+"-stem":right?"soalan-"+qIndex+"-betul":"soalan-"+qIndex+"-cuba";
 const [clipDone,setClipDone]=useState(""),[focus,setFocus]=useState(null),[clipStatus,setClipStatus]=useState("loading");
 const focusKey=media.kind+":"+cue;
 const focusPlan=isBentuk&&phase===1?bentukFocusPlans[focusKey]:null;
 const traceGuide=media.kind==="kenali-bentuk-2d"&&phase===1&&example===0;
 function focusClock(time){
  const target=bentukFocusAt(focusPlan,media.clips?.[cue],time);
  setFocus(old=>old?.key===focusKey&&old.target===target?old:{key:focusKey,target});
 }
 const narrated=clipDone===cue||!media.clips?.[cue]||!voice;
 const taskPlan=phase===2&&!taskDone&&!taskWrong&&!isBentuk?spokenChoicePlan(media.clips,"cuba-"+taskIndex+"-"+step,stepSpec.options,"cuba-"+taskIndex+"-"+step):null;
 const quizTake=(phase===4||page==="bonus")?media.groupedTakes?.["soalan-"+qIndex]:null;
 const quizPlan=!quizTake&&(phase===4||page==="bonus")?spokenChoicePlan(media.clips,"soalan-"+qIndex,q.options):null;
 const groupedSlots=Object.entries(media.groupedTakes||{}).flatMap(([k,t])=>[k.startsWith("soalan-")?k+"-stem":k,...t.windows.map((_,i)=>k+"-pilihan-"+i)]);
 const countAudio=new Set([...Object.keys(media.clips||{}),...groupedSlots]).size;
 const noAudio=countAudio===0;
 const partialAudio=isBentuk&&countAudio>0&&countAudio<Object.keys(media.scripts||{}).length;
 const goodCue=narrated?"ready":undefined;
 const spokenTargets=isBentuk&&q?.visual?.type==="shape-grid"?q.visual.spokenOptionTargets:null;
 function renderQuestionChoices(talking=null,ready=goodCue){
  const spokenShape=answer===null&&Number.isInteger(talking)?spokenTargets?.[talking]??null:null;
  return <>{spokenTargets&&diagram(q.visual,{reviewed:right,spokenShape})}{choices(talking,ready)}</>;
 }
 function renderQuizOption(name,i){
  const token=spokenTargets?.[i]??shapeToken(name);
  if(media.kind==="kenali-bentuk-3d"&&token){
   const typeToken=token==="piramid-persegi"?"piramid-model":token;
   // Compare named solids in matching neutral colours; keep the 2D distractor genuinely flat.
   const mark=typeToken==="bulatan"?<svg width="42" height="42" viewBox="0 0 42 42" aria-hidden="true"><circle cx="21" cy="21" r="13" fill="#91a2b3" stroke="#536779" strokeWidth="1.4"/></svg>:
    <BentukSolidMark token={typeToken} size={48} tone={i}/>;
   return <span className="flex flex-col items-center">{mark}<span>{name}</span></span>;
  }
  return <span className="flex flex-col items-center">{q.visual?.type==="shape-choice-bank"&&name.split(", ").length>1?<span className="flex justify-center flex-wrap">{name.split(", ").map((v,j)=>shapeToken(v)&&<ShapeMark key={j} token={shapeToken(v)} width={34} tone={j}/>)}</span>:token&&<ShapeMark token={token} width={42} tone={i}/>}<span>{name}</span></span>;
 }
 function choices(talking=null,ready=goodCue){
  return <SpokenChoiceButtons key={qIndex+":"+replay} plan={quizPlan} choices={q.options} label="Pilihan jawapan" selected={answer} locked={right} active={answer===null} onChoose={value=>{if(transfer)logGuided({activity:"transfer",type:"response",correct:value===q.correct_index});setAnswer(value);}} onRestart={resetQuestion} groupCue={ready} externalTalking={talking} rate={.88}
   renderChoice={!isBentuk?undefined:renderQuizOption}/>;
 }
 const resetQuestion=()=>{setAnswer(null);setReplay(x=>x+1);};
 function startBonus(){setQuestion(0);resetQuestion();setPage("bonus");}
 function endQuiz(){if(page==="bonus"){setPage("bonus-done");return;}go(5);void confetti({particleCount:50,disableForReducedMotion:true,zIndex:160});}
 function nextQuestion(){if(!right)return;if(index<4){setQuestion(n=>n+1);resetQuestion();}else endQuiz();}
 function doTask(option){
  if(taskDone)return;
  if(option!==stepSpec.target){setTaskWrong(true);setReplay(r=>r+1);return;}
  setTaskWrong(false);setStep(s=>s+1);
 }
 function nextTask(){if(!taskDone)return;if(taskIndex===media.practice.length-1)go(3);else {setTask(i=>i+1);setStep(0);setTaskWrong(false);}}
 const diagram=(spec,attrs)=> <DraftDiagram media={media} spec={spec} {...attrs}/>;
 const action=(label,onClick)=> <button type="button" className={WANG_PRIMARY+" min-w-0 max-w-full whitespace-normal break-words"} data-suku-next={goodCue} onClick={()=>{speechChannel.stop();onClick();}}>{label}</button>;
 const opening=media.opening,closing=media.closing;
 const latestTask=media.practice[media.practice.length-1];
 const scene=media.storyArt?.[phase===5?"ending":"opening"];
 const flatBentuk=["kenali-bentuk-2d","ciri-bentuk-2d","pola-bentuk-2d","corak-bentuk-2d"].includes(media.kind);
 return <WangVoice.Provider value={{enabled:voice,mission:"studio-draft",clips:{},speechChannel}}>
 <section className="mx-auto w-full min-w-0 max-w-2xl space-y-4 [overflow-wrap:anywhere]" aria-label={sectionName}>
 <header className="flex flex-wrap items-center justify-center gap-3"><h2 className={title}>{lesson.meta?.title||lesson.metadata?.title}</h2>
 <small className="rounded-lg bg-amber-100 px-2 py-1 font-semibold text-amber-950">Pratonton draf · Tidak menyimpan kemajuan</small>
 {partialAudio&&<small>Draf · audio Suku belum lengkap</small>}{noAudio?<small>Draf · audio Suku belum dijana</small>:<button type="button" aria-pressed={voice} className={WANG_BUTTON} onClick={()=>setVoice(x=>!x)}>Suara Suku: {voice?"Hidup":"Mati"}</button>}</header>
 {page==="core"&&<StudyQuestPreviewTrail stage={Math.min(phase,4)} furthest={Math.min(furthest,4)} done={phase===5} onSelect={pickPhase}/>}
 <article className={card}>
 {!((quizPlan||quizTake)&&answer===null)&&!taskPlan&&!(isBentuk&&phase===2&&!taskDone)&&media.clips?.[cue]&&<WangNarration key={cue+":"+replay} slot={cue} clipUrl={media.clips[cue]} playbackRate={.88} waitForArt={cue==="opening"||cue==="closing"}
  onClock={focusPlan?focusClock:undefined} reportPauses={Boolean(focusPlan)}
  onStatus={x=>{setClipStatus(x);if(x!=="playing")setFocus(null);if(["ended","blocked","disabled"].includes(x))setClipDone(cue);else setClipDone("");}}/>}
 {page==="bonus-intro"?<><h3 className={title}>Latihan Bonus</h3><p>Nak cuba lagi? Jom jawab lima soalan bonus.</p>{action("Mula Bonus",startBonus)}</>:
 page==="bonus-done"?<><h3 className={title}>Syabas! Bonus selesai.</h3><p>Pratonton · +5 syiling contoh</p>{action("Kembali ke Misi Berjaya",()=>setPage("core"))}</>:
 phase===5&&page==="core"?<><h3 className={title}>Misi Berjaya!</h3>{scene?.url?<img src={scene.url} alt={scene.alt||""} className="mx-auto aspect-[2/1] w-full rounded-xl object-cover" data-story-panel/>:isBentuk?<BentukStory completed flat={flatBentuk} missionId={media.kind}/>:<small>Ilustrasi akhir belum dipasang.</small>}
 <p>{closing.text}</p><MissionEndReward reward={previewMissionAward(media.kind)} preview hasClip={Boolean(media.clips?.closing)} voiceEnabled={voice} voiceStatus={narrated?"ended":"loading"} sound={false} onBonus={()=>setPage("bonus-intro")}/>
 <div className="flex flex-wrap justify-center gap-2">{action("Cuba Bonus",()=>setPage("bonus-intro"))}{onExit&&<button type="button" className={WANG_BUTTON} onClick={onExit}>Kembali ke Studio</button>}</div></>:
 phase===0?<><div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-left" data-suku-greeting>
 <img src={portrait} width="56" height="56" alt="" className="size-12 shrink-0 rounded-full object-cover sm:size-14"/><div><p className="text-sm font-bold">Suku Penyu</p><p className="font-semibold">{opening.greeting}</p></div></div>
 <h3 className={title}>Misi: {opening.title}</h3>{scene?.url?<img src={scene.url} alt={scene.alt||""} className="mx-auto aspect-[2/1] w-full rounded-xl object-cover" data-story-panel/>:isBentuk?<BentukStory flat={flatBentuk} missionId={media.kind}/>:<small>Ilustrasi misi belum dipasang.</small>}
 <p>{opening.missionProblem??opening.text}</p>
 {opening.invitation?<div className="mx-auto max-w-md space-y-1 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-center text-emerald-950" data-suku-mission-invitation>
  <p className="font-bold">{missionInvitationText(opening,studentName)}</p>
  <p>{opening.task}</p>
 </div>:<p className="font-semibold">{opening.task}</p>}
 {action("Mulakan Pengembaraan",()=>go(1))}</>:
 phase===1?<><p className="text-sm font-bold">Teroka · {example+1} / {media.explore.length}</p><h3 className={title}>{media.explore[example].title}</h3>
 {traceGuide?diagram(media.explore[example].visual,{traceGuide:{spoken:voice&&focus?.key===focusKey?focus.target:null,allowManual:!voice||!media.clips?.[cue]?.endsWith("/"+focusPlan?.clip)||clipStatus==="blocked"||clipStatus==="ended",onReplay:voice&&focusPlan?()=>{setClipStatus("loading");setClipDone("");setFocus(null);setReplay(r=>r+1);}:null}}):focusPlan?<BentukLessonFocus key={focusKey} plan={focusPlan} guided={guided&&example===1} onReplay={voice?()=>{setClipStatus("loading");setClipDone("");setFocus(null);setReplay(r=>r+1);}:null} spoken={voice&&focus?.key===focusKey?focus.target:null} allowManual={!voice||!media.clips?.[cue]?.endsWith("/"+focusPlan.clip)||clipStatus==="blocked"||clipStatus==="ended"}/>:<div className="rounded-xl">{diagram(media.explore[example].visual,{showRotation:media.kind==="kenali-bentuk-3d"&&example===0})}</div>}<p>{media.explore[example].say}</p>
 <div className="flex flex-wrap justify-center gap-2">{example>0&&<button type="button" className={WANG_BUTTON} onClick={()=>setExample(i=>i-1)}>Contoh sebelumnya</button>}
 {example<media.explore.length-1?action("Lihat contoh seterusnya",()=>setExample(i=>i+1)):action("Pergi ke Cuba",()=>go(2))}</div></>:
 phase===2?<><h3 className={title}>Cuba · {taskIndex+1} / {media.practice.length}</h3>
 {guided&&taskIndex===1?<BentukGuidedPractice key={taskIndex} task={task} taskIndex={taskIndex} clips={media.clips} groupedTakes={media.groupedTakes} done={taskDone} onEvidence={logGuided} onFinish={()=>{setClipDone("");setStep(task.steps.length);}}/>:isBentuk?<BentukPractice key={taskIndex} task={task} taskIndex={taskIndex} tapObjects={media.kind==="kenali-bentuk-3d"} clips={media.clips} groupedTakes={media.groupedTakes} onFinish={()=>setStep(task.steps.length)}/>:<><p className="font-bold">{taskDone?task.feedback:stepSpec.say}</p>{diagram(task.visual,{phase:step,task,done:taskDone})}
 {!taskDone&&(taskPlan?<SpokenChoiceButtons key={"task-"+taskIndex+"-"+step} plan={taskPlan} choices={stepSpec.options} label="Pilihan tindakan" active locked={false} selected={null} onChoose={i=>doTask(stepSpec.options[i])} rate={.88}/>:
 <div role="group" aria-label="Pilihan tindakan" className="grid gap-2 sm:grid-cols-2" data-suku-actions={goodCue}>
 {stepSpec.options.map(o=><button type="button" key={o} className={WANG_BUTTON+" leading-snug"} onClick={()=>doTask(o)}>{o}</button>)}</div>)}
 {taskWrong&&<p role="status">Cuba lagi. {task.hint}</p>}</>}
 {taskDone&&(!(guided&&taskIndex===1)||narrated)&&action(task===latestTask?"Pergi ke Ingat":"Cuba seterusnya",nextTask)}</>:
 phase===3?<><h3 className={title}>Kad Ingat {memory+1} / {media.cards.length}</h3><div className="rounded-xl">{diagram(flash.visual,{reviewed:revealed})}</div>
 <p className="font-bold">{flash.front}</p>
 {!revealed&&media.kind==="ciri-bentuk-3d"&&!media.clips?.[cue]&&<small className="text-amber-900">Draf · rakaman Leda untuk soalan ini belum tersedia.</small>}
 {revealed?<p role="status">{flash.back}</p>:action("Sentuh kad untuk semak",()=>reveal(true))}
 {revealed&&action(memory===media.cards.length-1?"Pergi ke Pengukuhan":"Kad seterusnya",()=>{if(memory===media.cards.length-1){go(4);return;}setMemory(x=>x+1);reveal(false);})}</>:
 <><h3 className={title}>{page==="bonus"?"Bonus":"Pengukuhan"} · Soalan {index+1} / 5</h3>
 <p className="font-bold">{q.stem}</p>{!spokenTargets&&diagram(q.visual,{reviewed:right})}
 {quizTake?<><DataTakeNarrator key={qIndex+":"+replay} take={quizTake} active={answer===null} replayLabel="Dengar soalan dan pilihan semula">{({talking,groupCue})=>renderQuestionChoices(talking,groupCue)}</DataTakeNarrator>{answer!==null&&!right&&voice&&<button type="button" className={WANG_BUTTON} onClick={resetQuestion}>Dengar soalan dan pilihan semula</button>}</>:renderQuestionChoices()}

 {answer!==null&&<p role="status">{(right?"Betul! "+q.explanation:"Cuba lagi. "+(q.retry||"Lihat rajah."))}</p>}
 {right&&action(index<4?"Soalan seterusnya":page==="bonus"?"Selesai Bonus":"Selesai",nextQuestion)}</>}
 </article>
 </section></WangVoice.Provider>;
}