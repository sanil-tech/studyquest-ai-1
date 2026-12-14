import React,{createContext,useContext,useEffect,useRef,useState} from "react";
export const WangVoice=createContext({enabled:false,mission:"",clips:{}});
export function WangNarration({slot,waitForArt=false,onStatus,clipUrl,playbackRate=1,reportPauses=false,onTime,replay=false,compactControls=false}){
 const {enabled,mission,clips,levels}=useContext(WangVoice);
 const url=enabled?(clipUrl||clips[mission+"--"+slot]):null;
 const gain=typeof levels?.[url]==="number"?Math.max(0,Math.min(1,levels[url])):1;
 const manualPause=useRef(false),[paused,setPaused]=useState(false),[finished,setFinished]=useState(false);
 const ref=useRef(null),notify=useRef(onStatus),canReportTime=useRef(false),[blocked,setBlocked]=useState(false);
 notify.current=onStatus;
 useEffect(()=>{
  setBlocked(false);manualPause.current=false;setPaused(false);setFinished(false);
  canReportTime.current=false;
  const node=ref.current;
  if(!url||!node){notify.current?.("disabled");return;}
  node.defaultPlaybackRate=playbackRate;
  node.playbackRate=playbackRate;node.volume=gain;
  const art=waitForArt?node.closest("article")?.querySelector("img[data-story-panel]"):null;
  let active=true;
  const refused=()=>{if(active){setBlocked(true);notify.current?.("blocked");}};
  const play=()=>{if(active)node.play().catch(refused);};
  notify.current?.("loading");
  if(art&&!art.complete){art.addEventListener("load",play,{once:true});art.addEventListener("error",play,{once:true});}
  else play();
  const timeout=window.setTimeout(()=>{if(!node.ended&&node.paused&&!manualPause.current)refused();},6000);
  return ()=>{active=false;window.clearTimeout(timeout);art?.removeEventListener("load",play);art?.removeEventListener("error",play);node.pause();};
 },[url,slot,waitForArt,playbackRate,gain]);
 if(!url)return null;
 return <>
  <audio data-suku-voice key={url} ref={ref} src={url} preload="auto"
   onPlaying={()=>{canReportTime.current=true;manualPause.current=false;setPaused(false);setBlocked(false);notify.current?.("playing");}}
   onError={()=>{canReportTime.current=false;setBlocked(true);notify.current?.("blocked");}}
   onWaiting={reportPauses?()=>{canReportTime.current=false;notify.current?.("loading");}:undefined}
   onPause={reportPauses||compactControls?()=>{canReportTime.current=false;if(!ref.current?.ended){if(compactControls)setPaused(true);notify.current?.("loading");}}:undefined}
   onSeeking={replay?()=>{canReportTime.current=false;notify.current?.("loading");}:undefined}
   onSeeked={replay?e=>{canReportTime.current=!e.currentTarget.paused&&e.currentTarget.readyState>=3;}:undefined}
   onTimeUpdate={onTime?e=>{if(!replay||(canReportTime.current&&!e.currentTarget.paused&&!e.currentTarget.seeking))onTime(e.currentTarget.currentTime);}:undefined}
   onEnded={()=>{canReportTime.current=false;if(compactControls)setFinished(true);notify.current?.("ended");}}/>
  {compactControls&&!blocked&&!finished&&<button type="button" className="mx-auto min-h-11 rounded-xl border border-emerald-700 px-3 text-sm font-bold text-emerald-950" onClick={()=>{const node=ref.current;if(!node)return;if(node.paused)node.play().catch(()=>{setBlocked(true);notify.current?.("blocked")});else{manualPause.current=true;node.pause();}}}>{paused?"Sambung suara":"Jeda suara"}</button>}
  {(blocked||replay)&&<div className="text-center"><button type="button" className="rounded-xl border border-emerald-800 px-3 py-2 text-sm font-semibold"
   onClick={()=>{const node=ref.current;if(!node)return;if(replay)node.currentTime=0;node.play().catch(()=>notify.current?.("blocked"));}}>{blocked?"Dengar suara Suku":"Dengar semula"}</button></div>}
 </>;
}