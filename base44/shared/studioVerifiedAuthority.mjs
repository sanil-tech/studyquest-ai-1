import {STUDIO_BLOCK_TYPES,STUDIO_VERIFIED_APP_ID,STUDIO_VERIFIED_FORMAT,SUKATAN_SCOPE,dataOf,isStudioVerifiedPackage,studioAudioUrl,studioClipsFromAssets,studioDigest,studioMedia,studioReleaseEvidence} from "./studioVerifiedContracts.mjs";
import {STUDIO_VERIFIED_REGISTRY} from "./studioVerifiedRegistry.mjs";
export const exactId=x=>typeof x==="string"&&/^[a-zA-Z0-9_-]{1,80}$/.test(x);
export const verifiedScope=key=>Object.hasOwn(SUKATAN_SCOPE,key)?SUKATAN_SCOPE[key]:null;
export const verifiedScopeByDisplay=title=>Object.values(SUKATAN_SCOPE).find(x=>title===x.displayName)||null;
export const verifiedRule=key=>Object.hasOwn(STUDIO_VERIFIED_REGISTRY,key)?STUDIO_VERIFIED_REGISTRY[key]:null;
export function lessonMatchesStudioScope(lesson,scope){
 return Boolean(lesson&&scope&&lesson.subject_name==="Matematik"&&lesson.topic_id===scope.topicId&&lesson.topic_name===scope.displayName&&lesson.sp_code===scope.sp);
}
export function versionMatchesStudioScope(version,scope,status,lessonId){
 return Boolean(version&&scope&&version.lesson_id===lessonId&&version.status===status&&version.sp_code===scope.sp&&version.year_level==="Tahun 1");
}
export async function validateStudioPublishedBlocks(blocks,scope,release,appId=STUDIO_VERIFIED_APP_ID){
 if(!Array.isArray(blocks)||!scope||!release||!isStudioVerifiedPackage({blocks}))return false;
 const stored=studioMedia({blocks});
 if(stored.kind!==scope.key||!release.exactSlots.every(slot=>studioAudioUrl(stored.clips[slot],appId))||
    Object.keys(stored.clips).length!==release.exactSlots.length)return false;
 if(blocks.some(b=>!STUDIO_BLOCK_TYPES.includes(b.block_type)||!dataOf(b)))return false;
 return release.packageHash===await studioDigest(studioReleaseEvidence(blocks));
}
export async function validateStudioDraftBody(body,appId=STUDIO_VERIFIED_APP_ID){
 const blocks=body.package?.blocks, media=studioMedia({blocks});
 const scope=verifiedScope(media?.kind);
 if(!scope||media?.format!==STUDIO_VERIFIED_FORMAT||!verifiedRule(scope.key)||
  body.topic_id!==scope.topicId||body.topic!==scope.topic||body.subtopic!==scope.title||
  body.subject!=="Matematik"||body.year_level!=="Tahun 1"||body.sp_code!==scope.sp||
  body.package?.topic!==scope.topic||body.package?.subtopic!==scope.title||
  body.package?.year_level!=="Tahun 1"||body.package?.sp_code!==scope.sp)return null;
 const rule=verifiedRule(scope.key);
 const assets=body.studio_release_assets;
 if(!assets||typeof assets!=="object"||Array.isArray(assets))return null;
 const slots=Object.keys(assets);
 if(slots.length!==rule.exactSlots.length||!rule.exactSlots.every(k=>Object.hasOwn(assets,k)))return null;
 const texts=Object.fromEntries(slots.map(k=>[k,assets[k]?.text]));
 const clips=studioClipsFromAssets(texts,assets,appId);
 if(!clips||rule.scriptHash!==await studioDigest(texts)||
  !slots.every(k=>media.clips?.[k]===clips[k])||!await validateStudioPublishedBlocks(blocks,scope,rule,appId))return null;
 return scope;
}
