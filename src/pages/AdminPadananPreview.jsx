import React,{useEffect,useId,useRef,useState} from "react";
import {Link} from "react-router-dom";
import {ArrowRight,Check,Hand,HelpCircle,RotateCcw,Volume2,VolumeX} from "lucide-react";
import {PADANAN_COPY as COPY} from "@/data/kssr/padananPilotCopy.mjs";
import {PADANAN_AUDIO as AUDIO} from "@/data/kssr/padananPilotAudio.mjs";
import {PADANAN_LATIHAN,PADANAN_JARAK,mulaPadanan,padananSelesai,sentuhObjek,beriPetunjuk} from "@/lib/padananSatuSatu.mjs";
import kebun from "@/assets/images/story_t1_kebun_rambutan_1796045542756.jpg";
import "./padananPilot.css";

const TEACH={atas:8,bawah:5};
const STEP_NAMES=["Misi","Teroka","Cuba","Ingat","Pengukuhan"];
const RECALL=[
  {key:"lebih",title:"Lebih banyak",model:{atas:3,bawah:2}},
  {key:"kurang",title:"Lebih sedikit",model:{atas:2,bawah:3}},
  {key:"sama",title:"Sama banyak",model:{atas:2,bawah:2}},
];
const makePairs=n=>Array.from({length:n},(_,i)=>({atas:i,bawah:i}));

function Voice({cue,enabled,onClock,onEnd,audioRef}) {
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
    onPlaying={()=>setBlocked(false)} onError={()=>setBlocked(true)}
    onEnded={()=>onEnd?.()} onTimeUpdate={e=>onClock?.(e.currentTarget.currentTime,e.currentTarget.duration)}/>
    {blocked&&<button type="button" className="pd-action pd-alt" onClick={()=>audioRef.current?.play().catch(()=>{})}>
      <Volume2 size={19} aria-hidden="true"/> Dengar Suku
    </button>}</>;
}

function Rambutan({kind="fruit"}) {
  return <span className={kind==="cap"?"pd-cap":"pd-rambutan"} aria-hidden="true">{kind!=="cap"&&<i />}</span>;
}
function Board({model,pairs=[],pick=null,onPick,highlight,showLeft=false,kind="fruit",wideBottom=false,labels=["Bakul Aina","Bakul Adam"]}){
  const boardId=useId();
  const total=Math.max(model.atas,model.bawah);
  function row(baris) {
    const label=labels[baris==="atas"?0:1];
    return <div className="pd-row" data-row={baris} data-wide={baris==="bawah"&&wideBottom} role="group" aria-label={label}>
      <p>{label}</p>
      <div className="pd-fruits" style={{"--cells":total}}>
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
    {!wideBottom&&<div className="pd-joins" aria-hidden="true" style={{"--cells":total}}>
      {Array.from({length:total},(_,i)=><span key={i} data-line={pairs.some(p=>p.atas===i&&p.bawah===i)}/>)}
    </div>}
    {row("bawah")}
  </div>;
}
function Next({children,onClick,disabled}){
  return <button type="button" className="pd-action" disabled={disabled} onClick={onClick}>{children}<ArrowRight size={20} aria-hidden="true"/></button>;
}

export default function AdminPadananPreview(){
  const [run,setRun]=useState(0);
  return <div className="pd-page">
    <div className="pd-admin">Pratonton guru · Tiada rekod murid atau ganjaran diubah.<Link to="/admin/content-studio">Admin Studio</Link></div>
    <PadananPilot key={run} onRestart={()=>setRun(i=>i+1)}/>
  </div>;
}

export function PadananPilot({onRestart}){
  const [stage,setStage]=useState(0),[enabled,setEnabled]=useState(true);
  const [demo,setDemo]=useState("main"),[clock,setClock]=useState(0);
  const [trial,setTrial]=useState(0),[pairs,setPairs]=useState(mulaPadanan),[hint,setHint]=useState(null),[helpVoice,setHelpVoice]=useState(false);
  const [recall,setRecall]=useState(0),[flipped,setFlipped]=useState(false);
  const [answer,setAnswer]=useState(null);
  const audioRef=useRef(null), panel=useRef(null), previousStage=useRef(0);
  const model=PADANAN_LATIHAN[trial], ready=padananSelesai(pairs,model);
  const flash=RECALL[recall];
  const cue=stage===0?"mula":stage===1?(demo==="main"?"demo":demo==="tanya"?"tanya":"jelas"):
    stage===2?(ready?(trial===0?"kurang":"sama"):helpVoice?"hint":trial===0?"cuba-a":"cuba-b"):
    stage===3?(flipped?flash.key:null):stage===4?(answer==="sama"?"semak":"jarak"):null;
  function go(n){
    setHelpVoice(false);setHint(null);setStage(n);
  }
  useEffect(()=>{
    if(previousStage.current===stage)return;
    previousStage.current=stage;
    panel.current?.focus({preventScroll:true});
    panel.current?.scrollIntoView({block:"start"});
  },[stage]);
  useEffect(()=>{
    // Audio-clock controls the voiced demo. A silent equivalent also works if autoplay is blocked.
    if(stage!==1||demo!=="main"||enabled&&AUDIO.demo)return;
    let n=0;
    const t=window.setInterval(()=>{n+=1;setClock(n/9);if(n>=9){window.clearInterval(t);setDemo("tanya");}},670);
    return ()=>window.clearInterval(t);
  },[stage,demo,enabled]);
  const demoComplete=demo!=="main"?5:clock<.48?0:Math.min(5,1+Math.floor((clock-.48)*10));
  const demoHint=demo==="main"?(clock<.3?{baris:"atas",index:0}:clock<.48?{baris:"bawah",index:0}:{baris:"dua",index:Math.max(0,demoComplete-1)}):null;
  function playAgain(){
    const audio=audioRef.current;
    if(audio){audio.currentTime=0;void audio.play().catch(()=>{});}
  }
  function select(baris,i){
    const next=sentuhObjek(pairs,model,baris,i);
    setPairs(next);setHint(next.pesan?beriPetunjuk(next,model):null);setHelpVoice(Boolean(next.pesan));
  }
  return <section className="pd-lesson" aria-label="Banyak dan Sedikit">
    <header className="pd-header"><div><p>Bab 1 · Jejak Nombor</p><h1>Banyak dan Sedikit</h1></div>
      <button type="button" className="pd-sound" aria-label={enabled?"Senyapkan suara Suku":"Hidupkan suara Suku"} aria-pressed={enabled} onClick={()=>setEnabled(v=>!v)}>
        {enabled?<Volume2 aria-hidden="true"/>:<VolumeX aria-hidden="true"/>}
      </button>
    </header>
    <ol className="pd-trail" aria-label="Hentian misi">{STEP_NAMES.map((name,i)=><li key={name} aria-current={stage===i?"step":undefined} data-passed={stage>i}>
      <span aria-hidden="true">{stage>i?"✓":i+1}</span><span>{name}</span>
    </li>)}</ol>
    <section className="pd-card" ref={panel} tabIndex={-1} aria-label={STEP_NAMES[stage]||"Misi selesai"}>
      {cue&&<Voice key={cue} cue={cue} enabled={enabled} audioRef={audioRef}
        onClock={(t,d)=>{if(cue==="demo"&&Number.isFinite(d)&&d>0)setClock(t/d);}}
        onEnd={()=>{if(cue==="demo"){setClock(1);setDemo("tanya");}}}/>}
      {cue&&AUDIO[cue]&&enabled&&<button type="button" className="pd-repeat" aria-label="Dengar semula arahan Suku" onClick={playAgain}><RotateCcw size={16} aria-hidden="true"/> Dengar semula</button>}
      {stage===0&&<>
        <img className="pd-hero" src={kebun} alt="Aina dan Adam membawa rambutan di kebun."/>
        <h2>Bakul siapa lebih banyak?</h2><p>{COPY.mula}</p><Next onClick={()=>go(1)}>Mula misi</Next>
      </>}
      {stage===1&&<>
        <h2>Lihat Suku padankan</h2>
        <p>{demo==="main"?"Satu buah di atas. Satu buah di bawah.":COPY[demo]}</p>
        <Board model={TEACH} pairs={makePairs(demoComplete)} highlight={demoHint} showLeft={demo==="jelas"}/>
        {demo==="main"&&<button className="pd-action pd-alt" type="button" onClick={()=>{setClock(1);setDemo("tanya");}}>Lihat semua pasangan <ArrowRight size={20} aria-hidden="true"/></button>}
        {demo==="tanya"&&<button type="button" className="pd-action" onClick={()=>setDemo("jelas")}><Hand size={19} aria-hidden="true"/> Tunjuk buah yang tinggal</button>}
        {demo==="jelas"&&<Next onClick={()=>go(2)}>Cuba sendiri</Next>}
      </>}
      {stage===2&&<>
        <h2>Cuba bersama Suku · {trial+1}/2</h2>
        <p>{ready?(trial===0?"Tiga buah di bawah tiada pasangan. Baris atas lebih sedikit.":"Semua buah ada pasangan. Sama banyak!"):
          pairs.dipilih===null?"Sentuh satu rambutan di baris atas.":"Sekarang sentuh satu rambutan di baris bawah."}</p>
        <Board model={model} pairs={pairs.pasangan} pick={pairs.dipilih} onPick={select} highlight={hint} showLeft={ready} labels={["Baris atas","Baris bawah"]}/>
        <div className="pd-feedback" role="status">{pairs.pesan?"Mula dengan rambutan di baris atas.":pairs.pasangan.length>0?pairs.pasangan.length+" pasangan":""}</div>
        {!ready&&<button type="button" className="pd-action pd-alt" onClick={()=>{setHint(beriPetunjuk(pairs,model));setHelpVoice(true);}}><HelpCircle size={20} aria-hidden="true"/> Bantu saya</button>}
        {ready&&<Next onClick={()=>{if(trial===0){setTrial(1);setPairs(mulaPadanan());setHint(null);setHelpVoice(false);}else go(3);}}>{trial===0?"Cuba lagi":"Kad Ingat"}</Next>}
      </>}
      {stage===3&&<>
        <h2>Kad Ingat · {recall+1}/3</h2>
        <button type="button" className="pd-flip" data-flipped={flipped} aria-pressed={flipped} onClick={()=>setFlipped(v=>!v)}
          aria-label={flipped?"Balik ke muka hadapan kad":"Pusing kad untuk dengar jawapan"}>
          <Board model={flash.model} pairs={makePairs(Math.min(flash.model.atas,flash.model.bawah))} showLeft={flipped} labels={["Baris atas","Baris bawah"]}/>
          <strong>{flipped?flash.title:"Bila lihat baris atas, apa kamu nampak?"}</strong>
          <span><Hand size={18} aria-hidden="true"/> {flipped?"Sentuh untuk balik":"Sentuh kad"}</span>
        </button>
        {flipped&&<p role="status">{COPY[flash.key]}</p>}
        <Next disabled={!flipped} onClick={()=>{if(recall<2){setRecall(i=>i+1);setFlipped(false);}else go(4);}}>{recall<2?"Kad seterusnya":"Cabaran terakhir"}</Next>
      </>}
      {stage===4&&<>
        <h2>Sama banyak atau tidak?</h2><p>{COPY.jarak}</p>
        <Board model={PADANAN_JARAK} kind="cap" wideBottom={answer!=="sama"} pairs={answer==="sama"?makePairs(4):[]} labels={["Baris atas","Baris bawah"]}/>
        <div className="pd-choices" role="group" aria-label="Pilihan jawapan">
          {["sama","tidak"].map(value=><button key={value} type="button" data-picked={answer===value} disabled={answer==="sama"}
            onClick={()=>setAnswer(value)}><span aria-hidden="true" className="pd-choice-pic">{value==="sama"?"● ●  /  ● ●":"● ●  /  ●"}</span><strong>{value==="sama"?"Sama banyak":"Tidak sama banyak"}</strong></button>)}
        </div>
        {answer&&<p className="pd-feedback" role="status">{answer==="sama"?COPY.semak:"Baris yang panjang belum tentu lebih banyak. Cuba cari satu pasangan bagi setiap penutup."}</p>}
        {answer==="sama"&&<Next onClick={()=>go(5)}>Selesai</Next>}
      </>}
      {stage===5&&<><Check size={46} className="pd-success" aria-hidden="true"/><h2>Syabas, misi berjaya!</h2>
        <p>Kamu sudah pandai padankan dua kumpulan, satu demi satu.</p>
        <button type="button" className="pd-action" onClick={onRestart}><RotateCcw size={19} aria-hidden="true"/> Cuba semula</button>
      </>}
    </section>
  </section>;
}
