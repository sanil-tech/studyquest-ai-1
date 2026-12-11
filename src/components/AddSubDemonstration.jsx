import React, { useEffect, useRef, useState } from "react";
import StudyQuestBorrowColumn from "@/components/StudyQuestBorrowColumn.jsx";
import StudyQuestCarryColumn from "@/components/StudyQuestCarryColumn.jsx";
import StudyQuestBundle from "@/components/StudyQuestBundle.jsx";
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw } from "lucide-react";

const controlButton="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border px-3 font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E6845] disabled:opacity-45";
const stepButton=controlButton+" border-[#B6D1BE] bg-white text-[#1A4D38]";
const playButton=controlButton+" border-[#174E37] bg-[#174E37] text-white";

function ContainerDrawing({shape,y}) {
  if(shape==="plate")return <g data-container="plate">
    <ellipse cx="234" cy={y+2} rx="124" ry="24" fill="#D8E3DC"/>
    <ellipse cx="234" cy={y} rx="124" ry="24" fill="#FFFEFB" stroke="#668473" strokeWidth="1.8"/>
    <ellipse cx="234" cy={y} rx="110" ry="19" fill="#F8FCF9" stroke="#C9D8CF"/>
  </g>;
  const isTin=shape==="tin";
  return <g data-container={shape}>
    <rect x="105" y={y-19} width="258" height="41" rx={isTin?"19":"8"} fill={isTin?"#D7E6ED":"#EAD6B8"} stroke={isTin?"#597C8A":"#997247"} strokeWidth="1.6"/>
    <rect x="113" y={y-15} width="242" height="30" rx={isTin?"15":"6"} fill={isTin?"#EDF6FA":"#FFF8EC"} stroke={isTin?"#A5B9C4":"#C6A77E"}/>
  </g>;
}

function Tiles({step,bundleIcon}) {
  const {groups,pairs,unpaired,layout}=step;
  const tiles=groups.flatMap((g,row)=>g.tokens.map((token,i)=>({token,row,i})));
  const hasContainers=groups.some(g=>g.shape);
  const rowHeight=hasContainers?87:64;
  const objectY=(row)=>row*rowHeight+(hasContainers?54:43);
  const objectX=(row,i)=>{
    const g=groups[row], gap=g.splitAfter?28:0;
    if(layout==="pencilGather")return 29+i*6;
    if(!g.shape)return 25+i*28+(gap&&i>=g.splitAfter?gap:0);
    const width=(g.tokens.length-1)*28+gap;
    return 234-width/2+i*28+(gap&&i>=g.splitAfter?gap:0);
  };
  return <svg viewBox={"0 0 468 "+(groups.length*rowHeight+4)} className="block w-full" role="img"
    aria-label={groups.map(g=>g.label+": "+(g.parts?g.parts[0]+" asal dan "+g.parts[1]+" ditambah; jumlah "+g.total:g.total)).join(". ")}>
    {groups.map((g,i)=><g key={i}>
      <rect x="3" y={5+i*rowHeight} width="462" height={rowHeight-7} rx="11" fill={i%2===0?"#E5F2E7":"#FFF0D0"}/>
      <text x="14" y={22+i*rowHeight} fontSize="13" fontWeight="700" fill="#164531">{g.label}</text>
      <text x="452" y={22+i*rowHeight} textAnchor="end" fontSize="15" fontWeight="800" fill="#164531">{g.total}</text>
      {g.shape&&<ContainerDrawing shape={g.shape} y={objectY(i)}/>}
    </g>)}
    {typeof pairs==="number"&&Array.from({length:pairs},(_,i)=><line key={i} x1={25+i*28} x2={25+i*28} y1="53" y2="95" stroke="#17734F" strokeWidth="3" strokeDasharray="4 4"/>)}
    {tiles.map(({token,row,i})=><g key={token.id} style={{transform:"translate("+objectX(row,i)+"px,"+objectY(row)+"px)"}}
      className="motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out">
      {token.value===10?<><StudyQuestBundle icon={bundleIcon} x={-13} y={-13} width={26} height={19}/>
        <text y="15" textAnchor="middle" fontSize="10" fill="#164531" fontWeight="800">10</text></>:
        <>{step.columnBorrow?.phase==="exchange"&&token.id.startsWith("buka")&&<circle data-borrow-new-one="" r="12" fill="#FFE092" stroke="#A26A24"/>}
          {unpaired&&row===0&&i>=pairs&&<circle r="13" fill="#FFE092" stroke="#6B4717"/>}
          {layout?.startsWith("pencil")?<g><rect x="-2" y="-12" width="4" height="4" rx="1" fill="#AB3F39"/>
          <path d="M-2 -8H2V8L0 12-2 8Z" fill="#FFC55E" stroke="#6A4324" strokeWidth=".65"/></g>:
          token.icon==="🎀"?<path data-object="jalur-reben" d="M-10 -4H10L7 0 10 4H-10L-7 0Z" fill="#D64570" stroke="#882347" strokeWidth="1"/>:
          token.icon==="🌰"?<ellipse data-object="biji-benih" cx="0" cy="0" rx="5" ry="8" transform="rotate(24)" fill="#A96F3B" stroke="#68451F" strokeWidth="1"/>:
          <text y="7" textAnchor="middle" fontSize="19">{token.icon}</text>}</>}
    </g>)}
    {layout==="pencilGather"&&<path d="M26 45H86" stroke="#176247" strokeWidth="4" strokeLinecap="round"/>}
  </svg>;
}

function JumpPath({step}) {
  const {path,at}=step;
  const backwards=path[1]<path[0];
  const displayed=backwards?[...path].reverse():path;
  const xp=(n)=>42+(384/(displayed.length-1))*displayed.indexOf(n);
  const uneven=new Set(path.slice(1).map((n,i)=>Math.abs(n-path[i]))).size>1;
  return <div>
    <svg viewBox="0 0 468 125" className="block w-full" role="img" aria-label={"Mula pada "+path[0]+". Kini di "+path[at]}>
      <path d="M42 79H426" stroke="#668774" strokeWidth="3" strokeLinecap="round"/>
      {displayed.map(n=><g key={n}><circle cx={xp(n)} cy="79" r="4" fill="#125A3B"/>
        <text x={xp(n)} y="108" textAnchor="middle" fontSize="18" fill="#1A4D38" fontWeight="700">{n}</text></g>)}
      {path.slice(1,at+1).map((n,i)=>{
        const from=xp(path[i]), end=xp(n), mid=(from+end)/2, dir=backwards?-1:1;
        return <g key={n}><path d={"M"+from+" 69 Q"+mid+" 19 "+(end-dir*5)+" 66"} fill="none" stroke="#2C7D55" strokeWidth="3"/>
          <path d={"M"+(end-dir*14)+" 63 L"+(end-dir*4)+" 68 L"+(end-dir*6)+" 58"} fill="#2C7D55"/>
          <text x={mid} y="40" textAnchor="middle" fontSize="15" fill="#1A4D38" fontWeight="700">{Math.abs(n-path[i])}</text></g>;
      })}
      <g style={{transform:"translate("+xp(path[at])+"px, 0px)"}} className="motion-safe:transition-transform motion-safe:duration-500">
        <circle cy="79" r="13" fill="#1A4D38" stroke="white" strokeWidth="3"/><circle cy="79" r="4" fill="#FFDB78"/>
      </g>
    </svg>
    {uneven&&<p className="text-center text-xs text-[#345745]">Jejak langkah. Jarak pada gambar bukan mengikut skala.</p>}
  </div>;
}

export const DEMO_VISUAL_SETTLE_MS=550;

export default function AddSubDemonstration({steps,completeVisual,bundleIcon,clipForStep,audioEnabled=false,listenOnOpen=false,onFinished,pupil=false}) {
  const [index,setIndex]=useState(0);
  const [playing,setPlaying]=useState(false);
  const [engaged,setEngaged]=useState(listenOnOpen);
  const [failedKey,setFailedKey]=useState("");
  const [playRevision,setPlayRevision]=useState(0);
  const media=useRef(null),nextAfterVoice=useRef(null),manualRetry=useRef("");
  const last=steps.length-1, step=steps[index];
  const clip=clipForStep?.(index);
  const clipKey=index+":"+(clip?.url||"");
  const usable=Boolean(clip&&audioEnabled&&engaged&&failedKey!==clipKey);
  function clearNext(){window.clearTimeout(nextAfterVoice.current);}
  useEffect(()=>()=>{
    window.clearTimeout(nextAfterVoice.current);
  },[index,playing,engaged]);
  useEffect(()=>{
    const player=media.current;
    if(!usable||!player)return;
    if(manualRetry.current===clipKey){
      manualRetry.current="";
      return ()=>player.pause();
    }
    let active=true;
    let watchdog;
    const timer=window.setTimeout(()=>{
      if(player.currentTime>0)player.currentTime=0;
      watchdog=window.setTimeout(()=>{if(active&&player.paused)setFailedKey(clipKey);},8000);
      Promise.resolve(player.play()).catch(()=>{if(active)setFailedKey(clipKey);});
    },DEMO_VISUAL_SETTLE_MS);
    return ()=>{active=false;window.clearTimeout(timer);window.clearTimeout(watchdog);player.pause();};
  },[clipKey,usable,playRevision]);
  useEffect(()=>{
    if(!playing||usable)return;
    if(index===last){setPlaying(false);onFinished?.();return;}
    const timer=window.setTimeout(()=>{
      setIndex(index+1);
    },step.columnBorrow?.phase==="exchange"?6200:step.columnCarry||step.columnBorrow?4050:2450);
    return ()=>window.clearTimeout(timer);
  },[playing,usable,index,last,step,onFinished]);
  const go=(i)=>{
    clearNext();media.current?.pause();setFailedKey("");setEngaged(true);setPlaying(false);setIndex(i);
    if(i===last)onFinished?.();
  };
  const togglePlayback=()=>{
    clearNext();
    if(playing){media.current?.pause();setPlaying(false);setEngaged(false);return;}
    setFailedKey("");setEngaged(true);setPlayRevision(v=>v+1);
    if(index===last)setIndex(0);
    setPlaying(true);
  };
  const ended=()=>{
    if(!playing)return;
    if(index===last){setPlaying(false);onFinished?.();return;}
    clearNext();
    nextAfterVoice.current=window.setTimeout(()=>setIndex(i=>Math.min(i+1,last)),320);
  };
  return <figure aria-label="Demonstrasi langkah demi langkah" className="my-4 rounded-2xl border border-[#BFD9C4] bg-[#F5FAF3] p-3 sm:p-4">
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <h4 className="font-black">Lihat cara mengira</h4>
      <p className="text-sm font-bold text-[#335A45]">Langkah {index+1} / {steps.length}</p>
    </div>
    <div className="mt-2"><div aria-live="polite" aria-atomic="true">
      <p className="min-h-[2.75rem] text-base font-bold leading-snug text-[#19472F]">{step.lead}</p>
      {step.path?<JumpPath step={step}/>:<Tiles step={step} bundleIcon={bundleIcon}/>}
      {step.columnCarry&&<StudyQuestCarryColumn column={step.columnCarry}/>}
      {step.columnBorrow&&<StudyQuestBorrowColumn column={step.columnBorrow}/>}
      {step.eq&&<p className="mt-2 rounded-lg bg-[#DBEFE0] py-2 text-center text-xl font-black tabular-nums">{step.eq}</p>}
    </div></div>
    {index===last&&!step.columnCarry&&!step.columnBorrow&&completeVisual}
    {clip&&(!pupil||audioEnabled)&&<div className={pupil?"empty:hidden":"mt-2 text-sm"} data-demo-audio-step={index+1}>
      <audio ref={media} key={clipKey} data-leda-review-player="" preload={audioEnabled?"auto":"none"} controls={!pupil} hidden={pupil} aria-hidden={pupil||undefined}
        className="block w-full max-w-xs" aria-label={pupil?undefined:"Dengar langkah "+(index+1)+" · Leda"} src={clip.url}
        onEnded={ended} onError={()=>setFailedKey(clipKey)} onPlay={e=>{
          const target=e.currentTarget;
          target.closest("main")?.querySelectorAll("audio[data-leda-review-player]").forEach(a=>{if(a!==target)a.pause();});
          window.speechSynthesis?.cancel();
        }}/>
      {failedKey===clipKey&&(pupil
        ? <button type="button" className={stepButton+" mt-2 text-sm"} onClick={()=>{
          const player=media.current;
          if(!player)return;
          player.currentTime=0;
          manualRetry.current=clipKey;
          void player.play().then(()=>setFailedKey("")).catch(()=>{manualRetry.current="";setFailedKey(clipKey);});
        }}>Dengar langkah ini</button>
        : <p role="status" className="mt-1 text-xs">Audio tidak dimainkan secara automatik. Tekan main atau ikut rajah.</p>)}
    </div>}
    <div className="mt-3 flex flex-wrap gap-2">
      <button type="button" className={playButton}
        onClick={togglePlayback}>
        {playing?<Pause className="size-4" aria-hidden="true"/>:index===last?<RotateCcw className="size-4" aria-hidden="true"/>:<Play className="size-4" aria-hidden="true"/>}
        {playing?"Jeda":index===last?"Main semula":"Mainkan demonstrasi"}
      </button>
      <button type="button" className={stepButton} aria-label="Undur satu langkah" title="Undur satu langkah" disabled={index===0} onClick={()=>go(index-1)}><ArrowLeft className="size-4" aria-hidden="true"/></button>
      <button type="button" className={stepButton} disabled={index===last} onClick={()=>go(index+1)}>Langkah seterusnya<ArrowRight className="size-4" aria-hidden="true"/></button>
    </div>
  </figure>;
}
