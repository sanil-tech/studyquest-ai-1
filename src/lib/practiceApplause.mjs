export function playBeforeNarration(audio, onDone, clock=globalThis) {
  if (!audio) { onDone?.(); return ()=>{}; }
  let settled=false,timer;
  const clear=()=>{
    if(settled)return false;
    settled=true;
    clock.clearTimeout(timer);
    audio.removeEventListener("ended",finish);
    audio.removeEventListener("error",finish);
    return true;
  };
  function finish(){
    if(!clear())return;
    if(!audio.ended)audio.pause();
    onDone?.();
  }
  audio.addEventListener("ended",finish,{once:true});
  audio.addEventListener("error",finish,{once:true});
  timer=clock.setTimeout(finish,2400);
  try{
    audio.currentTime=0;
    audio.volume=.7;
    Promise.resolve(audio.play()).catch(finish);
  }catch{finish();}
  return ()=>{if(clear())audio.pause();};
}
