// Display order only. The original indexes remain the recording and scoring keys.
const kenaliBonus=[
 [1,0,2], // correct first
 [0,1],   // correct second
 [0,2,1], // correct third
 [1,0],   // correct first
 [0,1],   // correct second
];

export function wangQuestionPresentation(mission,slot,choices){
 const canonical=choices.map((_,i)=>i);
 const match=mission==="kenali-wang"&&/^bonus-([0-4])$/.exec(slot||"");
 const proposed=match?kenaliBonus[Number(match[1])]:null;
 const order=proposed?.length===choices.length?proposed:canonical;
 const reordered=order.some((x,i)=>x!==i);
 return {reordered,options:order.map(i=>({value:choices[i],audioSlot:slot+"-choice-"+i}))};
}

export function wangStationeryPanel(mission,slot,choice){
 if(mission!=="dapat-dan-catat-wang"||slot!=="cuba-3")return null;
 return choice==="Pensel"?0:choice==="Pelekat"?1:null;
}
