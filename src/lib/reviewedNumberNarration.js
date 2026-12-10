import {narrationScript, REVIEW_NARRATION_SCOPE, REVIEWED_NARRATION} from "../../base44/shared/reviewedNumberNarration.mjs";
import {publicMissionAudioUrl} from "../../base44/shared/numberMissionSuccess.mjs";
import {isLedaWav} from "../../base44/shared/reviewedNumberEnding.mjs";

export function narrationKeys(missions, opening=false){
 const keys=[...new Set(missions)].flatMap(m=>Object.hasOwn(REVIEWED_NARRATION,m)?Object.keys(REVIEWED_NARRATION[m]).map(s=>m+":"+s):[]);
 return opening?keys.filter(x=>/:(misi|mission|sapaan|greeting)$/.test(x)):keys;
}
export function findNarration(rows,key,appId){
 const script=narrationScript(key);
 return script&&rows.find(r=>r.scope===REVIEW_NARRATION_SCOPE&&r.mission===key&&r.script===script&&r.voice==="leda"&&publicMissionAudioUrl(r.url,appId));
}
export async function readNumberNarration(base44){
 const db=base44.entities.ReviewLedaClip;
 const rows=[];
 for(let i=0;i<6;i++){
   const batch=await db.filter({scope:REVIEW_NARRATION_SCOPE},"-created_date",100,i*100);
   rows.push(...batch);
   if(batch.length<100)return rows;
 }
 throw Error("Inventori penuh. Semak klip sebelum menjana semula.");
}
const active=new WeakSet();
export async function prepareNumberNarration({base44,keys,appId,onProgress,shouldStop=()=>false}){
 if(active.has(base44))throw Error("Janaan klip sedang berjalan.");
 active.add(base44);
 try{
  const rows=await readNumberNarration(base44);
  const unique=[...new Set(keys)].filter(narrationScript);
  let generated=0,reused=0,done=0,provider="";
  const progress=()=>onProgress?.({rows:[...rows],generated,reused,done,provider,total:unique.length});
  progress();
  for(const key of unique){
    if(shouldStop())break;
    if(findNarration(rows,key,appId)){done++;progress();continue;}
    const script=narrationScript(key);
    const prior=rows.find(r=>r.scope===REVIEW_NARRATION_SCOPE&&r.script===script&&r.voice==="leda"&&publicMissionAudioUrl(r.url,appId));
    let url=prior?.url;
    if(!url){
      const {data}=await base44.functions.invoke("generateSukuPenyuVoice",{review_number_narration:key});
      if(data?.script!==script||data.voiceVariant!=="leda"||data.mimeType!=="audio/wav"||typeof data.audioBase64!=="string")throw Error("Respons bukan klip Leda yang diminta.");
      provider=["gemini","base44"].includes(data.provider)?data.provider:"";
      const bytes=Uint8Array.from(atob(data.audioBase64),x=>x.charCodeAt(0));
      if(!isLedaWav(bytes))throw Error("Fail WAV tidak dapat dibaca.");
      const file=new File([bytes],"leda-"+key.replace(":","-")+".wav",{type:"audio/wav"});
      const core=base44.integrations.Core;
      const asset=await (core.UploadPublicFile||core.UploadFile).call(core,{file});
      url=asset?.file_url||asset?.url;
      if(!publicMissionAudioUrl(url,appId))throw Error("Klip tidak disimpan pada storan StudyQuest.");
    }
    const saved=await base44.entities.ReviewLedaClip.create({scope:REVIEW_NARRATION_SCOPE,mission:key,script,voice:"leda",url});
    if(!findNarration([saved],key,appId))throw Error("Klip belum disahkan tersimpan.");
    rows.unshift(saved);done++;
    if(prior)reused++;else generated++;
    progress();
  }
  const saved=await readNumberNarration(base44);
  if(!shouldStop()&&unique.some(k=>!findNarration(saved,k,appId)))throw Error("Klip tidak lengkap selepas dibuka semula.");
  return {generated,reused,done,rows:saved};
 }finally{active.delete(base44);}
}
