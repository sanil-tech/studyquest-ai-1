export function spokenChoicePlan(clips,prefix,choices,stemKey=prefix+"-stem"){
 if(!prefix||!Array.isArray(choices)||choices.length<2)return null;
 const steps=[{key:stemKey,option:null},...choices.map((_,option)=>({key:prefix+"-pilihan-"+option,option}))];
 if(!steps.every(s=>typeof clips?.[s.key]==="string"&&clips[s.key]))return null;
 return steps.map(s=>({...s,url:clips[s.key]}));
}
export function spokenChoiceState(current,event,stepCount){
 if(event.step!==current.step)return current;
 if(event.status==="ended"&&current.step+1<stepCount)return {step:current.step+1,status:"loading"};
 return {step:current.step,status:event.status};
}
