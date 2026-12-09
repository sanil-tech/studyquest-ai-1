import {NUMBER_REVIEW} from "./numberChapterReview.mjs";
import {findNarration,narrationKeys} from "./reviewedNumberNarration.js";
import {findReviewedEnding,withReviewedMissionEnding} from "../../base44/shared/reviewedNumberEnding.mjs";
import {MISSION_SUCCESS_CLIP,publicMissionAudioUrl} from "../../base44/shared/numberMissionSuccess.mjs";

const clipFields=({url,script,voice})=>({url,script,voice});

// Read-only package: lesson IDs are provenance, not an instruction to write to live.
export function buildNumberAudioCandidate({appId,snapshots,endingRows,narrationRows}){
  const topics=Object.entries(NUMBER_REVIEW).flatMap(([title,entry])=>{
    const mission=entry.mission||entry.id;
    if(mission==="solve")return [];
    const ending=findReviewedEnding(endingRows,mission,appId);
    const missing=ending?[]:[MISSION_SUCCESS_CLIP];
    if(entry.mode==="published"){
      const story=snapshots?.[entry.version]?.filter(b=>b.block_type==="STORY_HOOK");
      const original=story?.length===1?story[0].payload?.suku_audio:null;
      if(!original||!Object.keys(original).length)missing.push("original-manifest");
      else for(const [slot,clip] of Object.entries(original)){
        if(clip?.voice!=="leda"||!publicMissionAudioUrl(clip.url,appId)) missing.push(slot);
      }
      const suku_audio=withReviewedMissionEnding(original||{},endingRows,mission,appId);
      return [{mission,title,mode:entry.mode,sourceLessonId:entry.id,sourceVersionId:entry.version,
        suku_audio,missing,requires:["save-versioned-draft","verify-pupil-flow"]}];
    }
    const keys=narrationKeys([mission]);
    if(!keys.length)missing.push("narration-plan");
    const clips=Object.fromEntries(keys.flatMap(key=>{
      const row=findNarration(narrationRows,key,appId);
      if(row)return [[key.split(":")[1],clipFields(row)]];
      missing.push(key);
      return [];
    }));
    if(ending)clips[MISSION_SUCCESS_CLIP]=clipFields(ending);
    return [{mission,title,mode:entry.mode,reviewedAudio:clips,missing,
      requires:["save-reviewed-content-with-student-renderer","verify-pupil-flow"]}];
  });
  return {format:"studyquest-number-audio-candidate-v1",appId,readyToPublish:false,
    audioReferencesComplete:topics.length===14&&topics.every(t=>!t.missing.length),topics};
}
