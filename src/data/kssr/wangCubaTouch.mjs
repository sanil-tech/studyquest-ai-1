// Hands-on practice before the existing Cuba questions; no score or wallet writes.
const coins=["5 sen","10 sen","20 sen","50 sen"];
const banknotes=["RM1","RM5","RM10"];
export const WANG_CUBA_MONEY=Object.freeze([...coins,...banknotes]);
export const WANG_LEDGER_FIELDS=Object.freeze(["dapat","belanja","simpan"]);
const sort=(...pieces)=>({kind:"sort",pieces});
const move=(kind,...pieces)=>({kind,pieces});
const match=(kind,target,pieces,source=[])=>({kind,target,pieces,source});
const ledger=(field,entries={})=>({kind:"ledger",field,entries});
export const WANG_CUBA_TOUCH=Object.freeze({
 "kenali-wang":[sort("20 sen"),sort("RM5"),sort("5 sen","RM5")],
 "nilai-wang":[match("target40",40,["20 sen","10 sen","10 sen","50 sen"]),move("count","RM5","RM1"),move("count","50 sen","50 sen")],
 "tukar-wang":[
  match("exchange",20,["5 sen","10 sen","10 sen","50 sen"],["20 sen"]),
  match("exchange",1000,["RM1","RM5","RM5"],["RM10"]),
  {...match("exchange",100,["RM1","20 sen","20 sen","20 sen","20 sen","20 sen"],["50 sen","50 sen"]),showEquality:true}
 ],
 "dapat-dan-catat-wang":[move("belonging","RM1"),ledger("dapat"),ledger("belanja",{dapat:"RM5"}),{kind:"baki-simpan",entries:{dapat:"RM5",belanja:"RM1"},balance:"RM4",choices:["RM3","RM4","RM5"]},move("belonging","RM1")],
 "selesaikan":[move("prices","50 sen","20 sen"),match("payment",70,["50 sen","20 sen","10 sen"]),{...move("compare","RM5","RM1"),source:["RM5"]}]
});
export const newWangTouch=()=>({picked:null,moved:[],notice:null,done:false});
export function valueSen(value){
 if(!WANG_CUBA_MONEY.includes(value))return NaN;
 return Number(value.replace(/RM| sen/g,""))*(value.startsWith("RM")?100:1);
}
export function wangTouchTotal(spec,state){
 return state.moved.reduce((sum,i)=>sum+valueSen(spec.pieces[i]),0);
}
export function stepWangTouch(spec,state,action){
 if(!spec||state.done||!action)return state;
 if(spec.kind==="baki-simpan"){
  if(!state.balance&&action.type==="balance"&&spec.choices.includes(action.value)){
   return action.value===spec.balance?{...state,balance:action.value,notice:null}:{...state,notice:"savingsBalanceWrong"};
  }
  if(state.balance&&action.type==="field"&&WANG_LEDGER_FIELDS.includes(action.value)){
   return action.value==="simpan"?{...state,picked:action.value,notice:null,done:true}:{...state,notice:"savingsFieldWrong"};
  }
  return state;
 }
 if(spec.kind==="ledger"){
  if(action.type!=="field"||!WANG_LEDGER_FIELDS.includes(action.value))return state;
  return action.value===spec.field?{...state,picked:action.value,notice:null,done:true}:{...state,notice:"wrongLedger"};
 }
 if(spec.kind==="sort"&&action.type==="category"){
  if(state.picked===null||!["duit","kertas"].includes(action.value))return state;
  const coin=coins.includes(spec.pieces[state.picked]);
  if(coin!==(action.value==="duit"))return {...state,notice:"wrongSort"};
  const moved=[...state.moved,state.picked];
  return {picked:null,moved,notice:null,done:moved.length===spec.pieces.length};
 }
 if(action.type!=="piece"||!Number.isInteger(action.index)||action.index<0||action.index>=spec.pieces.length)return state;
 const index=action.index;
 if(spec.kind==="sort")return state.moved.includes(index)?state:{...state,picked:index,notice:null};
 const moved=state.moved.includes(index)?state.moved.filter(i=>i!==index):[...state.moved,index];
 const next={picked:null,moved,notice:null,done:false};
 if(spec.target===undefined)return {...next,done:moved.length===spec.pieces.length};
 const sum=wangTouchTotal(spec,next);
 if(sum===spec.target)return {...next,done:true};
 if(sum>spec.target||moved.length===spec.pieces.length)return {...next,notice:"wrongExchange"};
 return next;
}
export function wangPaymentQuestion(data,spec,state){
 if(spec?.kind!=="payment"||!state.done)return data;
 const chosen=new Set(state.moved);
 return {...data,show:[spec.pieces.filter((_,i)=>!chosen.has(i)),spec.pieces.filter((_,i)=>chosen.has(i))],
  labels:["Dalam dompet","Wang dibayar"]};
}
export function wangTouchCue(spec,state){
 if(spec.kind==="target40"){
  if(state.notice==="wrongExchange")return "targetTooMuch";
  if(state.done)return "target40Done";
  return state.moved.length?"total"+wangTouchTotal(spec,state):"target40";
 }
 if(spec.kind==="payment"&&state.notice==="wrongExchange")return "paymentTooMuch";
 if(state.notice)return state.notice;
 if(spec.kind==="baki-simpan")return state.done?"savingsDone":state.balance?"savingsRecord":"savingsBalance";
 if(spec.showEquality&&state.done)return state.moved.some(i=>spec.pieces[i]==="RM1")?"exchange100Note":"exchange100Coins";
 if(spec.kind==="count"&&state.moved.length){
  const sum=wangTouchTotal(spec,state);
  return "total"+(spec.pieces[0].startsWith("RM")?"RM"+(sum/100):sum);
 }
 if(state.done)return "done";
 if(spec.kind==="ledger")return "ledger"+spec.field[0].toUpperCase()+spec.field.slice(1);
 return spec.kind;
}
