import React,{useEffect,useRef,useState} from "react";
import {Star,Moon} from "lucide-react";

export function Kp2027MysteryChest({name,variant,onOpened,children}){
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
   const timer=window.setTimeout(done,700);
   return ()=>window.clearTimeout(timer);
 },[state]);
 const Aina=variant==="star";
 const Mark=Aina?Star:Moon;
 return <div data-sq-chest={state} className="mx-auto max-w-sm">
   <div className="relative isolate px-1 pt-12 [perspective:700px] motion-reduce:pt-3">
     <div aria-hidden="true" className="pointer-events-none absolute inset-x-6 bottom-0 h-8 rounded-[50%] bg-stone-900/25 blur-md"/>
     <div className={"relative rounded-2xl border-4 border-amber-800 p-1.5 shadow-lg "+(Aina?"bg-gradient-to-b from-amber-700 to-amber-950":"bg-gradient-to-b from-teal-600 to-teal-950")}>
       <div className="grid min-h-28 items-center rounded-lg border-4 border-amber-500 bg-[#482a27] shadow-inner">
         {state==="open"?children:<div aria-hidden="true" className="min-h-24"/>}
       </div>
       <div aria-hidden="true" className="mx-auto mt-1 h-2 w-12 rounded-full bg-gradient-to-b from-yellow-200 to-amber-700"/>
     </div>
     {state!=="open"&&<button type="button" data-sq-closed-box disabled={state!=="closed"}
       aria-label={"Buka bekas "+name}
       className={"absolute inset-x-1 bottom-1 z-10 grid h-[calc(100%-3rem)] min-h-24 origin-top place-content-center justify-items-center rounded-2xl border-4 border-amber-600 text-amber-50 shadow-lg transition-transform duration-500 ease-out focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-teal-800 motion-reduce:h-[calc(100%-0.75rem)] motion-reduce:transition-none "+(Aina?"bg-gradient-to-b from-amber-600 via-orange-800 to-amber-950 ":"bg-gradient-to-b from-teal-600 via-teal-800 to-teal-950 ")+(state==="opening"?"[transform:rotateX(108deg)]":"")}
       onClick={open} onTransitionEnd={e=>{if(e.target===e.currentTarget&&e.propertyName==="transform")done();}}>
       <Mark size={35} fill="#f9ce69" className="mb-1 text-amber-300 drop-shadow" aria-hidden="true"/>
       <span className="font-extrabold drop-shadow">Buka bekas {name}</span>
     </button>}
     {state==="open"&&<div aria-hidden="true" className={"absolute inset-x-2 top-6 -z-10 h-16 rounded-t-2xl border-4 border-amber-700 bg-gradient-to-b motion-reduce:top-0 "+(Aina?"from-amber-700 to-amber-950":"from-teal-600 to-teal-950")}/>}
   </div>
 </div>;
}
