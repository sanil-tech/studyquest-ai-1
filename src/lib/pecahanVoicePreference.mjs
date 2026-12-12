// A browser-local preference scoped to the active pupil, not the guardian account.
const settingKey=(id)=>`studyquest.pecahan.suara-suku.${id}`;
export function readPecahanVoice(studentId, storage) {
  try { return (storage ?? globalThis.localStorage)?.getItem(settingKey(studentId)) !== "off"; }
  catch { return true; }
}
export function savePecahanVoice(studentId, enabled, storage) {
  try { (storage ?? globalThis.localStorage)?.setItem(settingKey(studentId), enabled ? "on" : "off"); }
  catch { /* Still honour the in-session setting. */ }
}

export function startPecahanNarration({node, artwork, scope, onBlocked, retryOnGesture=false}) {
  let active=true, waiting=false, inFlight=false, started=false;
  function hideRetry() {
    scope?.removeEventListener("pointerup", retry);
    scope?.removeEventListener("keydown", retry);
  }
  function playbackStarted() {
    inFlight=false;
    started=true;
    hideRetry();
    waiting=false;
  }
  function reportBlocked(error) {
    if (!active || started) return;
    inFlight=false;
    onBlocked();
    if (retryOnGesture && error?.name==="NotAllowedError" && !waiting && !started) {
      waiting=true;
      scope?.addEventListener("pointerup", retry);
      scope?.addEventListener("keydown", retry);
    }
  }
  function tryPlay() {
    if (!active || inFlight || started) return;
    inFlight=true;
    try {
      Promise.resolve(node.play()).then(playbackStarted, reportBlocked);
    } catch (error) { reportBlocked(error); }
  }
  function retry(event) {
    if (!active || !waiting || event.isTrusted===false) return;
    // Do not launch an outgoing clip when a pupil uses a navigation or audio button.
    if (event.target?.closest?.('button,a,input,select,textarea,[role="button"]')) return;
    if (event.type==="keydown" && (event.repeat || !["Enter"," "].includes(event.key))) return;
    if (artwork && !artwork.complete) return;
    tryPlay();
  }
  node.addEventListener?.("playing",playbackStarted);
  if (artwork && !artwork.complete) {
    artwork.addEventListener("load",tryPlay,{once:true});
    artwork.addEventListener("error",tryPlay,{once:true});
  } else tryPlay();
  return ()=>{
    active=false;
    hideRetry();
    node.removeEventListener?.("playing",playbackStarted);
    artwork?.removeEventListener("load",tryPlay);
    artwork?.removeEventListener("error",tryPlay);
    node.pause();
  };
}
