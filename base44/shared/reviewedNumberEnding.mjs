import {NUMBER_MISSION_SUCCESS} from "./numberMissionSuccess.mjs";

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
    try{
      const url=new URL(row.url);
      if(url.protocol!=="https:"||url.port||url.username||url.password)continue;
      const filePath="/files/public/"+appId+"/";
      const apiPath="/api/apps/"+appId+"/files/mp/public/"+appId+"/";
      if(url.hostname==="media.base44.com"&&url.pathname.startsWith(filePath))return row;
      if(["base44.app","app.base44.com"].includes(url.hostname)&&
        (url.pathname.startsWith(apiPath)||url.pathname.startsWith(filePath)))return row;
    }catch{/* Skip invalid and unavailable links. */}
  }
  return null;
}

export function isLedaWav(bytes){
  return bytes instanceof Uint8Array && bytes.length>44 &&
    String.fromCharCode(...bytes.subarray(0,4))==="RIFF" &&
    String.fromCharCode(...bytes.subarray(8,12))==="WAVE";
}
