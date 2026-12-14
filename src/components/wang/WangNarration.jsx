import React,{createContext,useContext,useEffect,useRef,useState} from "react";
export const WangVoice=createContext({enabled:false,mission:"",clips:{}});
export function WangNarration({slot,waitForArt=false,onStatus,clipUrl,playbackRate=1,reportPauses=false,onTime,compactControls=false}){
 const {enabled,mission,clips,levels}=useContext(WangVoice);
 const url=enabled?(clipUrl||clips[mission+"--"+slot]):null;
 const gain=levels?.[url]??1;
 const ref=useRef(null),notify=useRef(onStatus),[blocked,setBlocked]=useState(false),[paused,setPaused]=useState(false),[finished,setFinished]=useState(false);
 notify.current=onStatus;
 useEffect(()=>{
  setBlocked(false);setPaused(false);setFinished(false);
  const node=ref.current;
  if(!url||!node){notify.current?.("disabled");return;}
  node.defaultPlaybackRate=playbackRate;
  node.playbackRate=playbackRate;
  node.volume=gain;
  const art=waitForArt?node.closest("article")?.querySelector("img[data-story-panel]"):null;
  let active=true;
  const refused=()=>{if(active){setBlocked(true);notify.current?.("blocked");}};
  const play=()=>{if(active)node.play().catch(refused);};
  notify.current?.("loading");
  if(art&&!art.complete){art.addEventListener("load",play,{once:true});art.addEventListener("error",play,{once:true});}
  else play();
  const timeout=window.setTimeout(()=>{if(!node.ended&&node.paused)refused();},6000);
  return ()=>{active=false;window.clearTimeout(timeout);art?.removeEventListener("load",play);art?.removeEventListener("error",play);node.pause();};
 },[url,slot,waitForArt,playbackRate,gain]);
 if(!url)return null;
 return <>
  <audio data-suku-voice key={url} ref={ref} src={url} preload="auto"
   onTimeUpdate={onTime?e=>onTime(e.currentTarget.currentTime):undefined}
   onPlaying={()=>{setBlocked(false);setPaused(false);notify.current?.("playing");}}
   onError={()=>{setBlocked(true);notify.current?.("blocked");}}
   onWaiting={reportPauses?()=>notify.current?.("loading"):undefined}
   onPause={reportPauses||compactControls?()=>{if(!ref.current?.ended){setPaused(true);notify.current?.("loading");}}:undefined}
   onEnded={()=>{setFinished(true);notify.current?.("ended");}}/>
  {compactControls&&!blocked&&!finished&&<button type="button" className="mx-auto min-h-11 rounded-xl border border-emerald-700 px-3 text-sm font-bold text-emerald-950" onClick={()=>{const node=ref.current;if(!node)return;if(node.paused)node.play().catch(()=>{setBlocked(true);notify.current?.("blocked")});else node.pause();}}>{paused?"Sambung suara":"Jeda suara"}</button>}
  {blocked&&<div className="text-center"><button type="button" className="rounded-xl border border-emerald-800 px-3 py-2 text-sm font-semibold"
   onClick={()=>ref.current?.play().catch(()=>notify.current?.("blocked"))}>Dengar suara Suku</button></div>}
 </>;
}
