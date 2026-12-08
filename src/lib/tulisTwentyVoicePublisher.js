import { TULIS_DRAFT_ID, tulisAudioPlan, tulisAsset } from "../../base44/shared/tulisTwentyAudio.mjs";
const verify=(rows)=>{
 const story=rows.find(b=>b.block_type==="STORY_HOOK");
 if(rows.length!==8||rows.some(b=>b.lesson_version_id!==TULIS_DRAFT_ID||b.status!=="draft")||!story)return null;
 return story;
};
const payload=(row)=>typeof row.payload==="string"?JSON.parse(row.payload):row.payload;
export async function prepareTulisDraftAudio(client, onProgress, sampleOnly) {
 const v=await client.entities.LessonVersion.get(TULIS_DRAFT_ID);
 if(v?.status!=="draft"||v.published_at)throw Error("Draf ujian tidak dijumpai.");
 const rows=await client.entities.LessonBlock.filter({lesson_version_id:TULIS_DRAFT_ID},"order_number",9);
 const story=verify(rows);
 const plan=story&&await tulisAudioPlan(rows);
 if(!plan)throw Error("Draf tidak sepadan dengan pelan suara.");
 const all=Object.keys(plan), priority=["misi","model-13","model-11","model-20","finish","quiz-0"];
 const ordered=[...priority,...all.filter(k=>!priority.includes(k))];
 const manifest={...payload(story).suku_audio};
 const count=()=>all.filter(k=>tulisAsset(manifest[k],plan[k])).length;
 onProgress(count(),all.length);
 const jobs=(sampleOnly?["misi"]:ordered).filter(k=>!tulisAsset(manifest[k],plan[k]));
 // Each save carries forward accepted clips. Two at a time limits gateway load.
 for(let i=0;i<jobs.length;i+=2){
  const results=await Promise.allSettled(jobs.slice(i,i+2).map(async k=>{
   const {data}=await client.functions.invoke("prepareTulisTwentyVoice",{version:TULIS_DRAFT_ID,clip:k});
   if(data?.voice!=="leda"||data?.hash!==plan[k]||!data.audioBase64)throw Error(data?.error||"Klip Leda belum tersedia.");
   const bytes=Uint8Array.from(atob(data.audioBase64),c=>c.charCodeAt(0));
   if(bytes.length<=44||new TextDecoder().decode(bytes.slice(0,4))!=="RIFF")throw Error("Fail suara tidak sah.");
   const file=new File([bytes],"suku-tulis-11-20-"+plan[k]+".wav",{type:"audio/wav"});
   const core=client.integrations.Core;
   const reply=await (core.UploadPublicFile||core.UploadFile).call(core,{file});
   const asset={voice:"leda",hash:plan[k],url:reply?.file_url||reply?.url};
   if(!tulisAsset(asset,plan[k]))throw Error("Pautan fail suara tidak sah.");
   return [k,asset];
  }));
  const accepted=results.filter(x=>x.status==="fulfilled").map(x=>x.value);
  if(accepted.length){
   const fresh=await client.entities.LessonBlock.get(story.id);
   if(fresh?.lesson_version_id!==TULIS_DRAFT_ID||fresh?.status!=="draft"||
       JSON.stringify(payload(fresh).plan)!==JSON.stringify(payload(story).plan))throw Error("Versi draf berubah.");
   await client.entities.LessonBlock.update(story.id,{payload:{...payload(fresh),suku_audio:{...payload(fresh).suku_audio,...Object.fromEntries(accepted)}}});
   Object.assign(manifest,Object.fromEntries(accepted));
   onProgress(count(),all.length);
  }
  const error=results.find(x=>x.status==="rejected");
  if(error)throw Error(error.reason?.response?.data?.error||error.reason?.message||"Janaan terhenti. Klip yang lulus sudah disimpan.");
 }
 return [count(),all.length];
}

