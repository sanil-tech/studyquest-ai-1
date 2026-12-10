export function missionMapPath(subjectId,topicId){
 const subject=String(subjectId??"").trim();
 const topic=String(topicId??"").trim();
 if(!subject)return "/study";
 const base="/study/"+encodeURIComponent(subject);
 return topic?base+"?"+new URLSearchParams({bab:topic}).toString():base;
}

export function matchingMissionMapChapter(topics,target){
 return target&&topics.some(topic=>String(topic?.id)===target)?target:null;
}
