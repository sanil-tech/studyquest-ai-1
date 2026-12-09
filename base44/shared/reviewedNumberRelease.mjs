import {REVIEWED_NARRATION} from "./reviewedNumberNarration.mjs";
import {MISSION_SUCCESS_CLIP,publicMissionAudioUrl,savedMissionSuccessUrl} from "./numberMissionSuccess.mjs";

export const REVIEWED_NUMBER_REVISION="nombor-100-reviewed-2026-12-09";
export const NUMBER_PRODUCTION_TOPIC="6a67751abb108f8219842e83";
export const NUMBER_TEST_TOPIC="6b151e90e37d81c8912552ee";
export const NUMBER_RELEASE=Object.freeze({
 compare:["Banyak dan Sedikit","1.1.1"],
 write:["Tulis 0 hingga 10","1.3.1"],
 combine:["Kombinasi Nombor","1.4.1"],
 hundred:["Kenali 21 hingga 100","1.2.1"],
 place:["Kenali Nilai Tempat dan Nilai Digit","1.6.1"],
 more:["Lebih atau Kurang","1.2.2"],
 order:["Susunan Nombor","1.5.1"],
 pattern:["Pola Nombor","1.9.1"],
 estimate:["Kenali Anggaran","1.7.1"],
 round:["Kenali Bundar","1.8.1"],
});
export function readReviewedNumberRelease(payload,{title,sp,appId="6a3f271e41dc4ee0d0d5abdf"}={}){
 if(!payload||payload.number_release_revision!==REVIEWED_NUMBER_REVISION||!Object.hasOwn(NUMBER_RELEASE,payload.mission))return null;
 const [name,code]=NUMBER_RELEASE[payload.mission];
 if(title!=="Nombor hingga 100 — "+name||sp!==code)return null;
 const plan=REVIEWED_NARRATION[payload.mission],clips=payload.suku_audio;
 if(!clips||Object.keys(clips).length!==Object.keys(plan).length+1||!savedMissionSuccessUrl(payload.mission,clips,appId))return null;
 for(const [key,script] of Object.entries(plan)){
  const c=Object.hasOwn(clips,key)?clips[key]:null;
  if(!c||c.script!==script||c.voice!=="leda"||!publicMissionAudioUrl(c.url,appId))return null;
 }
 return {mission:payload.mission,name,clips,ending:{...clips[MISSION_SUCCESS_CLIP],mission:payload.mission}};
}
