import React,{createContext,useContext,useEffect,useId,useRef,useState} from "react";
import {Link} from "react-router-dom";
import {ArrowDown,ArrowRight,ArrowUp,Check,Hand,HelpCircle,RotateCcw,Volume2,VolumeX} from "lucide-react";
import {PADANAN_COPY as COPY} from "@/data/kssr/padananPilotCopy.mjs";
import {PADANAN_AUDIO as AUDIO} from "@/data/kssr/padananPilotAudio.mjs";
import {PADANAN_CORE,PADANAN_BONUS} from "@/data/kssr/padananPilotQuiz.mjs";
import {PADANAN_LATIHAN,mulaPadanan,padananSelesai,sentuhObjek,beriPetunjuk} from "@/lib/padananSatuSatu.mjs";
import kebun from "@/assets/images/story_t1_kebun_rambutan_1796045542756.jpg";
import {sukuActionCue} from "@/lib/sukuActionCue.mjs";
import "./padananPilot.css";
import "@/components/lesson/suku-next-cue.css";

const TEACH={atas:8,bawah:5};
const DEMO_CUES=["demo-aina","demo-adam","demo-pasangan","demo-sambung"];
const STEP_NAMES=["Misi","Teroka","Cuba","Ingat","Pengukuhan"];
const RECALL=[
  {key:"lebih",title:"Lebih banyak",model:{atas:3,bawah:2}},
  {key:"kurang",title:"Lebih sedikit",model:{atas:2,bawah:3}},
  {key:"sama",title:"Sama banyak",model:{atas:2,bawah:2}},
];
const makePairs=n=>Array.from({length:n},(_,i)=>({atas:i,bawah:i}));

function Voice({cue,enabled,onClock,onEnd,onStart,audioRef}) {
  const [blocked,setBlocked]=useState(false);
  const url=cue&&AUDIO[cue];
  useEffect(()=>{
    const el=audioRef.current;
    if(!url||!enabled||!el)return;
    let current=true;
    void el.play().then(()=>{if(current)setBlocked(false);},()=>{if(current)setBlocked(true);});
    return ()=>{current=false;el.pause();};
  },[cue,url,enabled,audioRef]);
  if(!url||!enabled)return null;
  return <><audio key={cue} src={url} ref={audioRef} preload="auto"
    onPlaying={()=>{setBlocked(false);onStart?.();}} onError={()=>setBlocked(true)}
    onEnded={()=>onEnd?.()} onTimeUpdate={e=>onClock?.(e.currentTarget.currentTime,e.currentTarget.duration)}/>
    {blocked&&<button type="button" className="pd-action pd-alt" onClick={()=>audioRef.current?.play().catch(()=>{})}>
      <Volume2 size={19} aria-hidden="true"/> Dengar Suku
    </button>}</>;
}

function Rambutan({kind="fruit"}) {
  return <span className={kind==="cap"?"pd-cap":"pd-rambutan"} aria-hidden="true">{kind!=="cap"&&<i />}</span>;
}
function Board({model,pairs=[],pick=null,onPick,highlight,showLeft=false,kind="fruit",wideRow=null,cueRow,actionCue,labels=["Bakul Aina","Bakul Adam"]}){
  const boardId=useId();
  const total=Math.max(model.atas,model.bawah);
  function row(baris) {
    const label=labels[baris==="atas"?0:1];
    return <div className="pd-row" data-row={baris} data-wide={baris===wideRow} role="group" aria-label={label}>
      <p>{label}</p>
      <div className="pd-fruits" data-suku-actions={onPick&&baris===cueRow?actionCue:undefined} style={{"--cells":total}}>
        {Array.from({length:model[baris]},(_,i)=>{
          const matched=pairs.findIndex(p=>p[baris]===i);
          const selected=baris==="atas"&&pick===i;
          const lit=highlight?.index===i&&(highlight.baris===baris||highlight.baris==="dua");
          const leftover=showLeft&&matched<0;
          const attrs={"data-pair":matched>=0?matched+1:undefined,"data-lit":lit,"data-left":leftover,"data-selected":selected};
          const visual=<><Rambutan kind={kind}/>{matched>=0&&<Check className="pd-check" size={13} aria-hidden="true"/>}</>;
          return onPick?<button type="button" key={i} className="pd-fruit" {...attrs}
            aria-label={label+", "+(kind==="cap"?"penutup":"rambutan")+" "+(i+1)+(matched>=0?", sudah berpasangan":"")}
            disabled={matched>=0||showLeft} aria-pressed={selected} onClick={()=>onPick(baris,i)}>{visual}</button>
            :<span className="pd-fruit" key={i} {...attrs}>{visual}</span>;
        })}
      </div>
    </div>;
  }
  return <div className="pd-board" aria-label="Padanan dua baris" role="group" id={boardId}>
    {row("atas")}
    {!wideRow&&<div className="pd-joins" aria-hidden="true" style={{"--cells":total}}>
      <svg viewBox={`0 0 ${total} 1`} preserveAspectRatio="none" aria-hidden="true">
        {pairs.map(p=><line key={p.atas} x1={p.atas+.5} y1="0" x2={p.bawah+.5} y2="1" vectorEffect="non-scaling-stroke"/>)}
      </svg>
    </div>}
    {row("bawah")}
  </div>;
}
const NextCueContext=createContext(undefined);
function Next({children,onClick,disabled}){
  return <button type="button" className="pd-action" disabled={disabled} onClick={onClick} data-suku-next={useContext(NextCueContext)}>{children}<ArrowRight size={20} aria-hidden="true"/></button>;
}

export default function AdminPadananPreview(){
  const [run,setRun]=useState(0);
  return <div className="pd-page">
    <div className="pd-admin">Pratonton guru · Tiada rekod murid atau ganjaran diubah.<Link to="/admin/content-studio">Admin Studio</Link></div>
    <PadananPilot key={run} onRestart={()=>setRun(i=>i+1)}/>
  </div>;
}

export function PadananPilot({onRestart,learningStage,onLearningStageChange,soundEnabled}){
  const [ownStage,setStage]=useState(0),[ownEnabled,setEnabled]=useState(true);
  const embedded=Number.isInteger(learningStage);
  const stage=embedded?learningStage:ownStage;
  const enabled=embedded?soundEnabled:ownEnabled;
  const [demo,setDemo]=useState("main"),[demoBeat,setDemoBeat]=useState(0),[clock,setClock]=useState(0);
  const [openingReady,setOpeningReady]=useState(false);
  const [trial,setTrial]=useState(0),[pairs,setPairs]=useState(mulaPadanan),[hint,setHint]=useState(null),[helpVoice,setHelpVoice]=useState(false);
  const [recall,setRecall]=useState(0),[flipped,setFlipped]=useState(false);
  const [heard,setHeard]=useState(null);
  const [answer,setAnswer]=useState(null),[question,setQuestion]=useState(0),[quizPart,setQuizPart]=useState("core");
  const audioRef=useRef(null), panel=useRef(null), previousStage=useRef(stage);
  const model=PADANAN_LATIHAN[trial], ready=padananSelesai(pairs,model);
  const independent=trial===PADANAN_LATIHAN.length-1;
  const practiceCue=ready?(model.atas===model.bawah?"cuba-selesai-sama":model.atas>model.bawah?"cuba-selesai-atas":"cuba-selesai-bawah"):
    helpVoice?(pairs.dipilih===null?"cuba-atas":"cuba-bawah"):
    independent?"cuba-sendiri":pairs.dipilih!==null?"cuba-bawah":"cuba-atas";
  const flash=RECALL[recall];
  const quizSet=quizPart==="bonus"?PADANAN_BONUS:PADANAN_CORE;
  const quiz=quizSet[question];
  const correct=answer===quiz.correct;
  const questionCue="quiz-"+quiz.type;
  const nextQuestion=()=>{setAnswer(null);if(question<quizSet.length-1)setQuestion(i=>i+1);else if(quizPart==="bonus")go(5);else setQuizPart("offer");};
  const cue=stage===0?(openingReady?"mula":null):stage===1?(demo==="main"?DEMO_CUES[demoBeat]:demo==="tanya"?"tanya":"jelas"):
    stage===2?practiceCue:
    stage===3?(flipped?"jawab-"+flash.key:"kad-"+flash.key):stage===4?(quizPart==="offer"?"quiz-pilih-bonus":correct?quiz.feedback:answer?"quiz-cuba":questionCue):"tamat";
  const voiceKey=stage+":"+quizPart+":"+question+":"+cue;
  const nextCue=sukuActionCue({key:voiceKey,endedKey:heard,enabled,hasAudio:Boolean(AUDIO[cue])});
  function go(n){
    setHelpVoice(false);setHint(null);
    if(embedded)onLearningStageChange(n);else setStage(n);
  }
  useEffect(()=>{
    if(previousStage.current===stage)return;
    previousStage.current=stage;
    panel.current?.focus({preventScroll:true});
    panel.current?.scrollIntoView({block:"start"});
  },[stage]);
  useEffect(()=>{
    if(stage!==1||demo!=="main"||(enabled&&AUDIO[DEMO_CUES[demoBeat]]))return;
    if(demoBeat<3){
      const timer=setTimeout(()=>setDemoBeat(v=>v+1),demoBeat===2?1400:1050);
      return ()=>clearTimeout(timer);
    }
    let n=0;
    const timer=setInterval(()=>{n+=1;setClock(n/5);if(n>=5){clearInterval(timer);setDemo("tanya");}},550);
    return ()=>clearInterval(timer);
  },[stage,demo,demoBeat,enabled]);
  const demoComplete=demo!=="main"?5:demoBeat<2?0:demoBeat===2?1:Math.min(5,1+Math.floor(clock*5));
  const demoHint=demo!=="main"?null:demoBeat===0?{baris:"atas",index:0}:demoBeat===1?{baris:"bawah",index:0}:{baris:"dua",index:Math.max(0,demoComplete-1)};
  const nextVisualCue=hint||(!independent&&!ready?beriPetunjuk(pairs,model):null);
  function finishVoice(){
    setHeard(voiceKey);
    if(stage!==1||demo!=="main")return;
    if(demoBeat<3)setDemoBeat(v=>v+1);
    else {setClock(1);setDemo("tanya");}
  }
  function playAgain(){
    const audio=audioRef.current;
    if(audio){audio.currentTime=0;void audio.play().catch(()=>{});}
  }
  function select(baris,i){
    const next=sentuhObjek(pairs,model,baris,i);
    if(next.pesan&&cue==="cuba-atas")playAgain();
    setPairs(next);setHint(next.pesan?beriPetunjuk(next,model):null);setHelpVoice(Boolean(next.pesan));
  }
  return <section className="pd-lesson" aria-label="Banyak dan Sedikit">
    {!embedded&&<><header className="pd-header"><div><p>Bab 1 · Jejak Nombor</p><h1>Banyak dan Sedikit</h1></div>
      <button type="button" className="pd-sound" aria-label={enabled?"Senyapkan suara Suku":"Hidupkan suara Suku"} aria-pressed={enabled} onClick={()=>setEnabled(v=>!v)}>
        {enabled?<Volume2 aria-hidden="true"/>:<VolumeX aria-hidden="true"/>}
      </button>
    </header>
    <ol className="pd-trail" aria-label="Hentian misi">{STEP_NAMES.map((name,i)=><li key={name} aria-current={stage===i?"step":undefined} data-passed={stage>i}>
      <span aria-hidden="true">{stage>i?"✓":i+1}</span><span>{name}</span>
    </li>)}</ol></>}
    <NextCueContext.Provider value={nextCue}><section className={embedded?"pd-card pd-embedded": "pd-card"} ref={panel} tabIndex={-1} aria-label={STEP_NAMES[stage]||"Misi selesai"}>
      {cue&&<Voice key={stage===4?quizPart+"-"+question+"-"+cue:cue} cue={cue} enabled={enabled} audioRef={audioRef}
        onClock={(t,d)=>{if(cue==="demo-sambung"&&Number.isFinite(d)&&d>0)setClock(t/d);}}
        onStart={()=>setHeard(null)} onEnd={finishVoice}/>}
      {cue&&AUDIO[cue]&&enabled&&<button type="button" className="pd-repeat" aria-label="Dengar semula arahan Suku" onClick={playAgain}><RotateCcw size={16} aria-hidden="true"/> Dengar semula</button>}
      {stage===0&&<>
        <img className="pd-hero" src={kebun} alt="Aina dan Adam membawa rambutan di kebun." onLoad={()=>setOpeningReady(true)} onError={()=>setOpeningReady(true)}/>
        <h2>Bakul siapa lebih banyak?</h2><p>{COPY.mula}</p><Next onClick={()=>go(1)}>Mula misi</Next>
      </>}
      {stage===1&&<>
        <h2>Lihat Suku padankan</h2>
        <p>{demo==="main"?COPY[DEMO_CUES[demoBeat]]:COPY[demo]}</p>
        <Board model={TEACH} pairs={makePairs(demoComplete)} highlight={demoHint} showLeft={demo==="jelas"}/>
        {demo==="main"&&<button className="pd-action pd-alt" type="button" onClick={()=>{setClock(1);setDemo("tanya");}}>Lihat semua pasangan <ArrowRight size={20} aria-hidden="true"/></button>}
        {demo==="tanya"&&<button type="button" className="pd-action" data-suku-next={nextCue} onClick={()=>setDemo("jelas")}><Hand size={19} aria-hidden="true"/> Tunjuk buah yang tinggal</button>}
        {demo==="jelas"&&<Next onClick={()=>go(2)}>Cuba sendiri</Next>}
      </>}
      {stage===2&&<>
        <h2>{independent?"Cuba sendiri":"Cuba bersama Suku"} · {trial+1}/{PADANAN_LATIHAN.length}</h2>
        <p>{COPY[practiceCue]}</p>
        <Board model={model} pairs={pairs.pasangan} pick={pairs.dipilih} onPick={select} actionCue={independent&&!helpVoice?undefined:nextCue} cueRow={pairs.dipilih===null?"atas":"bawah"} highlight={nextVisualCue} showLeft={ready} labels={["Baris atas","Baris bawah"]}/>
        <div className="pd-feedback" role="status">{pairs.pesan?"Mula dengan rambutan di baris atas.":pairs.pasangan.length>0?pairs.pasangan.length+" pasangan":""}</div>
        {!ready&&<button type="button" className="pd-action pd-alt" onClick={()=>{setHint(beriPetunjuk(pairs,model));setHelpVoice(true);if(cue===(pairs.dipilih===null?"cuba-atas":"cuba-bawah"))playAgain();}}><HelpCircle size={20} aria-hidden="true"/> Bantu saya</button>}
        {ready&&<Next onClick={()=>{if(!independent){setTrial(i=>i+1);setPairs(mulaPadanan());setHint(null);setHelpVoice(false);}else go(3);}}>{independent?"Kad Ingat":trial===0?"Cuba lagi":"Cuba sendiri"}</Next>}
      </>}
      {stage===3&&<>
        <h2>Kad Ingat · {recall+1}/3</h2>
        <button type="button" className="pd-flip" data-suku-next={!flipped?nextCue:undefined} data-flipped={flipped} aria-pressed={flipped} onClick={()=>setFlipped(v=>!v)}
          aria-label={flipped?flash.title+". Balik ke muka hadapan kad":"Pusing kad untuk dengar jawapan"}>
          <Board model={flash.model} pairs={makePairs(Math.min(flash.model.atas,flash.model.bawah))} showLeft={flipped} labels={["Baris atas","Baris bawah"]}/>
          <strong>{flipped?flash.title:COPY["kad-"+flash.key]}</strong>
          <span><Hand size={18} aria-hidden="true"/> {flipped?"Sentuh untuk balik":"Sentuh kad"}</span>
        </button>
        {flipped&&<p role="status">{COPY["jawab-"+flash.key]}</p>}
        <Next disabled={!flipped} onClick={()=>{if(recall<2){setRecall(i=>i+1);setFlipped(false);}else go(4);}}>{recall<2?"Kad seterusnya":"Pengukuhan"}</Next>
      </>}
      {stage===4&&quizPart==="offer"&&<>
        <h2>Syabas! Lima soalan selesai.</h2><p>{COPY["quiz-pilih-bonus"]}</p>
        <div className="pd-choices" role="group" aria-label="Pilih langkah seterusnya">
          <Next onClick={()=>{setQuestion(0);setAnswer(null);setQuizPart("bonus");}}>Cuba bonus</Next>
          <Next onClick={()=>go(5)}>Tamat misi</Next>
        </div>
      </>}
      {stage===4&&quizPart!=="offer"&&<>
        <h2>{quizPart==="bonus"?"Bonus":"Pengukuhan"} · {question+1}/{quizSet.length}</h2>
        <p>{COPY[questionCue]}</p>
        <Board model={quiz.model} kind={quiz.kind} wideRow={correct?null:quiz.wide}
          showLeft={correct} pairs={correct?makePairs(Math.min(quiz.model.atas,quiz.model.bawah)):[]} labels={["Baris atas","Baris bawah"]}/>
        <div className="pd-choices" data-suku-actions={!correct?nextCue:undefined} role="group" aria-label="Pilihan jawapan">
          {quiz.choices.map(value=><button key={value} type="button" data-picked={answer===value} disabled={correct}
            onClick={()=>setAnswer(value)}>
            <span aria-hidden="true" className="pd-choice-pic">{value==="atas"?<ArrowUp size={24}/>:value==="bawah"?<ArrowDown size={24}/>:value==="sama"?"● ●  /  ● ●":"● ●  /  ●"}</span>
            <strong>{{atas:"Baris atas",bawah:"Baris bawah",sama:"Sama banyak",tidak:"Tidak sama banyak"}[value]}</strong>
          </button>)}
        </div>
        {answer&&<p className="pd-feedback" role="status">{COPY[correct?quiz.feedback:"quiz-cuba"]}</p>}
        {correct&&<Next onClick={nextQuestion}>{question<quizSet.length-1?"Soalan seterusnya":quizPart==="bonus"?"Tamat misi":"Teruskan"}</Next>}
      </>}
      {stage===5&&<><Check size={46} className="pd-success" aria-hidden="true"/><h2>Syabas, misi berjaya!</h2>
        <p>{COPY.tamat}</p>
        <button type="button" className="pd-action" onClick={onRestart}><RotateCcw size={19} aria-hidden="true"/> Cuba semula</button>
      </>}
    </section></NextCueContext.Provider>
  </section>;
}
