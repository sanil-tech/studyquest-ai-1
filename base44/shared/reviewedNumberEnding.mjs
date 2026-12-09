import {MISSION_SUCCESS_CLIP, NUMBER_MISSION_SUCCESS, publicMissionAudioUrl, savedMissionSuccessUrl} from "./numberMissionSuccess.mjs";

export const REVIEW_NUMBER_MISSIONS=Object.freeze(Object.keys(NUMBER_MISSION_SUCCESS).filter(key=>key!=="solve"));
export const REVIEW_NUMBER_AUDIO_SCOPE="number-0-100-reviewed-ending";

export function reviewedNumberEnding(mission){
  return typeof mission==="string" && REVIEW_NUMBER_MISSIONS.includes(mission)
    ? NUMBER_MISSION_SUCCESS[mission].speech : "";
}

export function findReviewedEnding(rows, mission, appId){
  const script=reviewedNumberEnding(mission);
  if(!script||!appId)return null;
  for(const row of Array.isArray(rows)?rows:[]){
    if(row?.scope!==REVIEW_NUMBER_AUDIO_SCOPE||row?.mission!==mission||row?.script!==script||row?.voice!=="leda")continue;
    if(publicMissionAudioUrl(row.url,appId))return row;
  }
  return null;
}

// Produce the exact student manifest from a reviewed, persisted clip. No storage write.
export function withReviewedMissionEnding(clips, rows, mission, appId){
  const row=findReviewedEnding(rows,mission,appId);
  if(!row||savedMissionSuccessUrl(mission,clips,appId))return clips;
  return {...clips,[MISSION_SUCCESS_CLIP]:{voice:row.voice,script:row.script,url:row.url}};
}

export function isLedaWav(bytes){
  return bytes instanceof Uint8Array && bytes.length>44 &&
    String.fromCharCode(...bytes.subarray(0,4))==="RIFF" &&
    String.fromCharCode(...bytes.subarray(8,12))==="WAVE";
}
