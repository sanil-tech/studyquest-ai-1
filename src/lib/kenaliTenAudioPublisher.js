import { TEN_AUDIO_SCOPE, tenAudioPlan } from "../../base44/shared/kenaliTenAudio.mjs";
import { studioBlockContent } from "../../base44/shared/studioSubtopicDraft.mjs";
import { validZeroAudioAsset } from "../../base44/shared/kenaliSifarAudioPlan.mjs";

const appId = () => import.meta.env.VITE_BASE44_APP_ID || "6a3f271e41dc4ee0d0d5abdf";
export async function inspectTenAudio(blocks) {
  const plan=await tenAudioPlan(blocks);
  const manifest=studioBlockContent(blocks.find(b=>b.block_type==="STORY_HOOK")).suku_audio||{};
  const valid=id=>validZeroAudioAsset(manifest[id],plan[id],appId());
  if(!plan) return null;
  const keys=Object.keys(plan);
  return {saved:keys.filter(valid).length,total:keys.length,mission:valid("mission"),missing:keys.filter(id=>!valid(id))};
}

export async function prepareTenAudio({base44, versionId, sampleOnly, onProgress}) {
  const req={prepare_version_id:versionId,draft_audio_scope:TEN_AUDIO_SCOPE};
  const [planReply,rows]=await Promise.all([
    base44.functions.invoke("generateSukuPenyuVoice",req),
    base44.entities.LessonBlock.filter({lesson_version_id:versionId}),
  ]);
  const {scope,plan}=planReply?.data||{};
  const local=await tenAudioPlan(rows);
  if(scope!==TEN_AUDIO_SCOPE||!plan||!local||Object.keys(local).length!==Object.keys(plan).length||
      Object.entries(local).some(([clip,hash])=>plan[clip]!==hash)) throw new Error("Skrip audio Base44 belum sepadan. Tiada audio dijana.");
  const story=rows.find(b=>b.block_type==="STORY_HOOK");
  if(!story?.id||story.lesson_version_id!==versionId||story.status!=="draft") throw new Error("Audio hanya boleh disimpan ke draf ini.");
  const stored=studioBlockContent(story);
  const manifest={...stored.suku_audio};
  const clipEntries=sampleOnly?[["mission",plan.mission]]:Object.entries(plan);
  for (const [clip,hash] of clipEntries) {
    if(validZeroAudioAsset(manifest[clip],hash,appId())) continue;
    onProgress?.(clip);
    let entry=Object.values(manifest).find(asset=>validZeroAudioAsset(asset,hash,appId()));
    if(!entry) {
      const reply=await base44.functions.invoke("generateSukuPenyuVoice",{...req,clip});
      const voice=reply?.data;
      if(voice?.voiceVariant!=="leda"||voice.hash!==hash||!voice.audioBase64) throw new Error("Klip Leda belum tersedia. Cuba sambung kemudian.");
      const bytes=Uint8Array.from(atob(voice.audioBase64),c=>c.charCodeAt(0));
      const decoder=new TextDecoder();
      if(bytes.length<=44||decoder.decode(bytes.slice(0,4))!=="RIFF"||decoder.decode(bytes.slice(8,12))!=="WAVE") throw new Error("Fail Leda bukan audio WAV yang sah.");
      const core=base44.integrations.Core;
      const upload=await (core.UploadPublicFile||core.UploadFile).call(core,{file:new File([bytes],"suku-ten-"+hash+".wav",{type:"audio/wav"})});
      entry={url:upload?.file_url||upload?.url,hash,voice:"leda"};
      if(!validZeroAudioAsset(entry,hash,appId())) throw new Error("Pautan fail audio tidak sah.");
    }
    const fresh=await base44.entities.LessonBlock.get(story.id);
    const freshContent=studioBlockContent(fresh);
    if(fresh.status!=="draft"||fresh.lesson_version_id!==versionId||freshContent.ten_revision!==stored.ten_revision) {
      throw new Error("Draf telah berubah. Buka semula sebelum menyediakan suara.");
    }
    manifest[clip]=entry;
    await base44.entities.LessonBlock.update(story.id,{payload:{...freshContent,suku_audio:{...freshContent.suku_audio,[clip]:entry}}});
  }
}

