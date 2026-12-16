export const guidedMission="ciri-bentuk-2d";
export const guidedQuestionIds={practice:"ciri-bentuk-2d:cuba-2",transfer:"ciri-bentuk-2d:pengukuhan-1"};
export const guidedVersion="bucu-rotasi-v2";
// Coordinates share ShapeMark's 74 × 74 viewBox and triangle path.
export const triangleVertices=[[36,11],[10,63],[62,63]];
export const triangleZones=[
 ...triangleVertices.map(([x,y],i)=>({id:"p"+i,x,y,choice:["Bucu atas","Bucu kiri bawah","Bucu kanan bawah"][i],label:["Tempat di atas","Tempat di kiri bawah","Tempat di kanan bawah"][i]})),
 {id:"s0",x:23,y:37,label:"Tempat di kiri"},
 {id:"s1",x:49,y:37,label:"Tempat di kanan"},
 {id:"s2",x:36,y:63,label:"Tempat di bawah"},
 {id:"m0",x:36,y:47,label:"Tempat di tengah"},
];
// Preview-only evidence. A valid tap is progress, never a task-level success.
export function emptyGuidedEvidence(){
 return {practice:{run:1,taps:0,hintSeen:false,completed:false},transfer:{responses:0,hintSeen:false,firstResponse:null,solved:false}};
}
export function recordGuidedEvent(state,event){
 const {activity,type}=event;
 const emit=(value,records)=>({state:{...state,[activity]:value},records:records.map(r=>({
  activity,questionId:guidedQuestionIds[activity],version:guidedVersion,...r
 }))});
 if(activity==="practice"){
  const current=state.practice;
  if(current.completed)return {state,records:[]};
  if(type==="reset"&&current.taps>0){
   return emit({...current,taps:0,run:current.run+1},[
    {type:"practice-reset",reason:event.reason,discardedTaps:current.taps,run:current.run,nextRun:current.run+1,hintSeen:current.hintSeen}
   ]);
  }
  if(type==="tap"){
   const next={...current,taps:current.taps+1,hintSeen:current.hintSeen||!event.valid,completed:event.valid&&event.complete};
   const records=[{type:"practice-tap",run:current.run,ordinal:next.taps,valid:event.valid,assistedBefore:current.hintSeen,hintShownAfter:!event.valid}];
   if(next.completed)records.push({type:"practice-complete",run:current.run,completedUnassisted:!next.hintSeen,completedOnFirstRun:current.run===1});
   return emit(next,records);
  }
 }
 if(activity==="transfer"&&type==="response"&&!state.transfer.solved){
  const current=state.transfer, ordinal=current.responses+1, first=ordinal===1;
  const next={responses:ordinal,hintSeen:current.hintSeen||!event.correct,
   firstResponse:current.firstResponse??{correct:event.correct,unassisted:!current.hintSeen},solved:event.correct};
  return emit(next,[{type:"transfer-response",ordinal,first,correct:event.correct,assistedBefore:current.hintSeen,hintShownAfter:!event.correct}]);
 }
 return {state,records:[]};
}
export const guidedVisualLedger=[
 {id:"teroka-1:fokus",type:"FOKUS",target:"bucu-atas",phrase:"Sentuh tempat dua sisi lurus segi tiga bertemu. Itulah bucu.",windows:[[.24,3.43],[3.94,4.76]],initial:"Tiada tanda",final:"Satu bucu ditunjuk, kemudian rajah neutral",purpose:"Kaitkan bucu dengan pertemuan dua sisi",manual:"Lihat satu bucu",reveal:"demonstrasi sahaja"},
 {id:"teroka-1:kira",type:"PERUBAHAN",target:"p0,p1,p2",phrase:"Kira tiga bucu satu demi satu.",windows:[[5.53,6.59],[7,8.29]],initial:"Tiada titik dikira",final:"Tiga tanda selepas sentuhan sah yang berbeza",purpose:"Kira setiap bucu sekali",manual:"Sentuh bucu satu demi satu; papan kekunci tersedia",reveal:"tambah tanda hanya apabila disentuh, bukan ikut masa rakaman"},
 {id:"teroka-1:fakta",type:"FAKTA",target:"p0,p1,p2",phrase:null,windows:[],initial:"Fakta visual belum ditanda",final:"Tiga titik bernombor dan rumusan",purpose:"Semak bilangan bucu melalui rajah",manual:"Sentuh tiga bucu",reveal:"selepas tiga sentuhan sah"},
];
