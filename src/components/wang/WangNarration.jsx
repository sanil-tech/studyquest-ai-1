import React,{createContext,useContext,useEffect,useRef,useState} from "react";
export const WangVoice=createContext({enabled:false,mission:"",clips:{}});
export function WangNarration({slot,waitForArt=false,onStatus,clipUrl,playbackRate=1,reportPauses=false,onClock}){
 const {enabled,mission,clips,speechChannel}=useContext(WangVoice);
 const url=enabled?(clipUrl||clips[mission+"--"+slot]):null;
 const ref=useRef(null),notify=useRef(onStatus),[blocked,setBlocked]=useState(false);
 notify.current=onStatus;
 const clock=useRef(onClock);clock.current=onClock;
 const clockEnabled=Boolean(onClock);
 useEffect(()=>{
  const node=ref.current;if(!node||!url||!clockEnabled)return;
  let frame=0;const stop=()=>{cancelAnimationFrame(frame);frame=0;clock.current?.(null);};
  const tick=()=>{if(node.paused||node.seeking||node.ended||node.readyState<3){stop();return;}clock.current?.(node.currentTime);frame=requestAnimationFrame(tick);};
  const start=()=>{if(!frame&&!node.paused&&!node.ended)tick();};
  const listeners={playing:start,seeked:start,waiting:stop,seeking:stop,pause:stop,ended:stop,error:stop};
  for(const [event,handler] of Object.entries(listeners))node.addEventListener(event,handler);
  start();return()=>{for(const [event,handler] of Object.entries(listeners))node.removeEventListener(event,handler);cancelAnimationFrame(frame);};
 },[url,slot,clockEnabled]);
 useEffect(()=>{
  setBlocked(false);
  const node=ref.current;
  if(!url||!node){notify.current?.("disabled");return;}
  node.defaultPlaybackRate=playbackRate;
  node.playbackRate=playbackRate;
  const art=waitForArt?node.closest("article")?.querySelector("img[data-story-panel]"):null;
  let active=true;
  const refused=()=>{if(active&&(!speechChannel||speechChannel.current(node))){setBlocked(true);notify.current?.("blocked");}};
  const play=()=>{if(active)(speechChannel?speechChannel.play(node):node.play()).catch(refused);};
  notify.current?.("loading");
  if(art&&!art.complete){art.addEventListener("load",play,{once:true});art.addEventListener("error",play,{once:true});}
  else play();
  const timeout=window.setTimeout(()=>{if(!node.ended&&node.paused){if(speechChannel&&!speechChannel.current(node)&&active&&art&&!art.complete){setBlocked(true);notify.current?.("blocked");}else refused();}},6000);
  return ()=>{active=false;window.clearTimeout(timeout);art?.removeEventListener("load",play);art?.removeEventListener("error",play);if(speechChannel)speechChannel.release(node);else node.pause();};
 },[url,slot,waitForArt,playbackRate,speechChannel]);
 if(!url)return null;
 return <>
  <audio data-suku-voice key={url} ref={ref} src={url} preload="auto"
   onPlaying={()=>{setBlocked(false);notify.current?.("playing");}}
   onError={()=>{setBlocked(true);notify.current?.("blocked");}}
   onWaiting={reportPauses?()=>notify.current?.("loading"):undefined}
   onPause={reportPauses?()=>{if(!ref.current?.ended)notify.current?.("loading");}:undefined}
   onEnded={()=>notify.current?.("ended")}/>
  {blocked&&<div className="text-center"><button type="button" className="rounded-xl border border-emerald-800 px-3 py-2 text-sm font-semibold"
   onClick={()=>{const node=ref.current;if(node)(speechChannel?speechChannel.play(node):node.play()).catch(()=>{if(!speechChannel||speechChannel.current(node))notify.current?.("blocked");});}}>Dengar suara Suku</button></div>}
 </>;
}
