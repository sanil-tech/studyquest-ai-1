import {findReviewedEnding,isLedaWav,reviewedNumberEnding,REVIEW_NUMBER_AUDIO_SCOPE} from "../../base44/shared/reviewedNumberEnding.mjs";

export async function readReviewLeda(base44){
  return base44.entities.ReviewLedaClip.filter({scope:REVIEW_NUMBER_AUDIO_SCOPE},"-created_date",250);
}

const activeBatches=new WeakSet();
export async function prepareReviewEndings({base44,missions,appId,onProgress}){
  if(activeBatches.has(base44))throw new Error("Kelompok Leda sedang berjalan.");
  activeBatches.add(base44);
  try{
    let rows=await readReviewLeda(base44);
    const ids=[...new Set(missions)].filter(reviewedNumberEnding);
    let reused=0,generated=0;
    const emit=(mission)=>onProgress?.({mission,reused,generated,total:ids.length,rows});
    emit(null);
    for(const mission of ids){
      if(findReviewedEnding(rows,mission,appId)){reused++;emit(mission);continue;}
      const script=reviewedNumberEnding(mission);
      const {data}=await base44.functions.invoke("generateSukuPenyuVoice",{review_number_ending:mission});
      if(data?.voiceVariant!=="leda"||data.script!==script||typeof data.audioBase64!=="string"||data.mimeType!=="audio/wav")
        throw new Error("Leda asal untuk penutup ini tidak diterima.");
      const bytes=Uint8Array.from(atob(data.audioBase64),c=>c.charCodeAt(0));
      if(!isLedaWav(bytes))throw new Error("Fail suara tidak sah.");
      const file=new File([bytes],"leda-penutup-"+mission+".wav",{type:"audio/wav"});
      const core=base44.integrations.Core;
      const output=await (core.UploadPublicFile||core.UploadFile).call(core,{file});
      const candidate={scope:REVIEW_NUMBER_AUDIO_SCOPE,mission,script,voice:"leda",url:output?.file_url||output?.url};
      if(!findReviewedEnding([candidate],mission,appId))throw new Error("Pautan klip tidak sepadan dengan storan StudyQuest.");
      const saved=await base44.entities.ReviewLedaClip.create(candidate);
      rows=[saved,...rows];
      if(!findReviewedEnding(rows,mission,appId))throw new Error("Klip dijana tetapi belum disahkan tersimpan.");
      generated++;emit(mission);
    }
    const verified=await readReviewLeda(base44);
    if(ids.some(id=>!findReviewedEnding(verified,id,appId)))throw new Error("Sebahagian klip tidak ditemui apabila senarai dibuka semula.");
    rows=verified;emit(null);
    return {reused,generated,total:ids.length,rows};
  }finally{activeBatches.delete(base44);}
}
