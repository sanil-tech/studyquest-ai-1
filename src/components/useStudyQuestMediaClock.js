import {useEffect,useRef} from "react";

/** Use media time, not wall time, so audio buffering, seeking and pausing cannot advance the highlight. */
export default function useStudyQuestMediaClock(player,identity,onClock){
  const callback=useRef(onClock);callback.current=onClock;
  useEffect(()=>{
    const audio=player.current;
    if(!audio||!callback.current)return;
    let frame=0;
    const send=(status)=>callback.current?.({status,time:audio.currentTime,duration:audio.duration});
    const stop=()=>cancelAnimationFrame(frame);
    const poll=()=>{
      if(audio.paused||audio.ended||audio.seeking||audio.readyState<3){send("paused");return;}
      send("playing");frame=requestAnimationFrame(poll);
    };
    const play=()=>{stop();poll();};
    const pause=()=>{stop();send(audio.ended?"ended":"paused");};
    const end=()=>{stop();send("ended");};
    const seek=()=>{if(audio.paused||audio.ended)pause();else play();};
    const events=[["playing",play],["pause",pause],["ended",end],["waiting",pause],["seeking",pause],["seeked",seek]];
    for(const [name,fn] of events)audio.addEventListener(name,fn);
    if(!audio.paused)play();
    return ()=>{
      stop();
      for(const [name,fn] of events)audio.removeEventListener(name,fn);
    };
  },[player,identity]);
}
