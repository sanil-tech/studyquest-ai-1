import React, {useEffect, useRef, useState} from "react";

export function Kp2027MissionStory({src}) {
  const picture=useRef(null);
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    const image=picture.current;
    if(image?.complete&&image.naturalWidth>0&&!image.hasAttribute("data-error-image"))setReady(true);
  },[]);
  return <figure className="relative mx-auto block w-full max-w-xl overflow-hidden rounded-2xl bg-teal-50" data-kp-mission-story>
    <style>{`
      @keyframes kp-mission-marble-glow {
        0%, 100% { opacity: 0; transform: translate(-50%, -50%) scale(.91); }
        36%, 60% { opacity: .82; transform: translate(-50%, -50%) scale(1); }
      }
      .kp-mission-marble-cue { opacity: 0; transform: translate(-50%, -50%); }
      @media (prefers-reduced-motion: no-preference) {
        .kp-mission-marble-cue { animation: kp-mission-marble-glow 1.35s ease-out .22s 1 both; }
      }
    `}</style>
    <img ref={picture} src={src} width={1376} height={768}
      alt="Aina dan Adam bermain guli." className="block w-full"
      onLoad={e=>{if(e.currentTarget.naturalWidth>0&&!e.currentTarget.hasAttribute("data-error-image"))setReady(true);}}
      onError={()=>setReady(false)}/>
    {ready&&<span aria-hidden="true" data-kp-marble-cue className="kp-mission-marble-cue pointer-events-none absolute left-[51.5%] top-[83%] h-[20%] w-[22%] rounded-[50%]"
      style={{background:"radial-gradient(ellipse, transparent 45%, rgba(255,245,175,.32) 63%, rgba(255,233,133,.53) 71%, transparent 77%)"}}/>}
  </figure>;
}
