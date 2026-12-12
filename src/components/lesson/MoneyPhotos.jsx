import React,{useState} from "react";
import sen5 from "../../assets/images/wang-bnm/5sen.webp";
import sen10 from "../../assets/images/wang-bnm/10sen.webp";
import sen20 from "../../assets/images/wang-bnm/20sen.webp";
import sen50 from "../../assets/images/wang-bnm/50sen.webp";
import rm1 from "../../assets/images/wang-bnm/rm1.webp";
import rm5 from "../../assets/images/wang-bnm/rm5.webp";
import rm10 from "../../assets/images/wang-bnm/rm10.webp";

const money={
 "5sen":[sen5,"5 sen",66],"10sen":[sen10,"10 sen",70],"20sen":[sen20,"20 sen",76],"50sen":[sen50,"50 sen",84],
 RM1:[rm1,"RM1"],RM5:[rm5,"RM5"],RM10:[rm10,"RM10"]
};
export function MoneyPhoto({value,showLabel=false}){
 const key=String(value||"").replace(/\s/g,"");
 const asset=Object.hasOwn(money,key)?money[key]:null;
 const [unavailable,setUnavailable]=useState(false);
 if(!asset||unavailable) return <span role="status" className="text-sm text-slate-700">Foto tidak tersedia{asset&&showLabel?": "+asset[1]:""}.</span>;
 const [src,label,coinWidth]=asset;
 return <span className="inline-flex max-w-full min-w-0 flex-col items-center justify-center">
   <img src={src} alt={(coinWidth?"Duit syiling ":"Wang kertas ")+label}
     className="mx-auto block h-auto max-w-full object-contain" style={{width:coinWidth||180}}
     draggable={false} onError={()=>setUnavailable(true)}/>
   {showLabel&&<span aria-hidden="true" className="mt-1 text-sm font-bold">{label}</span>}
 </span>;
}
export default function MoneyPhotos({visual,showLabels=false}){
 const items=visual?.items||[];
 return <div className="flex flex-wrap items-center justify-center gap-3 rounded-xl bg-white p-2" role="group" aria-label="Foto mata wang Malaysia">
   {items.map((value,i)=><MoneyPhoto key={value+":"+i} value={value} showLabel={showLabels}/>)}
 </div>;
}
