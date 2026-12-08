export const TEN_FEEDBACK_PAUSE_MS = 950;

// Give each count one uninterrupted utterance. Release when media fails or stalls.
export function holdTenCountAudio(audio, release, {delay=6500, setTimer=setTimeout, clearTimer=clearTimeout}={}) {
  let timer, active=true;
  function cancel() {
    if(!active) return;
    active=false;
    audio.removeEventListener("ended", finish);
    audio.removeEventListener("error", finish);
    clearTimer(timer);
  }
  function finish() {
    if(!active) return;
    cancel();
    release();
  }
  audio.addEventListener("ended",finish);
  audio.addEventListener("error",finish);
  timer=setTimer(finish,delay);
  return cancel;
}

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

