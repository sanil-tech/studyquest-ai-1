import {validateDataTakes} from "../../lib/dataGroupedTake.mjs";
import storyArt from "./dataStoryArt.json" with { type: "json" };
import {buildStudioDraftSpec} from './draftStudioAdapter.mjs';
const numbers=["sifar","satu","dua","tiga","empat","lima","enam","tujuh","lapan","sembilan","sepuluh"];
const ordinal=["","pertama","kedua","ketiga","keempat","kelima","keenam","ketujuh","kelapan","kesembilan","kesepuluh"];
const spellNumbers=text=>text.replace(/\b(10|[0-9])\b/g,d=>numbers[Number(d)]);
const spokenOption=text=>spellNumbers(text.replace(/^(petak|mangga|pisang|bola|gasing|layang-layang) (10|[1-9])$/i,(_,name,n)=>name+" "+ordinal[Number(n)]));
const trimFullStop=s=>s.trim().replace(/[.!?]$/,"")+".";
const nextTask={
 "bab8-kumpul-data":[()=> "Sentuh mangga yang belum dimasukkan ke bakul.",()=> "Sentuh bola yang belum bertanda."],
 "bab8-piktograf":[()=> "Sentuh petak kosong selepas petak yang sudah diisi.",null,()=> "Sentuh satu lagi baris yang sama banyak."],
 "bab8-selesaikan":[null,n=>n===3?"Sekarang, sentuh gambar gasing pertama.":"Sentuh gambar seterusnya dari kiri."]
};
// Text-only praise for legacy success takes that already contain the exact explanation.
// Never change the authored text used to verify an existing recording.
export function dataPracticeFeedback(media, task, completed){
 if(!completed)return null;
 const feedback=task?.feedback;
 if(media?.diagrams!=="data-v1"||typeof feedback!=="string"||
    ![["bab8-piktograf","Merah dan biru masing-masing dipilih oleh tiga orang."],
      ["bab8-selesaikan","Lima murid semuanya."]]
       .some(([mission,text])=>mission===media.kind&&text===feedback))return feedback;
 return "Betul! "+feedback;
}
export const DATA_STUDIO_OPTIONS={topicNumber:8,topic:"Data",skTitle:"Pengurusan Data",diagrams:"data-v1"};
export function buildDataStudioSpec(draft,clips={},takes={}){
 const prompts=nextTask[draft.id]||[];
 const spec=buildStudioDraftSpec({...draft,cuba:draft.cuba.map((t,i)=>({...t,steps:t.tapOrder.map((target,j)=>({say:j===0?t.prompt:prompts[i]?.(j)||t.prompt,target,options:t.items}))}))},{...DATA_STUDIO_OPTIONS,clips});
 const journey=spec.story.sukuJourney;
 // Story plates are confined to the existing Data Studio draft adapter.
 const pair=storyArt[draft.id];
 if(pair?.opening?.url&&pair?.ending?.url)journey.storyArt={opening:pair.opening,ending:pair.ending};
 // Preserve a single source of truth: the final, display-matched authored text is the manifest key.
 for(const [slot,text] of Object.entries(journey.scripts)){
  const next=slot.includes("-pilihan-")?spokenOption(text.replace(/\.$/,""))+".":spellNumbers(text);
  journey.scripts[slot]=next;
 }
 journey.scripts["bonus-intro"]="Nak cuba lagi? Jom jawab lima soalan bonus. Tekan Mula Bonus.";
 journey.scripts["bonus-done"]="Syabas! Semua soalan bonus selesai. Tekan Kembali ke Misi Berjaya.";
 for(const [i,t] of journey.practice.entries())for(const [j,s] of t.steps.entries())s.say=trimFullStop(s.say);
 // The shared verified adapter is responsible for approval and reward gates.
 // No local environment credentials or external URLs are read to locate clips.
 // The legacy draft adapter has no clip option; retain trusted imported assets for preview.
 journey.clips=Object.fromEntries(Object.entries(clips).filter(([k,url])=>{
  if(!Object.hasOwn(journey.scripts,k)||url?.text!==journey.scripts[k]||typeof url?.url!=="string")return false;
  try {const u=new URL(url.url);return u.protocol==="https:"&&u.hostname==="media.base44.com"&&u.pathname.startsWith("/files/public/6a3f271e41dc4ee0d0d5abdf/")&&/\.(wav|audio)$/.test(u.pathname)&&!u.search&&!u.hash&&!u.username&&!u.password;}
  catch {return false;}
 }).map(([k,v])=>[k,v.url]));
 journey.groupedTakes=validateDataTakes(takes,journey.scripts);
 return spec;
}
