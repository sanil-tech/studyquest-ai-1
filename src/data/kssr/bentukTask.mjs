export const emptyBentukTask=()=>({picked:[],placed:{},held:null,wrong:false,done:false});
export const isCreativeBentuk=t=>t.mode==="creative-model-3d"||t.mode==="creative-pattern-2d";
const compare=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const sameBag=(a,b)=>compare([...a].sort(),[...b].sort());
export const validBentukPair=(task,picked)=>task.completion.acceptedPairs.some(pair=>task.completion.orderIndependent?sameBag(pair,picked):compare(pair,picked));
// Keep completed unique choices off the next step; recipes and free creation can reuse shapes.
export function bentukChoiceIndices(task,state){
 return task.items.flatMap((item,i)=>{
  if(isCreativeBentuk(task)||!state.picked.includes(item))return [i];
  if(task.mode==="accepted-pairs")return [];
  return (task.tapOrder??[]).filter(x=>x===item).length>state.picked.filter(x=>x===item).length?[i]:[];
 });
}
const approvedPraise=/^(Bagus|Syabas|Betul|Wah)[!. ,]/i;
export const bentukCorrectFeedback=text=>approvedPraise.test(text??"")?text:"Betul! "+text;
export function bentukTaskReducer(task,state,action){
 if(state.done&&action.type!=="reset")return state;
 if(action.type==="reset")return emptyBentukTask();
 if(isCreativeBentuk(task)){
  if(action.type==="pick"&&task.items.includes(action.value))return {...state,held:action.value,wrong:false};
  if(action.type==="place"&&state.held&&Number.isInteger(action.value)&&action.value>=0&&action.value<task.completion.maxPlaced&&!state.placed[action.value])return {...state,placed:{...state.placed,[action.value]:state.held},held:null};
  if(action.type==="remove"&&state.placed[action.value]){const placed={...state.placed};delete placed[action.value];return {...state,placed};}
  if(action.type==="finish"&&Object.keys(state.placed).length>=task.completion.minPlaced)return {...state,done:true};
  return state;
 }
 if(action.type!=="pick"||!task.items.includes(action.value))return state;
 const x=action.value;
 if(task.mode==="accepted-pairs"){
  if(state.picked.includes(x))return {...state,wrong:true};
  const picked=[...state.picked,x];
  if(picked.length<2)return {...state,picked,wrong:false};
  if(validBentukPair(task,picked))return {...state,picked,done:true,wrong:false};
  return {...state,picked:[],wrong:true};
 }
 const order=task.tapOrder, i=state.picked.length;
 const unordered=task.tapMode==="unordered"||task.tapMode==="first-then-unordered"&&i>0;
 const valid=unordered?order.filter(v=>v===x).length>state.picked.filter(v=>v===x).length:order[i]===x;
 if(!valid)return {...state,wrong:true};
 return {...state,picked:[...state.picked,x],wrong:false,done:i+1===order.length};
}
