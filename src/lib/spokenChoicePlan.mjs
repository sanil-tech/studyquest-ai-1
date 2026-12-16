import masterIndex from "../data/kssr/bab5ChoiceMasterIndex.json" with {type:"json"};

export function spokenChoicePlan(clips,prefix,choices,stemKey=prefix+"-stem"){
 if(!prefix||!Array.isArray(choices)||choices.length<2)return null;
 const steps=[{key:stemKey,option:null},...choices.map((_,option)=>({key:prefix+"-pilihan-"+option,option}))];
 if(!steps.every(s=>typeof clips?.[s.key]==="string"&&clips[s.key]))return null;
 return steps.map(s=>({...s,url:clips[s.key]}));
}
// A draf can safely replay unchanged options while a revised stem awaits matching audio.
export function spokenOptionsOnlyPlan(clips,prefix,choices){
 if(!prefix||!Array.isArray(choices)||choices.length<2)return null;
 const steps=choices.map((_,option)=>({key:prefix+"-pilihan-"+option,option}));
 return steps.every(s=>typeof clips?.[s.key]==="string"&&clips[s.key])?steps.map(s=>({...s,url:clips[s.key]})):null;
}
// Only replace playback when every original part URL and visible label matches
// the verified master. Never match on lesson / question IDs alone.
export function spokenChoiceMaster(plan,choices){
 if(!Array.isArray(plan)||!Array.isArray(choices)||plan.length!==choices.length+1)return null;
 const take=masterIndex[plan.map(step=>step.url).join("|")];
 const numbers=["sifar","satu","dua","tiga","empat","lima","enam","tujuh","lapan","sembilan","sepuluh","sebelas","dua belas"];
 const label=value=>String(value).replace(/\b(?:1[0-2]|[0-9])\b/gu,d=>numbers[Number(d)]).trim().replace(/[.!?]+$/u,"").replace(/\s+/gu," ").toLocaleLowerCase("ms-MY");
 return take&&take.labels.every((value,index)=>label(value)===label(choices[index]))?take:null;
}
export function spokenChoiceMasterOption(take,time,playing){
 if(!playing||!take||!Number.isFinite(time))return null;
 const i=take.windows.findIndex(([start,end])=>start<=time&&time<end);
 return i<0?null:i;
}
export function spokenChoiceState(current,event,stepCount){
 if(event.step!==current.step)return current;
 if(event.status==="ended"&&current.step+1<stepCount)return {step:current.step+1,status:"loading"};
 return {step:current.step,status:event.status};
}
