import React,{useContext,useEffect,useRef,useState} from "react";
import {WangVoice} from "@/components/wang/WangNarration";
import {WANG_BUTTON} from "@/components/wang/wangButtons.mjs";
import {dataTakeFrame} from "@/lib/dataGroupedTake.mjs";

export default function DataTakeNarrator({take,active=true,skipping=[],stemOnly=false,replayLabel="Dengar arahan dan pilihan semula",children}){
 const {enabled,speechChannel}=useContext(WangVoice);
 const audio=useRef(null), skip=useRef(skipping);
 const [status,setStatus]=useState("loading"),[option,setOption]=useState(null);
 skip.current=skipping;
 useEffect(()=>{
  const a=audio.current;if(!active||!enabled||!a||!take)return;
  let frame=0,cancelled=false,previous=null;
  a.defaultPlaybackRate=.88;a.playbackRate=.88;setStatus("loading");setOption(null);
  function update(i){if(previous!==i){previous=i;setOption(i);}}
  function stop(){cancelAnimationFrame(frame);frame=0;update(null);}
  function tick(){
   frame=0;if(a.paused||a.seeking||a.ended||a.readyState<3){stop();return;}
   if(stemOnly&&a.currentTime>=take.windows[0][0]){ended();a.pause();return;}
   const cue=dataTakeFrame(take,a.currentTime,skip.current);
   update(cue.option);
   if(cue.jump!==null){
    if(cue.jump>=take.duration-.04){a.pause();setStatus("ended");return;}
    a.currentTime=cue.jump;return;
   }
   frame=requestAnimationFrame(tick);
  }
  function play(){if(!frame){setStatus("playing");tick();}}
  function ended(){stop();setStatus("ended");}
  function bad(){stop();setStatus("blocked");}
  const handlers={playing:play,seeked:()=>{if(!a.paused&&!a.ended)play();},pause:stop,waiting:stop,seeking:stop,ended,error:bad};
  for(const [name,fn] of Object.entries(handlers))a.addEventListener(name,fn);
  (speechChannel?speechChannel.play(a):a.play()).catch(()=>{if(!cancelled&&(!speechChannel||speechChannel.current(a)))bad();});
  let timeout=window.setTimeout(()=>{if(a.paused&&!a.ended&&a.currentTime===0)bad();},6500);
  return ()=>{cancelled=true;clearTimeout(timeout);for(const [name,fn] of Object.entries(handlers))a.removeEventListener(name,fn);cancelAnimationFrame(frame);if(speechChannel)speechChannel.release(a);else a.pause();};
 },[take,active,enabled,stemOnly,speechChannel]);
 const reading=Boolean(take&&active&&enabled);
 function replay(){const a=audio.current;if(!a)return;a.currentTime=0;(speechChannel?speechChannel.play(a):a.play()).catch(()=>{if(!speechChannel||speechChannel.current(a))setStatus("blocked");});}
 return <>
 {reading&&<audio data-suku-voice src={stemOnly?take.url+"#t=0,"+take.windows[0][0]:take.url} preload="auto" ref={audio}/>}
 {children({talking:reading&&status==="playing"?option:null,groupCue:!reading||status==="ended"||status==="blocked"?"ready":undefined})}
 {reading&&["ended","blocked"].includes(status)&&<button type="button" className={WANG_BUTTON} onClick={replay}>{status==="blocked"?"Dengar suara Suku":replayLabel}</button>}
 </>;
}

