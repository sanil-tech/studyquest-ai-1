// Wait for voice and applause, including audio that has started buffering.
export function waitForRewardSound({busy, play, time=Date.now, timer=setTimeout, clear=clearTimeout, quietFor=500, maxWait=28000, tick=80}) {
  const start=time();
  let quietSince=null, pending, cancelled=false;
  function check(){
    if(cancelled||time()-start>=maxWait)return;
    if(busy())quietSince=null;
    else {
      quietSince??=time();
      if(time()-quietSince>=quietFor){play();return;}
    }
    pending=timer(check,tick);
  }
  pending=timer(check,tick);
  return ()=>{cancelled=true;clear(pending);};
}
