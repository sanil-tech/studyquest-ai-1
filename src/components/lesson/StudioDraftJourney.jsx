import React,{useState} from "react";
import confetti from "canvas-confetti";
import StudyQuestPreviewTrail from "@/components/StudyQuestPreviewTrail";
import {WANG_BUTTON,WANG_PRIMARY} from "@/components/wang/wangButtons.mjs";
import {WangVoice,WangNarration} from "@/components/wang/WangNarration";
import portrait from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";
import DataDiagram,{DataStoryFrame,dataIcon} from "./DataDiagram";
import DataTakeNarrator from "./DataTakeNarrator";
import DataTerokaTeacher from "./DataTerokaTeacher";
import {dataPracticeFeedback} from "@/data/kssr/dataStudioSpec.mjs";
import {dataTeacherPlan} from "@/data/kssr/dataTeacherCue.mjs";
import DataPracticeNarrator from "./DataPracticeNarrator";
import SpokenChoiceButtons from "./SpokenChoiceButtons";
import MissionEndReward from "./MissionEndReward";
import {spokenChoicePlan} from "@/lib/spokenChoicePlan.mjs";

const title="text-xl font-black text-emerald-950 sm:text-2xl";
const card="mx-auto max-w-2xl space-y-4 rounded-2xl border border-emerald-200 bg-white p-4 text-center sm:p-6";
const sectionName="Pengembaraan Suku";
import {previewMissionAward} from "@/lib/missionClosingFlow.mjs";

function DraftDiagram({media,spec,...attrs}){
 if(media.diagrams==="data-v1")return <DataDiagram spec={spec} {...attrs}/>;
 if(!spec)return null;
 return <aside className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm" role="note">Rajah draf belum dipasang.</aside>;
}

export default function StudioDraftJourney({lesson,onExit}){
 const parts=Object.fromEntries(lesson.blocks.map(b=>[b.block_type,b.content]));
 const media=parts.STORY_HOOK.suku_journey, all=parts.KNOWLEDGE_CHECK.questions;
 const [voice,setVoice]=useState(true),[phase,setPhase]=useState(0),[furthest,setFurthest]=useState(0);
 const [example,setExample]=useState(0),[taskIndex,setTask]=useState(0),[step,setStep]=useState(0),[taskWrong,setTaskWrong]=useState(false);
 const [selected,setSelected]=useState([]);
 const [memory,setMemory]=useState(0),[revealed,reveal]=useState(false);
 const [page,setPage]=useState("core"),[index,setQuestion]=useState(0),[answer,setAnswer]=useState(null),[replay,setReplay]=useState(0);
 const go=n=>{setPhase(n);setFurthest(f=>Math.max(f,n));};
 const pickPhase=n=>{if(page==="core"&&phase<5&&n<=furthest)go(n);};
 const qIndex=page==="bonus"?index+5:index;
 const q=all[qIndex];
 const right=answer===q?.correct_index;
 const task=media.practice[taskIndex], stepSpec=task.steps[step];
 const taskDone=step>=task.steps.length;
 const flash=media.cards[memory];
 const cue=page==="bonus-intro"?"bonus-intro":page==="bonus-done"?"bonus-done":phase===5&&page==="core"?"closing":phase===0?"opening":phase===1?"teroka-"+example:phase===2?taskDone?"cuba-"+taskIndex+"-betul":taskWrong?"cuba-"+taskIndex+"-cuba":"cuba-"+taskIndex+"-"+step:phase===3?"ingat-"+memory+(revealed?"-jawapan":"-teka"):answer===null?"soalan-"+qIndex+"-stem":right?"soalan-"+qIndex+"-betul":"soalan-"+qIndex+"-cuba";
 const [clipDone,setClipDone]=useState("");
 const teacherPlan=phase===1&&page==="core"?dataTeacherPlan(media,example):null;
 const narrated=clipDone===cue||!media.clips?.[cue]||!voice;
 const taskTake=phase===2&&!taskDone&&!taskWrong?media.groupedTakes?.["cuba-"+taskIndex+"-"+step]:null;
 const quizTake=(phase===4||page==="bonus")&&answer===null?media.groupedTakes?.["soalan-"+qIndex]:null;
 const taskPlan=phase===2&&!taskDone&&!taskWrong?spokenChoicePlan(media.clips,"cuba-"+taskIndex+"-"+step,stepSpec.options,"cuba-"+taskIndex+"-"+step):null;
 const quizPlan=(phase===4||page==="bonus")&&answer===null?spokenChoicePlan(media.clips,"soalan-"+qIndex,q.options):null;
 const noAudio=Object.keys(media.clips||{}).length===0;
 const goodCue=narrated?"ready":undefined;
 const resetQuestion=()=>{setAnswer(null);setReplay(x=>x+1);};
 function startBonus(){setQuestion(0);resetQuestion();setPage("bonus");}
 function endQuiz(){if(page==="bonus"){setPage("bonus-done");return;}go(5);void confetti({particleCount:50,disableForReducedMotion:true,zIndex:160});}
 function nextQuestion(){if(!right)return;if(index<4){setQuestion(n=>n+1);resetQuestion();}else endQuiz();}
 function doTask(option){
  if(taskDone)return;
  const okay=task.tapMode==="unordered"?task.tapOrder.includes(option)&&!selected.includes(option):option===stepSpec.target;
  if(!okay){setTaskWrong(true);setReplay(r=>r+1);return;}
  setSelected(old=>[...old,option]);setTaskWrong(false);setStep(s=>s+1);
 }
 function nextTask(){if(!taskDone)return;if(taskIndex===media.practice.length-1)go(3);else {setTask(i=>i+1);setStep(0);setSelected([]);setTaskWrong(false);}}
 const diagram=(spec,attrs)=> <DraftDiagram media={media} spec={spec} {...attrs}/>;
 const action=(label,onClick)=> <button type="button" className={WANG_PRIMARY} data-suku-next={goodCue} onClick={onClick}>{label}</button>;
 const opening=media.opening,closing=media.closing;
 const latestTask=media.practice[media.practice.length-1];
 const scene=media.storyArt?.[phase===5?"ending":"opening"];
 const direct=media.diagrams==="data-v1" && (["sort","assemble-pictograph"].includes(task.visual?.kind) || task.tapOrder.length>1);
 return <WangVoice.Provider value={{enabled:voice,mission:"studio-draft",clips:{}}}>
 <section className="mx-auto max-w-2xl space-y-4" aria-label={sectionName}>
 <header className="flex flex-wrap items-center justify-center gap-3"><h2 className={title}>{lesson.meta?.title||lesson.metadata?.title}</h2>
 <small className="rounded-lg bg-amber-100 px-2 py-1 font-semibold text-amber-950">Pratonton draf · Tidak menyimpan kemajuan</small>
 {noAudio?<small>Draf · audio Suku belum dijana</small>:<button type="button" aria-pressed={voice} className={WANG_BUTTON} onClick={()=>setVoice(x=>!x)}>Suara Suku: {voice?"Hidup":"Mati"}</button>}</header>
 {page==="core"&&<StudyQuestPreviewTrail stage={Math.min(phase,4)} furthest={Math.min(furthest,4)} done={phase===5} onSelect={pickPhase}/>}
 <article className={card}>
 {!teacherPlan&&!quizTake&&!taskTake&&!quizPlan&&!taskPlan&&media.clips?.[cue]&&<WangNarration key={cue+":"+replay} slot={cue} clipUrl={media.clips[cue]} playbackRate={.88} waitForArt={cue==="opening"||cue==="closing"}
  onStatus={x=>{if(["ended","blocked","disabled"].includes(x))setClipDone(cue);else setClipDone("");}}/>}
 {page==="bonus-intro"?<><h3 className={title}>Latihan Bonus</h3><p>Nak cuba lagi? Jom jawab lima soalan bonus.</p>{action("Mula Bonus",startBonus)}</>:
 page==="bonus-done"?<><h3 className={title}>Syabas! Bonus selesai.</h3><p>Pratonton · +5 syiling contoh</p>{action("Kembali ke Misi Berjaya",()=>setPage("core"))}</>:
 phase===5&&page==="core"?<><h3 className={title}>Misi Berjaya!</h3>{media.diagrams==="data-v1"?<DataStoryFrame mission={media.kind} ending scene={scene}/>:scene?.url?<img src={scene.url} alt={scene.alt||""} className="mx-auto aspect-[2/1] w-full rounded-xl object-cover" data-story-panel/>:<small>Ilustrasi akhir belum dipasang.</small>}
 <p>{closing.text}</p><MissionEndReward reward={previewMissionAward(media.kind)} preview hasClip={Boolean(media.clips?.closing)} voiceEnabled={voice} voiceStatus={narrated?"ended":"loading"} sound={false} onBonus={()=>setPage("bonus-intro")}/>
 <div className="flex flex-wrap justify-center gap-2">{action("Cuba Bonus",()=>setPage("bonus-intro"))}{onExit&&<button type="button" className={WANG_BUTTON} onClick={onExit}>Kembali ke Studio</button>}</div></>:
 phase===0?<><div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-left" data-suku-greeting>
 <img src={portrait} width="56" height="56" alt="" className="size-12 shrink-0 rounded-full object-cover sm:size-14"/><div><p className="text-sm font-bold">Suku Penyu</p><p className="font-semibold">{opening.greeting}</p></div></div>
 <h3 className={title}>Misi: {opening.title}</h3>{media.diagrams==="data-v1"?<DataStoryFrame mission={media.kind} scene={scene}/>:scene?.url?<img src={scene.url} alt={scene.alt||""} className="mx-auto aspect-[2/1] w-full rounded-xl object-cover" data-story-panel/>:<small>Ilustrasi misi belum dipasang.</small>}
 <p>{opening.text}</p><p className="font-semibold">{opening.task}</p>{action("Mulakan Pengembaraan",()=>go(1))}</>:
 phase===1?<><p className="text-sm font-bold">Teroka · {example+1} / {media.explore.length}</p><h3 className={title}>{media.explore[example].title}</h3>
 {teacherPlan?<DataTerokaTeacher key={cue+":"+voice} plan={teacherPlan} slot={cue} voice={voice}
  renderDiagram={teacher=>diagram(media.explore[example].visual,{teacher})}
  reportStatus={x=>setClipDone(["ended","blocked","disabled"].includes(x)?cue:"")}/>:<>{diagram(media.explore[example].visual)}<p>{media.explore[example].say}</p></>}
 <div className="flex flex-wrap justify-center gap-2">{example>0&&<button type="button" className={WANG_BUTTON} onClick={()=>setExample(i=>i-1)}>Contoh sebelumnya</button>}
 {example<media.explore.length-1?action("Lihat contoh seterusnya",()=>setExample(i=>i+1)):action("Pergi ke Cuba",()=>go(2))}</div></>:
 phase===2?<><h3 className={title}>Cuba · {taskIndex+1} / {media.practice.length}</h3>
 <p className="font-bold" role={taskDone?"status":undefined}>{taskDone?dataPracticeFeedback(media,task,taskDone):stepSpec.say}</p>{direct&&!taskDone&&taskTake?<DataTakeNarrator key={"data-direct-"+taskIndex+"-"+step+":"+replay} take={taskTake} skipping={stepSpec.options.map((x,i)=>selected.includes(x)?i:-1).filter(i=>i>=0)}>
 {({talking,groupCue})=>diagram(task.visual,{phase:step,task,selected,talking:talking===null?undefined:stepSpec.options[talking],groupCue,onPick:doTask})}</DataTakeNarrator>:direct&&!taskDone?<DataPracticeNarrator key={"data-task-"+taskIndex+"-"+step+":"+replay} plan={taskPlan} options={stepSpec.options} selected={selected}>
 {({talking,groupCue})=>diagram(task.visual,{phase:step,task,selected,talking,groupCue:taskWrong?undefined:groupCue,onPick:doTask})}</DataPracticeNarrator>:
 diagram(task.visual,{phase:step,task,done:taskDone,selected})}
 {!taskDone&&!direct&&(taskTake?<DataTakeNarrator key={"data-choice-"+taskIndex+"-"+step+":"+replay} take={taskTake}>
 {({talking,groupCue})=><SpokenChoiceButtons choices={stepSpec.options} label="Pilihan tindakan" active locked={false} selected={null} onChoose={i=>doTask(stepSpec.options[i])} groupCue={groupCue} externalTalking={talking}/>}</DataTakeNarrator>:taskPlan?<SpokenChoiceButtons key={"task-"+taskIndex+"-"+step} plan={taskPlan} choices={stepSpec.options} label="Pilihan tindakan" active locked={false} selected={null} onChoose={i=>doTask(stepSpec.options[i])} rate={.88}/>:
 <div role="group" aria-label="Pilihan tindakan" className="grid gap-2 sm:grid-cols-2" data-suku-actions={goodCue}>
 {stepSpec.options.map(o=><button type="button" key={o} className={WANG_BUTTON+" leading-snug"} onClick={()=>doTask(o)}><span aria-hidden="true">{dataIcon(o)}</span>{o}</button>)}</div>)}
 {taskWrong&&<p role="status">Cuba lagi. {task.hint}</p>}
 {taskDone&&action(task===latestTask?"Pergi ke Ingat":"Cuba seterusnya",nextTask)}</>:
 phase===3?<><h3 className={title}>Kad Ingat {memory+1} / {media.cards.length}</h3>{diagram(flash.visual)}
 <p className="font-bold">{flash.front}</p>{revealed?<p role="status">{flash.back}</p>:action("Sentuh kad untuk semak",()=>reveal(true))}
 {revealed&&action(memory===media.cards.length-1?"Pergi ke Pengukuhan":"Kad seterusnya",()=>{if(memory===media.cards.length-1){go(4);return;}setMemory(x=>x+1);reveal(false);})}</>:
 <><h3 className={title}>{page==="bonus"?"Bonus":"Pengukuhan"} · Soalan {index+1} / 5</h3>
 <p className="font-bold">{q.stem}</p>{diagram(q.visual)}
 {quizTake?<DataTakeNarrator key={"data-quiz-"+qIndex+":"+replay} take={quizTake}>
 {({talking,groupCue})=><SpokenChoiceButtons choices={q.options} label="Pilihan jawapan" selected={answer} locked={right} active={answer===null} onChoose={setAnswer} groupCue={groupCue} externalTalking={talking}/>}</DataTakeNarrator>:<SpokenChoiceButtons key={qIndex+":"+replay} plan={quizPlan} choices={q.options} label="Pilihan jawapan" selected={answer} locked={right} active={answer===null} onChoose={setAnswer} onRestart={resetQuestion} groupCue={goodCue} rate={.88}/>}
 {answer!==null&&<p role="status">{(right?"Betul! "+q.explanation:"Cuba lagi. "+(q.retry||"Lihat rajah."))}</p>}
 {right&&action(index<4?"Soalan seterusnya":page==="bonus"?"Selesai Bonus":"Selesai",nextQuestion)}</>}
 </article>
 </section></WangVoice.Provider>;
}
