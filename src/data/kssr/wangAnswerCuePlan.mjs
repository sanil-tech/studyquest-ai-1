import {WANG_MISSIONS,WANG_CUBA} from "./wangTahun1.mjs";
import {spokenWang} from "./wangLedaPlan.mjs";
export const cueOption=v=>spokenWang(String(v)).replace(/[.!?]+$/,"")+".";
export const WANG_ANSWER_PLAN=WANG_MISSIONS.flatMap(m=>[["cuba",WANG_CUBA[m.id]],["core",m.core],["bonus",m.bonus]].flatMap(([round,items])=>items.flatMap((q,i)=>[
 {id:m.id+"--"+round+"-"+i+"-stem",text:spokenWang(q.ask)},
 ...q.choices.map((v,j)=>({id:m.id+"--"+round+"-"+i+"-choice-"+j,text:cueOption(v)}))
])));
