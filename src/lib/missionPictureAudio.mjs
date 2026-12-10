// Complete and decode every required illustration, then leave a frame for it to paint.
export function afterMissionPicturesPaint(pictures, play, {
  frame=requestAnimationFrame, cancelFrame=cancelAnimationFrame, doc=document,
}={}) {
  if (!pictures.length || !pictures.every(img=>img?.complete && img.naturalWidth>0)) return;
  let cancelled=false, ready=false, pending=null;
  function queue() {
    if(cancelled||!ready||doc.hidden||pending!==null)return;
    pending=frame(()=>{
      pending=frame(()=>{
        pending=null;
        if(cancelled||doc.hidden)return;
        doc.removeEventListener("visibilitychange",queue);
        play();
      });
    });
  }
  doc.addEventListener("visibilitychange",queue);
  Promise.all(pictures.map(img=>typeof img.decode==="function"?img.decode():undefined))
    .then(()=>{ready=true;queue()})
    .catch(()=>doc.removeEventListener("visibilitychange",queue));
  return ()=>{
    cancelled=true;
    doc.removeEventListener("visibilitychange",queue);
    if(pending!==null)cancelFrame(pending);
  };
}
