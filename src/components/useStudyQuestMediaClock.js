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
    const poll=()=>{send("playing");if(!audio.paused&&!audio.ended)frame=requestAnimationFrame(poll);};
    const play=()=>{stop();poll();};
    const pause=()=>{stop();send(audio.ended?"ended":"paused");};
    const end=()=>{stop();send("ended");};
    const seek=()=>send(audio.paused?"paused":"playing");
    for(const [name,fn] of [["playing",play],["pause",pause],["ended",end],["seeked",seek]])audio.addEventListener(name,fn);
    if(!audio.paused)play();
    return ()=>{
      stop();
      for(const [name,fn] of [["playing",play],["pause",pause],["ended",end],["seeked",seek]])audio.removeEventListener(name,fn);
    };
  },[player,identity]);
}
