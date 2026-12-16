import {kenaliWaktuTransferTake} from "@/lib/kenaliWaktuTransferAudio.mjs";
import KenaliWaktuAssessmentVisual from "./KenaliWaktuAssessmentVisual";
import {READ_TIME,READ_STORY,READ_MISSION,READ_BONUS,READ_RETRY} from "@/data/kssr/sebutTulisWaktuDraft.mjs";
import {ReadExplore,ReadPractice,ReadMemory,ReadStoryFrame} from "./ReadTimePanels";
import {CalendarExplore,CalendarPractice,CalendarMemory,CalendarStory,CalendarVisual} from "./CalendarTimePanels";
import {calendarContinuousTake} from "@/lib/calendarAuditTiming.mjs";
import {BAB5_MEDIA_COMPLETE,bab5ReleaseForKind} from "../../../base44/shared/bab5Release.mjs";
import SpokenChoiceButtons from "./SpokenChoiceButtons";
import {spokenChoicePlan,spokenOptionsOnlyPlan} from "@/lib/spokenChoicePlan.mjs";
import {applyBab5OwnerPreview} from "@/lib/bab5OwnerPreview.mjs";
import React,{useEffect,useRef,useState} from "react";
import confetti from "canvas-confetti";
import cheerClip from "@/assets/audio/kenali-sifar-kids-yeah.mp3";
import MissionEndReward from "./MissionEndReward";
import SubtopicRewardNotice from "./SubtopicRewardNotice";
import {previewMissionAward} from "@/lib/missionClosingFlow.mjs";
import {KENALI_WAKTU_COMPLETION,KENALI_JAM_COMPLETION,SEBUT_WAKTU_COMPLETION} from "../../../base44/shared/kenaliWaktuProgress.mjs";
import sukuPortrait from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";
import {KENALI_WAKTU_GREETING,KENALI_WAKTU_STORY,KENALI_WAKTU_MISSION,KENALI_WAKTU_OPENING_CLIP,KENALI_WAKTU_NOON_TEXT,KENALI_WAKTU_NOON_CLIP,KENALI_WAKTU_CLOSING_INTRO,KENALI_WAKTU_CLOSING_LEAD,KENALI_WAKTU_CLOSING_ANSWER,KENALI_WAKTU_CLOSING_END,KENALI_WAKTU_CLOSING_CLIP} from "@/lib/kenaliWaktuOpening.mjs";
import {KW_AUDIT_CLIPS,KW_DAY_TEXT,KW_NIGHT_COMPARE,KW_NIGHT_TEXT,KW_MIDNIGHT_TEXT,KW_ORAL_IMAGE,KW_ORAL_ALT,KW_ORAL_PROMPT,KW_ORAL_RESPONSE,KW_ORAL_CLUE,KW_COMPARE_ART,KW_BONUS_INTRO,KW_ROUTINE_INTRO,kwRoutineNarration,KW_ROUTINE_QUESTIONS,KW_ROUTINE_CLIPS,kwNarrationRate} from "@/lib/kenaliWaktuAudit.mjs";
import useKenaliWaktuCue from "@/components/lesson/useKenaliWaktuCue";
import StudyQuestPreviewTrail from "@/components/StudyQuestPreviewTrail";
import {JAM_MISSION,JAM_GREETING,JAM_STORY,JAM_MISSION_PROMPT,JAM_BONUS_INTRO,JAM_NARRATION_RATE,JAM_AUDIO_SCRIPTS} from "@/data/kssr/kenaliJamDraft.mjs";
import {JamClock,JamExplore,JamMemory,JamPractice,JamStoryFrame} from "./KenaliJamPanels";
import KenaliWaktuRoutineChoice from "@/components/lesson/KenaliWaktuRoutineChoice";
import KenaliWaktuDial,{KenaliWaktuScene} from "@/components/lesson/KenaliWaktuDial";
import {INITIAL_TIME_DIAL,TIME_PERIODS,panelIndexForImage,selectTimeDial} from "@/lib/kenaliWaktuDial.mjs";
import {WangVoice,WangNarration} from "@/components/wang/WangNarration";
import {WANG_BUTTON,WANG_PRIMARY} from "@/components/wang/wangButtons.mjs";
import {splitReviewedQuiz,advanceReviewedStop} from "@/lib/reviewedStudioJourney.mjs";

const periods=TIME_PERIODS.map(p=>p.title);
const card="mx-auto max-w-2xl rounded-2xl border border-emerald-200 bg-white p-4 text-center sm:p-6 space-y-4";
const title="text-xl font-black text-emerald-950 sm:text-2xl";

export default function ReviewedStudioJourney({lesson,onFinish,rewardActions,onMap,preview}){
 const parts=applyBab5OwnerPreview(Object.fromEntries(lesson.blocks.map(b=>[b.block_type,b.content])),preview);
 const story=parts.STORY_HOOK, media=story.suku_journey;
 const jam=media.kind===JAM_MISSION;
 const readTime=media.kind===READ_TIME;
 const calendarProfile=bab5ReleaseForKind(media.kind), calendar=Boolean(calendarProfile);
 const clockLesson=jam||readTime;
 const closesMealMission=!clockLesson&&media.completionMode===KENALI_WAKTU_COMPLETION;
 const newer=clockLesson||calendar;
 const verified=(calendar&&media.releaseState===BAB5_MEDIA_COMPLETE&&media.completionMode===calendarProfile.scope)||media.completionMode===(readTime?SEBUT_WAKTU_COMPLETION:jam?KENALI_JAM_COMPLETION:KENALI_WAKTU_COMPLETION)||(newer&&preview);
 const recap=parts.KEY_TAKEAWAY.flashcards, wrap=parts.MISSION_COMPLETE;
 const {core,bonus}=splitReviewedQuiz(parts.KNOWLEDGE_CHECK.questions);
 const [voice,setVoice]=useState(true),[trail,setTrail]=useState({stop:0,furthest:0,done:false}),[look,setLook]=useState(-1),[seen,setSeen]=useState([]);
 const [shown,setShown]=useState(false),[memory,setMemory]=useState(0),[remembered,setRemembered]=useState([]),[dial,setDial]=useState(INITIAL_TIME_DIAL);
 const [oralOpen,setOralOpen]=useState(false),[oralChecked,setOralChecked]=useState(false);
 const [routine,setRoutine]=useState({id:null,pick:0});
 const [routineIntroReady,setRoutineIntroReady]=useState(false);
 const [page,setPage]=useState("core"),[qIndex,setQIndex]=useState(0),[answer,setAnswer]=useState(null),[attempt,setAttempt]=useState(0);
 const [firstTry,setFirstTry]=useState(0),[mistake,setMistake]=useState(false),[saving,setSaving]=useState(false),[error,setError]=useState("");
 const busy=useRef(false),saved=useRef(false),correctAnswers=useRef({});
 const [coreReward,setCoreReward]=useState(null),[bonusReward,setBonusReward]=useState(null),[returnedFromCalendarBonus,setReturnedFromCalendarBonus]=useState(false);
 const [closingStatus,setClosingStatus]=useState("loading"),[closingArtReady,setClosingArtReady]=useState(false);
 const celebrated=useRef(false),cheerPlayer=useRef(null);
 useEffect(()=>{
  if(!voice)cheerPlayer.current?.pause();
  return ()=>cheerPlayer.current?.pause();
 },[voice,page]);
 function celebrate(audio){
  if(celebrated.current)return;
  celebrated.current=true;
  if(audio){const cheer=new Audio(cheerClip);cheerPlayer.current=cheer;cheer.volume=.45;void cheer.play().catch(()=>{});}
  void confetti({particleCount:55,spread:60,origin:{y:.66},zIndex:160,disableForReducedMotion:true});
 }
 const go=()=>setTrail(t=>advanceReviewedStop(t));
 const select=(index)=>{if(page==="core"&&!trail.done)setTrail(t=>({...t,stop:Math.min(t.furthest,index)}))};
 const entries=page==="bonus"?bonus:core, entry=entries[qIndex];
 const q=entry?.question, bankIndex=entry?.index;
 const qScene=panelIndexForImage(q?.custom_image_url);
 const right=q&&answer===q.correct_index;
 const transferTake=!clockLesson&&q?kenaliWaktuTransferTake(q,media.transferTakes?.["soalan-"+bankIndex]):null;
 const bankPrefix="soalan-"+bankIndex;
 const pendingStem=media.previewPendingNarration?.includes(bankPrefix+"-stem");
 const selectionPlan=q?(pendingStem?spokenOptionsOnlyPlan(media.clips,bankPrefix,q.options):spokenChoicePlan(media.clips,bankPrefix,q.options)):null;
 const phase=trail.stop;
 const last=entries.length-1;
 const compare=media.siangMalam||[KW_DAY_TEXT,KW_NIGHT_COMPARE];
 const compareArt=media.compareArt||KW_COMPARE_ART;
 const oral=media.sayPicture||{image:KW_ORAL_IMAGE,prompt:KW_ORAL_PROMPT,response:KW_ORAL_RESPONSE,clue:KW_ORAL_CLUE};
 const routineQuestions=media.routineQuestions||KW_ROUTINE_QUESTIONS;
 const routineSlot=routine.id?"rutin-"+routine.id:null;
 const routineQuestion=routineQuestions[routine.id];
 const canContinueMemory=remembered.includes(memory);
 const clip=page==="bonus-intro"?"bonus-intro":page==="bonus-done"?"bonus-done":trail.done&&page!=="bonus"?(returnedFromCalendarBonus?null:"closing"):
  phase===0?"opening":phase===1?(newer?null:look<0?"siang-malam":"teroka-"+look):phase===2?null:
  phase===3?(newer?null:oralOpen?(oralChecked?kwRoutineNarration({period:routine.id,introReady:routineIntroReady}):"cerita-gambar"):(shown?"ingat-"+memory:memory===0&&!canContinueMemory?"ingat":"ingat-teka")):
  !q?null:answer===null?((selectionPlan||transferTake)?null:"soalan-"+bankIndex+(calendar?"-stem":"")):right?"betul-"+bankIndex:calendar?"cuba-soalan-"+bankIndex:"retry";
 const narrationUrl=closesMealMission&&clip==="closing"?KENALI_WAKTU_CLOSING_CLIP:transferTake&&clip==="betul-"+bankIndex?transferTake.feedback.url:newer?media.clips?.[clip]:clip==="opening"?KENALI_WAKTU_OPENING_CLIP:clip==="teroka-1"?KENALI_WAKTU_NOON_CLIP:KW_AUDIT_CLIPS[clip]||media.clips[clip]||KW_ROUTINE_CLIPS[clip];
 const cueKey=clip&&narrationUrl?clip+":"+attempt+(clip==="ingat-teka"?":"+memory:clip===routineSlot?":"+routine.pick:""):null;
 const {cue,onStatus}=useKenaliWaktuCue(cueKey,voice);
 useEffect(()=>{if(newer&&trail.done&&page==="core"&&!narrationUrl)celebrate(false);},[newer,trail.done,page,narrationUrl]);
 function narrationStatus(status){
  onStatus(status);
  if(verified&&clip==="closing"){
   setClosingStatus(status);
   if(["ended","blocked","disabled"].includes(status))celebrate(status==="ended");
  }
  if(clip==="cerita-jawapan" && ["ended","blocked","disabled"].includes(status))setRoutineIntroReady(true);
 }
 function choose(i){
  if(right||!q)return;
  if(i===q.correct_index){correctAnswers.current[bankIndex]=i;if(!mistake&&page==="core")setFirstTry(x=>x+1);}
  else setMistake(true);
  setAnswer(i);setAttempt(x=>x+1);
 }
 function resetQuiz(next){setPage(next);setQIndex(0);setAnswer(null);setMistake(false);setError("");}
 async function nextQuestion(){
  if(!right||busy.current)return;
  if(qIndex<last){setQIndex(x=>x+1);setAnswer(null);setMistake(false);return;}
  busy.current=true;setSaving(true);setError("");
  try{
   if(page==="bonus"){
    if(verified&&!preview){
     const reward=await rewardActions?.onBonusComplete?.(entries.map(e=>correctAnswers.current[e.index]));
     if(!reward)throw Error("Bonus belum disahkan.");
     setBonusReward(reward);
    }
    setPage("bonus-done");
    return;
   }
   if(!saved.current){
    if(verified){
     const reward=preview?previewMissionAward(calendar?media.kind:readTime?READ_TIME:"kenali-waktu"):await rewardActions?.onCoreComplete?.(core.map(e=>correctAnswers.current[e.index]));
     if(!reward)throw Error("Kemajuan belum disahkan.");
     setCoreReward(reward);
    }else await onFinish?.({score:Math.round(firstTry/core.length*100),completedCount:8,totalBlocks:8,totalXp:0,totalCoins:0});
    saved.current=true;
   }
   setTrail(t=>advanceReviewedStop(t,{coreSolved:true}));
  }catch{setError("Kemajuan belum dapat disimpan. Cuba tekan Selesai semula.");}
  finally{busy.current=false;setSaving(false);}
 }
 function reveal(){if(!shown)setRemembered(a=>[...new Set([...a,memory])]);setShown(x=>!x);}
 if(calendar&&!preview&&(!verified||!rewardActions?.onCoreComplete||!rewardActions?.onBonusComplete))return <p role="status">Misi ini belum tersedia untuk murid.</p>;
 if(readTime&&!preview&&(!verified||!rewardActions?.onCoreComplete))return <p role="status">Sebut dan Tulis Waktu belum tersedia untuk murid.</p>;
 if(jam&&!preview&&(!verified||!rewardActions))return <p role="status">Kenali Jam dan Masa belum tersedia untuk murid.</p>;
 return <WangVoice.Provider value={{enabled:voice,mission:"studio",clips:{},levels:media.calendarPresentation?.levels}}>
  <section className="mx-auto max-w-2xl space-y-4" aria-label="Pengembaraan Suku">
  <header className="flex flex-wrap items-center justify-center gap-3"><h2 className={title}>{lesson.meta?.title||"Kenali Waktu"}</h2>
   {newer&&!Object.keys(media.clips||{}).length?<small className="rounded-lg bg-amber-50 px-2 py-1 text-amber-950">Draf · audio Suku belum dijana</small>:<button type="button" aria-pressed={voice} className={WANG_BUTTON} onClick={()=>setVoice(x=>!x)}>Suara Suku: {voice?"Hidup":"Mati"}</button>}</header>
  {page==="core"&&<StudyQuestPreviewTrail stage={phase} furthest={trail.furthest} done={trail.done} onSelect={select}/>}
  <article className={card}>
  {cueKey&&<WangNarration key={cueKey} slot={clip} clipUrl={narrationUrl} playbackRate={newer ? JAM_NARRATION_RATE : kwNarrationRate(clip)} onStatus={narrationStatus} waitForArt={clip==="closing"||clip==="cerita-gambar"}/>}
  {page==="bonus-intro"?<><h3 className={title}>Latihan Bonus</h3><p>{calendar?media.bonusIntro:readTime?READ_BONUS:jam?JAM_BONUS_INTRO:KW_BONUS_INTRO}</p><button className={WANG_PRIMARY} data-suku-next={cue} onClick={()=>resetQuiz("bonus")}>Mula Bonus</button></>:
   page==="bonus-done"?<><h3 className={title}>{jam?JAM_AUDIO_SCRIPTS["bonus-done"]:"Syabas! Bonus selesai."}</h3>{verified&&bonusReward&&<SubtopicRewardNotice reward={bonusReward}/>}<button className={WANG_PRIMARY} data-suku-next={cue} onClick={()=>{setCoreReward(null);if(media.calendarPresentation)setReturnedFromCalendarBonus(true);setPage("core")}}>Kembali ke Misi Berjaya</button></>:
   trail.done&&page==="core"?<><h3 className={title}>Misi Berjaya!</h3>{calendar?<CalendarStory ending media={media} onArtReady={()=>setClosingArtReady(true)}/>:readTime?<ReadStoryFrame ending art={media.storyArt} onArtReady={()=>setClosingArtReady(true)}/>:jam?<JamStoryFrame ending art={media.storyArt} onArtReady={()=>setClosingArtReady(true)}/>:<img data-story-panel src={media.closingArt} onLoad={()=>setClosingArtReady(true)} onError={()=>setClosingArtReady(true)} alt="Suku melihat kad jadual yang sudah tersusun" className="mx-auto w-full rounded-xl"/>}{closesMealMission?<div className="mx-auto max-w-xl space-y-2" data-kenali-waktu-mission-answer>
      <p>{KENALI_WAKTU_CLOSING_INTRO}</p>
      <p>{KENALI_WAKTU_CLOSING_LEAD} <strong>{KENALI_WAKTU_CLOSING_ANSWER}</strong>.</p>
      <p>{KENALI_WAKTU_CLOSING_END}</p>
    </div>:<p>{wrap.celebration_message}</p>}

    {verified&&coreReward&&<MissionEndReward reward={coreReward} preview={preview} artReady={closingArtReady}
     hasClip={Boolean(narrationUrl)} voiceEnabled={voice} voiceStatus={closingStatus} sound={false}
     onMap={!preview?onMap:undefined} onBonus={()=>resetQuiz("bonus-intro")}/>}
    <div className="flex flex-wrap justify-center gap-2"><button className={WANG_PRIMARY} data-suku-next={preview||!onMap?cue:undefined} onClick={()=>resetQuiz("bonus-intro")}>Cuba Bonus</button>
    {!preview&&onMap&&<button className={WANG_BUTTON} data-suku-next={cue} onClick={onMap}>Kembali ke Peta</button>}</div></>:
   phase===0?<><div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-left sm:p-4" data-suku-greeting>
     <img src={sukuPortrait} width="56" height="56" alt="" className="size-12 shrink-0 rounded-full object-cover sm:size-14"/>
     <div><p className="text-sm font-bold text-emerald-800">Suku Penyu</p><p className="text-base font-semibold text-emerald-950 sm:text-lg">{newer?JAM_GREETING:KENALI_WAKTU_GREETING}</p></div>
    </div><h3 className={title}>{calendar?"Misi: "+media.storyTitle:readTime?"Misi: Kad waktu Suku":jam?"Misi: Jam mainan Suku":"Misi: Susun jadual Suku"}</h3>{calendar?<CalendarStory media={media}/>:readTime?<ReadStoryFrame art={media.storyArt}/>:jam?<JamStoryFrame art={media.storyArt}/>:<img data-story-panel src={story.image_url} alt="Suku memandang empat kad jadual yang bercampur di pasir" className="mx-auto w-full rounded-xl"/>}
    <p>{calendar?story.story_text:readTime?READ_STORY:jam?JAM_STORY:KENALI_WAKTU_STORY}</p><p>{calendar?story.help_continuation:readTime?READ_MISSION:jam?JAM_MISSION_PROMPT:KENALI_WAKTU_MISSION}</p>
    <button className={WANG_PRIMARY} data-suku-next={cue} onClick={go}>Mulakan Pengembaraan</button></>:
   calendar&&phase===1?<CalendarExplore media={media} onNext={go}/>:
   calendar&&phase===2?<CalendarPractice media={media} tasks={parts.INTERACTIVE_PRACTICE.seed_data.items} onNext={go}/>:
   calendar&&phase===3?<CalendarMemory media={media} index={memory} item={recap[memory]} last={memory===recap.length-1} shown={shown} revealed={canContinueMemory} onReveal={reveal}
     onNext={()=>{if(!canContinueMemory)return;if(memory===recap.length-1)go();else{setMemory(i=>i+1);setShown(false);}}}/>:
   readTime&&phase===1?<ReadExplore key={look} index={Math.max(0,look)} clips={media.clips} scripts={media.scripts} preview={preview===true}
     onBack={()=>setLook(i=>Math.max(0,i-1))} onNext={()=>Math.max(0,look)===3?go():setLook(i=>Math.max(0,i)+1)}/>:
   readTime&&phase===2?<ReadPractice clips={media.clips} onNext={go}/>:
   readTime&&phase===3?<ReadMemory index={memory} shown={shown} revealed={canContinueMemory} clips={media.clips} onReveal={reveal}
     onNext={()=>{if(!canContinueMemory)return;if(memory===recap.length-1)go();else{setMemory(i=>i+1);setShown(false);}}}/>:
   jam&&phase===1?<JamExplore key={look} index={Math.max(0,look)} clips={media.clips}
     onBack={()=>setLook(i=>Math.max(0,i-1))} onNext={()=>Math.max(0,look)===3?go():setLook(i=>Math.max(0,i)+1)}/>:
   jam&&phase===2?<JamPractice clips={media.clips} onNext={go}/>:
   jam&&phase===3?<JamMemory index={memory} shown={shown} revealed={canContinueMemory} clips={media.clips} onReveal={reveal}
     onNext={()=>{if(!canContinueMemory)return;if(memory===recap.length-1)go();else{setMemory(i=>i+1);setShown(false);}}}/>:
   phase===1&&look<0?<><h3 className={title}>Siang dan Malam</h3>
    <div className="mx-auto grid w-full max-w-xl grid-cols-2 items-start gap-2 sm:gap-4" data-compare-pair>
     {compareArt.map((item,i)=><figure key={item.label} data-compare-panel className={"min-w-0 overflow-hidden rounded-xl border "+(i===0?"border-sky-200 bg-sky-50":"border-indigo-200 bg-indigo-50")}>
       <img src={item.url} width="768" height="576" alt={item.alt} loading="eager" className="block h-auto w-full"/>
       <figcaption className="py-2 text-base font-extrabold text-emerald-950 sm:text-lg">{item.label}</figcaption>
      </figure>)}
    </div>
    <p>{compare[0]}</p><p>{compare[1]}</p>
    <button type="button" className={WANG_PRIMARY} data-suku-next={cue} onClick={()=>setLook(0)}>Lihat waktu pagi</button></>:
   phase===1?<><h3 className={title}>{periods[look]}</h3><KenaliWaktuScene index={look}/>
    <p>{look===1?KENALI_WAKTU_NOON_TEXT:look===3?KW_NIGHT_TEXT:media.explore[look]}</p>
    {look===3&&<p className="mx-auto max-w-sm rounded-xl bg-indigo-50 p-3 text-sm font-semibold text-indigo-950" data-midnight-note>{KW_MIDNIGHT_TEXT}</p>}
    <p className="text-sm font-semibold">Waktu {look+1} daripada 4</p>
    <div className="flex flex-wrap justify-center gap-2">
    <button type="button" className={WANG_BUTTON} onClick={()=>setLook(i=>i-1)}>Sebelumnya</button>
    {look<3?<button type="button" className={WANG_PRIMARY} data-suku-next={cue} onClick={()=>{setSeen(a=>[...new Set([...a,look])]);setLook(i=>i+1)}}>Waktu seterusnya</button>:
    <button type="button" className={WANG_PRIMARY} disabled={seen.length<3} data-suku-next={seen.length>=3?cue:undefined} onClick={go}>Pergi ke Cuba</button>}</div></>:
   phase===2?<><h3 className={title}>Cuba: Tombol waktu</h3><KenaliWaktuDial value={dial} preview={preview===true} clips={media.clips} onChoose={index=>setDial(current=>selectTimeDial(current,index))} onAdvance={go}/></>:
   phase===3&&oralOpen?<><h3 className={title}>Ceritakan gambar</h3>
    <img src={oral.image} width="1100" height="500" alt={KW_ORAL_ALT} data-story-panel className="mx-auto w-full rounded-xl"/>
    <p className="font-semibold">{oral.prompt}</p>
    {oralChecked?<><div role="status" className="space-y-1 rounded-xl bg-emerald-50 p-3 text-emerald-950" data-oral-answer>
      <p className="text-sm font-bold">Contoh jawapan</p><p>{oral.response}</p><p>{oral.clue}</p>
     </div>
    {(routineIntroReady||!voice)&&<section className="mx-auto w-full max-w-md space-y-3 rounded-xl border border-emerald-200 bg-white p-3 sm:p-4" aria-labelledby="kenali-rutin-title" data-routine-reflection>
      <h4 id="kenali-rutin-title" className="text-lg font-extrabold text-emerald-950">Giliran kamu</h4>
      <p className="text-sm">{media.routineIntro||KW_ROUTINE_INTRO}</p>
      <div className="grid grid-cols-2 gap-2" role="group" aria-label="Pilih waktu untuk bercerita" data-suku-actions={clip==="rutin-arahan"?cue:undefined}>
       {TIME_PERIODS.map(p=><KenaliWaktuRoutineChoice key={p.id} period={p} selected={routine.id===p.id}
          onChoose={()=>setRoutine(s=>({id:p.id,pick:s.pick+1}))}/>)}
      </div>
      {routineQuestion&&<p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-base font-semibold text-emerald-950" data-routine-question>{routineQuestion}</p>}
      <p className="text-sm text-emerald-900">Jawapan kamu boleh berbeza daripada jawapan kawan.</p>
    </section>}
    <button type="button" className={WANG_PRIMARY} data-suku-next={routineSlot?cue:undefined} onClick={go}>Pergi ke Pengukuhan</button></>:
    <button type="button" className={WANG_PRIMARY} data-suku-next={cue} onClick={()=>setOralChecked(true)}>Semak jawapan</button>}
    <button type="button" className={WANG_BUTTON} onClick={()=>setOralOpen(false)}>Kembali ke Kad Ingat</button></>:
   phase===3?<><h3 className={title}>Kad Ingat {memory+1} / {recap.length}</h3>
    <p className="text-sm text-emerald-950">Lihat gambar dan teka waktunya.</p>
    <button type="button" data-memory-card data-memory-revealed={shown}
     className={WANG_BUTTON+" min-h-24 w-full flex-col gap-2 px-3 py-3 sm:px-4"} aria-pressed={shown} data-suku-next={!canContinueMemory?cue:undefined}
     aria-label={shown?recap[memory].term+". "+recap[memory].definition+" Sentuh untuk tutup jawapan.":TIME_PERIODS[memory].frontCue+" Waktu apakah ini? Sentuh untuk semak jawapan."}
     onClick={reveal}>
     <KenaliWaktuScene index={memory} description={TIME_PERIODS[memory].frontCue}/>
     {shown?<><span className="text-2xl font-black text-emerald-950" data-memory-answer>{recap[memory].term}</span><span>{recap[memory].definition}</span><span className="text-xs">Sentuh untuk tutup jawapan</span></>:<><span className="text-lg font-black text-emerald-950">Waktu apakah ini?</span><span className="text-sm">Sentuh kad untuk semak jawapan</span></>}
    </button>
    <span className="sr-only" role="status">{shown?recap[memory].term+". "+recap[memory].definition:""}</span>
    {memory<recap.length-1?<button className={WANG_PRIMARY} disabled={!canContinueMemory} data-suku-next={canContinueMemory?cue:undefined} onClick={()=>{setMemory(i=>i+1);setShown(false)}}>Kad seterusnya</button>:
    <button type="button" className={WANG_PRIMARY} disabled={remembered.length!==recap.length} data-suku-next={remembered.length===recap.length?cue:undefined} onClick={()=>{setOralChecked(false);setRoutineIntroReady(false);setRoutine({id:null,pick:0});setOralOpen(true)}}>Ceritakan gambar</button>}</>:
   q?<><h3 className={title}>{page==="bonus"?"Bonus":"Pengukuhan"} · Soalan {qIndex+1} / {entries.length}</h3>
     <p className="font-bold">{q.stem}</p>{pendingStem&&<p className="text-sm text-emerald-900">Audio soalan belum tersedia dalam draf.</p>}{calendar?<CalendarVisual model={q.visual}/>:clockLesson&&q.clock_view?<JamClock {...q.clock_view} focus={readTime&&answer!==null&&!right?"long":undefined}/>:q.assessed_visual?.kind==="kenali-waktu-transfer-v1"?<KenaliWaktuAssessmentVisual tiles={q.assessed_visual.tiles}/>:qScene>=0?<KenaliWaktuScene index={qScene}/>:q.custom_image_url&&<img className="mx-auto w-full max-w-xs rounded-xl" src={q.custom_image_url} alt="Rajah berdasarkan petunjuk dalam soalan"/>}
     {(selectionPlan||transferTake)?<SpokenChoiceButtons key={page+":"+bankIndex+":"+voice} plan={selectionPlan} continuousTake={pendingStem?undefined:transferTake||calendarContinuousTake(media.calendarPresentation,media.scripts,bankPrefix)} choices={q.options}
       label="Pilihan jawapan" replayLabel={pendingStem?"Dengar pilihan semula":undefined} selected={answer} locked={right} active={answer===null} onChoose={choose}
       onRestart={()=>setAnswer(null)} rate={JAM_NARRATION_RATE}/>:
       <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label="Pilihan jawapan" data-suku-actions={!right?cue:undefined}>{q.options.map((v,i)=><button className={WANG_BUTTON+" w-full"} key={v} aria-pressed={answer===i} disabled={right} onClick={()=>choose(i)}>{v}</button>)}</div>}
     <p role="status" className="min-h-8">{answer===null?"Sentuh satu jawapan.":right?"Betul! "+q.explanation:calendar?"Cuba lagi. "+q.retry:readTime?READ_RETRY:jam?JAM_AUDIO_SCRIPTS.retry:"Cuba lagi. Lihat gambar atau baca petunjuk dalam soalan. Kamu boleh cuba lagi."}</p>
     {error&&<p role="alert">{error}</p>}{((!(readTime||calendar)||right||saving)&&(!jam||right||saving))&&<button className={WANG_PRIMARY} disabled={!right||saving} data-suku-next={right&&!saving?cue:undefined} onClick={nextQuestion}>{saving?"Sedang menyimpan…":qIndex<last?"Soalan seterusnya":page==="bonus"?"Selesai Bonus":"Selesai"}</button>}</>:null}
  </article>
  </section></WangVoice.Provider>;
}
