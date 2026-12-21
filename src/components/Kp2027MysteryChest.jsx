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

export function Kp2027MysteryChest({name,variant,storySrc,onOpened,children}){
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
