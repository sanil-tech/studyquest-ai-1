import React,{lazy,Suspense} from "react";
import ShapeMark from "./BentukShapeMark";
import {bentukSolidToken} from "@/data/kssr/bentukSolidTokens.mjs";

const SolidModel=lazy(()=>import("./BentukSolidModel"));
export default function BentukSolidMark({token,label,size=116,tone=0,bottomView=false,showBase=false,turnSignal,focusPart=null,alternateView=false}){
 const model=bentukSolidToken(token);
 if(!model)return <ShapeMark token={token} label={label} width={size} tone={tone}/>;
 const fallback=<ShapeMark token={showBase?model.kind+"@tapak":focusPart?model.kind+"@"+focusPart:token} label={label} width={size} tone={tone}/>;
 return <Suspense fallback={fallback}>
  <SolidModel label={label} kind={model.kind} size={size} tone={tone} alternateView={alternateView||model.alternateView} focusPart={focusPart}
   bottomView={bottomView} showBase={showBase} turnSignal={turnSignal}/>
 </Suspense>;
}
