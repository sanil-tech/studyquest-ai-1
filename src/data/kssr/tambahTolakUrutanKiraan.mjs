export const COUNT_BEAT_MS=520;
export const DEMO_COUNT_LEAD_MS=560;
const group=(length,row,start=0,value=1,prefix="g")=>Array.from({length},(_,i)=>({
  id:prefix+row+"-"+i,number:start+(i+1)*value,
}));
export function teachingCountSequence(visual){
  const {kind,values:v}=visual;
  if(kind==="groups")return v.flatMap((n,i)=>group(n,i));
  if(kind==="places")return v.flatMap((n,i)=>{
    const tens=Math.floor(n%100/10), hundreds=n-n%100;
    return [...group(tens,i,hundreds,10,"t"),...group(n%10,i,hundreds+tens*10,1,"s")];
  });
  if(kind==="line")return v.map((n,i)=>({id:"n"+i,number:n}));
  if(kind==="equation"||kind==="equation-prompt")return [v[0],v[2],v[3]].flatMap((n,i)=>
    typeof n==="number"?[{id:"e"+(i===2?4:i*2),number:n}]:[]);
  if(kind==="repeat"){
    const numbers=v.slice(1);
    return [...numbers.map((n,i)=>({id:"r"+i,number:n})),{id:"r-result",number:numbers.reduce((a,b)=>v[0]==="+"?a+b:a-b)}];
  }
  return [];
}

export function demonstrationCountSequence(step){
  if(!step.groups||!/(?:bilang|hasil|jawapannya|menjadi|bersamaan)/iu.test(step.lead)||
    step.layout==="pencilGather")return [];
  const together=step.groups.flatMap((row,index)=>row.tokens.map((token,pos)=>({token,index,pos})));
  let selected=together;
  let tally=0;
  let current=-1;
  const carryAcross=step.groups.length>1&&step.groups.every(row=>!/diambil|pasangan|dalam pek/iu.test(row.label))&&
    (/puluh|ikat|batang longgar|^sekarang giliran adam/iu.test(step.lead)||step.layout==="pencilSpread");
  if(step.unpaired)selected=together.filter(({index,pos})=>index===0&&pos>=step.pairs);
  else if(/yang masih tinggal|baki/iu.test(step.lead))selected=together.filter(({index})=>!/diambil|dalam bekas|di atas piring/iu.test(step.groups[index].label));
  else if(/sambung bilang/iu.test(step.lead)&&step.groups[0]?.parts){
    tally=step.groups[0].parts[0];
    current=0;
    selected=together.filter(({index,pos})=>index===0&&pos>=tally);
  }else if(/sambung bilang/iu.test(step.lead)&&step.groups[0]?.tokens.every(t=>t.value===10)){
    tally=step.groups[0].total;
    current=1;
    selected=together.filter(({index})=>index===1);
  }
  return selected.map(({token,index})=>{
    if(current!==-1&&current!==index&&!carryAcross)tally=0;
    current=index;
    tally+=token.value;
    return {id:token.id,number:tally};
  });
}
