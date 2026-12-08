export const TEN_FEEDBACK_PAUSE_MS = 950;

export function afterTenFeedback(audio, advance, {delay=TEN_FEEDBACK_PAUSE_MS, setTimer=setTimeout, clearTimer=clearTimeout}={}) {
  let timer, cancelled=false;
  function cancel() {
    cancelled=true;
    audio.removeEventListener("ended",onEnded);
    audio.removeEventListener("error",cancel);
    if(timer!==undefined) clearTimer(timer);
  }
  function onEnded() {
    if(cancelled || !audio.ended) return;
    audio.removeEventListener("ended",onEnded);
    timer=setTimer(()=>{
      if(cancelled) return;
      cancel();
      advance();
    },delay);
  }
  audio.addEventListener("ended",onEnded);
  audio.addEventListener("error",cancel);
  return cancel;
}

