import {buildStudioDraftSpec} from "./bentukReviewedDraftAdapter.mjs";
import {validateDataTakes} from "../../lib/dataGroupedTake.mjs";
import {isCreativeBentuk} from "./bentukTask.mjs";

const units=["sifar","satu","dua","tiga","empat","lima","enam","tujuh","lapan","sembilan"];
const ordinals={1:"pertama",2:"kedua",3:"ketiga",4:"keempat",5:"kelima",6:"keenam",7:"ketujuh",8:"kelapan",9:"kesembilan",10:"kesepuluh"};
function numberBM(n){
 if(n<10)return units[n];
 if(n===10)return "sepuluh";
 if(n===11)return "sebelas";
 if(n<20)return units[n-10]+" belas";
 if(n<100)return units[Math.floor(n/10)]+" puluh"+(n%10?" "+units[n%10]:"");
 if(n===100)return "seratus";
 return String(n);
}
export function bentukSpeech(text){
 return String(text).normalize("NFC")
  .replace(/\b3D\b/gi,"tiga dimensi").replace(/\b2D\b/gi,"dua dimensi")
  .replace(/\bke-(\d+)\b/gi,(_,n)=>ordinals[n]||"ke "+numberBM(Number(n)))
  .replace(/\b\d+\b/g,n=>numberBM(Number(n)))
  .replace(/\.{2,}/g,".").replace(/\?\./g,"?").replace(/!\./g,"!")
  .replace(/\s{2,}/g," ").trim();
}
export const bentukPlacePrompt="Sentuh tempat kosong untuk letak bentuk.";
export const bentukSavePrompt="Kamu boleh susun lagi atau tekan Simpan reka bentuk.";
export const bentukPausePrompt="Pilih satu bentuk lagi.";
export const bentukRetry=task=>"Cuba lagi. "+task.hint;
export function bentukStepPrompt(task,index){
 if(!index)return task.prompt;
 if(task.mode==="accepted-pairs")return "Sekarang, pilih satu kad lagi.";
 if(isCreativeBentuk(task))return Object.keys(task.completion).length?bentukPausePrompt:"Pilih lagi.";
 return "Pilih satu lagi.";
}
export function bentukTaskAudioState(task,state,key){
 if(state.done)return {stem:key+"-betul",optionsPrefix:null};
 if(state.wrong)return {stem:key+"-cuba",optionsPrefix:null};
 if(isCreativeBentuk(task)){
  const count=Object.keys(state.placed).length;
  if(state.held)return {stem:key+"-letak",optionsPrefix:null};
  if(count>=task.completion.minPlaced)return {stem:key+"-boleh-simpan",optionsPrefix:null};
  if(count>0)return {stem:key+"-1",optionsPrefix:key+"-1"};
 }
 const step=state.picked.length;
 return {stem:key+"-"+step,optionsPrefix:key+"-"+step};
}
export function exactBentukDraftClips(scripts,records={}){
 const out={};
 for(const [slot,text] of Object.entries(scripts)){
  const r=records[slot];
  if(r?.text!==text||typeof r.url!=="string")continue;
  try {const url=new URL(r.url);if(url.protocol==="https:"&&!url.username&&!url.password)out[slot]=r.url;}catch{/* asset not ready */}
 }
 return out;
}
export function buildBentukStudioSpec(draft,visual,records={},masters={}){
 const withVisual={...draft,...Object.fromEntries(["teroka","cuba","ingat","core","bonus"].map(key=>[key,draft[key].map((entry,i)=>({...entry,visual:visual[key][i]}))]))};
 const spec=buildStudioDraftSpec(withVisual,{topicNumber:7,topic:"Bentuk",skTitle:"Bentuk 2D dan 3D",diagrams:"bentuk-v1"});
 const j=spec.story.sukuJourney, scripts={...j.scripts};
 for(const [i,t] of j.practice.entries()){
  const key="cuba-"+i;
  const stages=isCreativeBentuk(t)||t.mode==="accepted-pairs"?2:t.tapOrder.length;
  for(let step=0;step<stages;step++){
   scripts[key+"-"+step]=bentukStepPrompt(t,step);
   t.items.forEach((choice,n)=>{scripts[key+"-"+step+"-pilihan-"+n]=choice+".";});
  }
  scripts[key+"-cuba"]=bentukRetry(t);
  if(isCreativeBentuk(t)){
   scripts[key+"-letak"]=bentukPlacePrompt;
   scripts[key+"-boleh-simpan"]=bentukSavePrompt;
  }
 }
 spec.questions.forEach((q,i)=>{scripts["soalan-"+i+"-cuba"]="Cuba lagi. "+q.retry;});
 j.scripts=Object.fromEntries(Object.entries(scripts).map(([key,text])=>[key,bentukSpeech(text)]));
 j.clips=exactBentukDraftClips(j.scripts,records);
 j.groupedTakes=validateDataTakes(masters,j.scripts,["gemini_2_5_flash_tts","gemini_3_8_flash_tts"]);
 return spec;
}
