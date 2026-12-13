import {STUDIO_VERIFIED_APP_ID,SUKATAN_SCOPE,studioClipsFromAssets,studioMedia,verifiedStudioProjection} from "../../base44/shared/studioVerifiedContracts.mjs";
export function buildVerifiedStudioAuthorPayload(lesson,assets){
 const draft=studioMedia(lesson), scope=SUKATAN_SCOPE[draft?.kind], meta=lesson?.meta||lesson?.metadata;
 if(!scope||draft.format!=="studio-suku-draft-v1"||meta?.grade!=="Tahun 1"||meta?.subject!=="Matematik"||
  meta?.subtopic!==scope.title||meta?.topic!==scope.topic||meta?.sp_code!==scope.sp)return null;
 const clips=studioClipsFromAssets(draft.scripts,assets,STUDIO_VERIFIED_APP_ID);
 if(!clips)return null;
 const blocks=verifiedStudioProjection(lesson.blocks,scope.key,clips);
 if(!blocks)return null;
 return {subject:"Matematik",year_level:"Tahun 1",topic_id:scope.topicId,topic:scope.topic,subtopic:scope.title,sp_code:scope.sp,studio_release_assets:assets,
  package:{version:"2.0",subject:"Matematik",year_level:"Tahun 1",topic:scope.topic,subtopic:scope.title,sp_code:scope.sp,blocks}};
}
