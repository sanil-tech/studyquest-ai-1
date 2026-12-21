import React,{useEffect,useId,useRef,useState} from "react";

// Coordinates refer to the original 1672 × 941 illustration shared with Misi.
// The closed state is a crop of that exact image; the lid and front reuse its pixels.
const crops={
 star:{x:463,y:588,w:328,h:250,
  lid:"M490 711 Q486 671 507 650 L548 625 L681 610 Q726 607 746 632 Q765 655 768 702 L686 721 L531 736 Z",
  front:"M491 717 L531 736 L685 721 L766 704 L767 788 L697 807 L559 823 L492 794 Z",
  inner:"from-[#4e2523] to-[#a65840]",body:"from-orange-800 via-amber-950 to-stone-950"},
 moon:{x:861,y:588,w:337,h:250,
  lid:"M893 715 Q895 655 931 626 Q954 611 993 615 L1116 620 Q1156 622 1167 651 Q1175 675 1170 713 L1125 735 L932 723 Z",
  front:"M897 715 L932 723 L1125 735 L1170 713 L1168 794 L1131 817 L932 808 L897 799 Z",
  inner:"from-[#193633] to-[#427268]",body:"from-teal-700 via-teal-950 to-stone-950"},
};

function StoryCrop({src,crop,segment,className=""}){
 const id=useId();
 return <svg aria-hidden="true" focusable="false" viewBox={[crop.x,crop.y,crop.w,crop.h].join(" ")}
   className={"block w-full "+className}>
   {segment&&<defs><clipPath id={id}><path d={crop[segment]}/></clipPath></defs>}
   <image href={src} width={1672} height={941} clipPath={segment?"url(#"+id+")":undefined}/>
 </svg>;
}

export function Kp2027MysteryChest(props){
 return props.emptyShotSrc?<CinematicChest {...props}/>:<StoryCountingChest {...props}/>;
}

function CinematicChest({name,variant,storySrc,emptyShotSrc,onOpened,openingDisabled=false,children}){
 const isAdam=variant==="moon";
 const [state,setState]=useState("closed");
 const [loaded,setLoaded]=useState(false);
 const [failed,setFailed]=useState(false);
 const started=useRef(false);
 const opened=useRef(onOpened);
 opened.current=onOpened;
 const crop=crops[variant];
 function finish(){setState(prev=>prev==="opening"?"open":prev);}
 function open(){
  if(started.current)return;
  started.current=true;
  setState(window.matchMedia("(prefers-reduced-motion: reduce)").matches||failed?"open":"opening");
 }
 useEffect(()=>{
  if(state==="open"){opened.current();return;}
  if(state!=="opening")return;
  const duration=window.setTimeout(finish,1450);
  return ()=>window.clearTimeout(duration);
 },[state]);
 return <div data-sq-chest={state} data-sq-story-variant={variant} className="mx-auto w-full max-w-lg">
  <style>{`
   .sq-aina-shot{aspect-ratio: 4/3}
   .sq-aina-shot .sq-aina-closeup{transform-origin:52% 59%}
   .sq-aina-shot[data-phase="closed"] .sq-aina-closeup{visibility:hidden}
   .sq-aina-shot[data-phase="open"] .sq-aina-closeup{transform:scale(var(--sq-shot-zoom,1.22))}
   .sq-aina-shot[data-phase="opening"] .sq-aina-closeup{animation:sqAinaPushIn 1.28s ease-out both}
   .sq-aina-shot[data-phase="opening"] .sq-aina-wide{animation:sqAinaWideOut 1.28s ease-in-out both}
   .sq-aina-shot[data-phase="opening"] .sq-aina-lid{animation:sqAinaLift 1.28s ease-in-out both;transform-origin:51% 24%}
   @keyframes sqAinaPushIn{
    0%,25%{opacity:0;transform:scale(1)}
    55%{opacity:1;transform:scale(1.12)}
    100%{opacity:1;transform:scale(var(--sq-shot-zoom,1.22))}
   }
   @keyframes sqAinaWideOut{
    0%,24%{opacity:1;transform:scale(1)}
    55%,100%{opacity:0;transform:scale(1.16)}
   }
   @keyframes sqAinaLift{
    0%,8%{opacity:1;transform:perspective(500px) rotateX(0deg)}
    32%{opacity:.92;transform:perspective(500px) translateY(-12%) rotateX(38deg)}
    52%,100%{opacity:0;transform:perspective(500px) translateY(-23%) rotateX(55deg)}
   }
   .sq-adam-count{position:absolute;z-index:25;left:12%;right:17%;top:50%;height:24%}
   @media(prefers-reduced-motion:reduce){
    .sq-aina-shot .sq-aina-closeup,.sq-aina-shot .sq-aina-wide,.sq-aina-shot .sq-aina-lid{animation:none!important;transition:none!important;transform:none!important}
    .sq-aina-shot[data-chest="moon"][data-phase="open"] .sq-aina-closeup{transform:scale(var(--sq-shot-zoom,1.22))!important}
   }
  `}</style>
  <div data-phase={state} data-chest={variant} style={isAdam?{"--sq-shot-zoom":1.64}:undefined} aria-busy={state==="opening"} className="sq-aina-shot relative isolate overflow-hidden rounded-2xl border border-amber-700 bg-amber-950">
   {!failed&&<img data-sq-empty-chest={state==="open"&&!isAdam?"true":undefined} data-sq-open-adam={state==="open"&&isAdam?"true":undefined} src={emptyShotSrc}
     alt={state==="open"?(isAdam?"Peti bulan Adam terbuka.":"Peti bintang Aina terbuka. Bahagian dalamnya kosong, tanpa sebiji guli pun."):""}
     aria-hidden={state!=="open"} width={1448} height={1086}
     className="sq-aina-closeup absolute inset-0 z-10 block h-full w-full object-cover"
     onLoad={()=>setLoaded(true)} onError={()=>{setFailed(true);if(state==="opening")finish();}}
     onAnimationEnd={e=>{if(e.target===e.currentTarget&&e.animationName==="sqAinaPushIn")finish();}}/>}
   {state!=="open"&&<div aria-hidden="true" className="sq-aina-wide absolute inset-0 z-20">
    <StoryCrop src={storySrc} crop={crop} className="h-full"/>
   </div>}
   {state==="opening"&&<div aria-hidden="true" className="sq-aina-lid pointer-events-none absolute inset-0 z-30">
    <StoryCrop src={storySrc} crop={crop} segment="lid" className="h-full"/>
   </div>}
   {state==="closed"&&<svg data-sq-lid-cue viewBox={[crop.x,crop.y,crop.w,crop.h].join(" ")}
     aria-hidden="true" focusable="false" className="pointer-events-none absolute inset-0 z-30 h-full w-full">
     <path d={crop.lid} fill="none" stroke="#422006" strokeWidth="7" vectorEffect="non-scaling-stroke" strokeLinejoin="round"/>
     <path d={crop.lid} fill="#fef3c7" fillOpacity=".13" stroke="#fef3c7" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinejoin="round"/>
   </svg>}
   {state==="closed"&&<button type="button" data-sq-closed-box aria-label={"Buka bekas "+name}
     className="absolute inset-0 z-40 rounded-2xl focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-white disabled:cursor-wait"
     disabled={openingDisabled||(!loaded&&!failed)} onClick={open}><span className="absolute bottom-2 left-1/2 grid min-h-9 min-w-[152px] -translate-x-1/2 place-items-center whitespace-nowrap rounded-lg bg-teal-900 px-3 py-2 text-sm font-extrabold text-white">Buka bekas {name}</span></button>}
   {state==="open"&&isAdam&&!failed&&<div className="sq-adam-count" data-sq-adam-count>{children}</div>}
   {state==="open"&&failed&&<p role="status" className={"absolute inset-x-0 top-0 grid place-items-center p-4 text-center font-semibold text-white"+(isAdam?"":" bottom-0")}>{isAdam?"Gambar peti tidak dapat dimuatkan. Kamu masih boleh kira guli di bawah.":"Gambar peti tidak dapat dimuatkan. Bekas Aina kosong."}</p>}
  </div>
  {state==="open"&&isAdam&&failed&&<div className="mt-2 h-28 rounded-xl bg-teal-900 p-2">{children}</div>}
 </div>;
}

function StoryCountingChest({name,variant,storySrc,onOpened,children}){
 const [state,setState]=useState("closed");
 const latest=useRef(onOpened);
 latest.current=onOpened;
 const began=useRef(false);
 function open(){
   if(began.current)return;
   began.current=true;
   setState(window.matchMedia("(prefers-reduced-motion: reduce)").matches?"open":"opening");
 }
 function done(){setState(value=>value==="opening"?"open":value);}
 useEffect(()=>{
   if(state==="open")latest.current();
   if(state!=="opening")return;
   const timer=window.setTimeout(done,720);
   return ()=>window.clearTimeout(timer);
 },[state]);
 const crop=crops[variant];
 return <div data-sq-chest={state} data-sq-story-variant={variant} className="mx-auto w-full max-w-sm">
   <div className="relative isolate" style={{perspective:750}}>
     <div className={"relative mb-1 rounded-2xl border-2 border-amber-700 p-1.5 pt-[24%] shadow-md bg-gradient-to-b "+crop.body}>
       <div className={"relative z-10 mx-1 grid min-h-28 items-center rounded-lg border-2 border-amber-400/80 bg-gradient-to-b shadow-inner "+crop.inner}>
         {state==="open"?children:<div aria-hidden="true" className="min-h-24"/>}
       </div>
       <div aria-hidden="true" className="relative mt-1 h-14 overflow-hidden rounded-b-xl">
         <StoryCrop src={storySrc} crop={crop} segment="front" className="absolute inset-x-0 bottom-[-8%]"/>
       </div>
       <div aria-hidden="true" data-sq-story-lid
         className={"pointer-events-none absolute inset-x-0 top-0 origin-top transition-transform duration-500 ease-out motion-reduce:transition-none "+
           (state==="closed"?"z-20":state==="opening"?"z-20 [transform:rotateX(-110deg)]":"z-0 [transform:translateY(11%)_scaleY(.96)]")}
         onTransitionEnd={e=>{if(e.target===e.currentTarget&&e.propertyName==="transform")done();}}>
         <StoryCrop src={storySrc} crop={crop} segment="lid"/>
       </div>
     </div>
     {state==="closed"&&<button type="button" data-sq-closed-box aria-label={"Buka bekas "+name}
       className="absolute inset-0 z-30 block overflow-hidden rounded-2xl border border-amber-700 bg-amber-50 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal-800"
       onClick={open}>
       <StoryCrop src={storySrc} crop={crop} className="absolute inset-0 h-full w-full"/>
       <span className="absolute bottom-2 left-1/2 -translate-x-1/2 grid min-h-9 min-w-[152px] place-items-center whitespace-nowrap rounded-lg bg-teal-900 px-3 py-2 text-sm font-extrabold leading-none text-white">Buka bekas {name}</span>
     </button>}
   </div>
 </div>;
}
