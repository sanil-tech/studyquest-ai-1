// Canonical practice data for transfer, review and grading; does not publish or award TP.
import {makeNumberTask} from "./numberBatchReview.mjs";
import {makeHundredQuestions} from "./kenaliHundred.mjs";
import {makePlacePack} from "./placeValueMission.mjs";
import {buildBandingDraft,readBandingPlan} from "./lebihKurang.mjs";
import {patternCore,patternBonus} from "./polaNomborDraft.mjs";
import {ANGGARAN_QUESTIONS} from "./kenaliAnggaranLearning.mjs";
import {practiceQuestions} from "./numberCuratedQuestions.mjs";

export function reviewedNumberBank(mission, inputs={}){
 const data=inputs.batch?.[mission];
 let questions;
 switch(mission){
  case "compare": case "round": questions=practiceQuestions(mission);break;
  case "write":case "combine":
   questions=data?.items?.map((item,i)=>({...makeNumberTask(mission,item,i),model:item}));break;
  case "hundred":questions=inputs.hundred&&makeHundredQuestions(inputs.hundred);break;
  case "place":questions=inputs.place&&makePlacePack(inputs.place)?.questionSets?.flat();break;
  case "more":{
   const draft=readBandingPlan(inputs.more)&&buildBandingDraft(inputs.more);
   questions=(Array.isArray(draft)?draft:draft?.blocks)?.[5]?.content?.questions;
   break;
  }
  case "order":questions=inputs.order;break;
  case "pattern":questions=[...patternCore,...patternBonus];break;
  case "estimate":questions=ANGGARAN_QUESTIONS;break;
  default:return null;
 }
 if(!Array.isArray(questions)||questions.length!==10)return null;
 const bank=questions.map((q,i)=>{
   if(!q||typeof q!=="object"||q.options&&!Array.isArray(q.options)||q.choices&&!Array.isArray(q.choices))return null;
   const format=Array.isArray(q.answer)?"sequence":q.choices||q.options?"choice":"written";
   const visibleOptions=(q.choices??q.options??[]).map(String);
   const correct=Array.isArray(q.answer)?q.answer.map(String):String(q.answer??visibleOptions[q.correctIndex??q.correct]??"");
   if(!correct.length||format==="choice"&&(!visibleOptions.includes(correct)||new Set(visibleOptions).size!==visibleOptions.length)||
      format==="sequence"&&(correct.some(x=>!visibleOptions.includes(x))||new Set(correct).size!==correct.length))return null;
   const prompt=q.stem??q.prompt??q.instruction;
   if(typeof prompt!=="string"||!prompt.trim())return null;
   return {index:i,round:i<5?"core":"bonus",id:q.id??mission+"-"+(i+1),format,prompt,visibleOptions,correct,presentation:q};
 });
 return bank.every(Boolean)?bank:null;
}
