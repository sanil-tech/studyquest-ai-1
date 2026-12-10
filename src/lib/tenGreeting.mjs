// Leave the greeting card when its audio ends, fails, or stalls. No next clip starts here.
export function waitForTenGreeting(audio, next, {delay=15000,setTimer=setTimeout,clearTimer=clearTimeout}={}) {
  let active=true,timer;
  const cancel=()=>{
    if(!active)return;
    active=false;
    audio.removeEventListener("ended",finish);
    audio.removeEventListener("error",finish);
    clearTimer(timer);
  };
  const finish=()=>{
    if(!active)return;
    cancel();
    next();
  };
  audio.addEventListener("ended",finish);
  audio.addEventListener("error",finish);
  timer=setTimer(finish,delay);
  return cancel;
}
