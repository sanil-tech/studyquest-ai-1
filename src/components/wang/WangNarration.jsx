import React,{createContext,useContext,useEffect,useRef,useState} from "react";
export const WangVoice=createContext({enabled:false,mission:"",clips:{}});
export function WangNarration({slot,waitForArt=false,onStatus,clipUrl,playbackRate=1,reportPauses=false,onFrame}){
 const {enabled,mission,clips}=useContext(WangVoice);
 const url=enabled?(clipUrl||clips[mission+"--"+slot]):null;
 const ref=useRef(null),notify=useRef(onStatus),[blocked,setBlocked]=useState(false);
 const frameCallback=useRef(onFrame), hasFrame=typeof onFrame==="function";
 notify.current=onStatus;frameCallback.current=onFrame;
 // Opt in only for diagrams that need word-level timing; other narration stays unchanged.
 useEffect(()=>{
  const node=ref.current;
  if(!url||!node||!hasFrame)return;
  let frame=0;
  const stop=()=>{if(frame){cancelAnimationFrame(frame);frame=0;}};
  const tick=()=>{frame=0;if(node.paused||node.seeking||node.ended||node.readyState<3)return;
   frameCallback.current?.(node.currentTime);frame=requestAnimationFrame(tick);
  };
  const start=()=>{if(!frame&&!node.paused&&!node.seeking&&!node.ended)frame=requestAnimationFrame(tick);};
  const starts=["playing","seeked"], stops=["pause","seeking","waiting","ended","error"];
  starts.forEach(e=>node.addEventListener(e,start));stops.forEach(e=>node.addEventListener(e,stop));
  start();return ()=>{stop();starts.forEach(e=>node.removeEventListener(e,start));stops.forEach(e=>node.removeEventListener(e,stop));};
 },[url,slot,hasFrame]);
\n useEffect(()=>{
  setBlocked(false);
  const node=ref.current;
  if(!url||!node){notify.current?.("disabled");return;}
  node.defaultPlaybackRate=playbackRate;
  node.playbackRate=playbackRate;
  const art=waitForArt?node.closest("article")?.querySelector("img[data-story-panel]"):null;
  let active=true;
  const refused=()=>{if(active){setBlocked(true);notify.current?.("blocked");}};
  const play=()=>{if(active)node.play().catch(refused);};
  notify.current?.("loading");
  if(art&&!art.complete){art.addEventListener("load",play,{once:true});art.addEventListener("error",play,{once:true});}
  else play();
  const timeout=window.setTimeout(()=>{if(!node.ended&&node.paused)refused();},6000);
  return ()=>{active=false;window.clearTimeout(timeout);art?.removeEventListener("load",play);art?.removeEventListener("error",play);node.pause();};
 },[url,slot,waitForArt,playbackRate]);
 if(!url)return null;
 return <>
  <audio data-suku-voice key={url} ref={ref} src={url} preload="auto"
   onPlaying={()=>{setBlocked(false);notify.current?.("playing");}}
   onError={()=>{setBlocked(true);notify.current?.("blocked");}}
   onWaiting={reportPauses?()=>notify.current?.("loading"):undefined}
   onPause={reportPauses?()=>{if(!ref.current?.ended)notify.current?.("loading");}:undefined}
   onEnded={()=>notify.current?.("ended")}/>
  {blocked&&<div className="text-center"><button type="button" className="rounded-xl border border-emerald-800 px-3 py-2 text-sm font-semibold"
   onClick={()=>ref.current?.play().catch(()=>notify.current?.("blocked"))}>Dengar suara Suku</button></div>}
 </>;
}
