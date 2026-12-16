import React from "react";
import ShapeMark from "./BentukShapeMark";
import {triangleZones} from "@/data/kssr/bentukGuidedPilot.mjs";

export default function BentukTriangleTouch({picked,onPick,done=false,model=false}){
 return <div className="relative mx-auto aspect-square w-[min(100%,224px)]" role="group"
  aria-label="Rajah segi tiga untuk disentuh" data-guided-triangle>
  <ShapeMark token={model?"segi-tiga@bucu-atas":"segi-tiga"} label="Kad segi tiga" width="100%"/>
  {triangleZones.map(z=>{
   const number=picked.indexOf(z.choice)+1;
   return <button key={z.id} type="button" aria-label={z.label} aria-disabled={done||number>0}
    data-guided-hit={z.id} className="absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-emerald-900"
    style={{left:z.x/74*100+"%",top:z.y/74*100+"%",zIndex:z.choice?1:0}}
    onClick={()=>{if(!done&&!number)onPick(z);}}>
    {number>0&&<span data-guided-mark className="pointer-events-none grid size-6 place-items-center rounded-full border-2 border-white bg-emerald-800 text-sm font-bold text-white motion-safe:animate-[guided-marker_180ms_ease-out]">{number}</span>}
   </button>;
  })}
 </div>;
}
