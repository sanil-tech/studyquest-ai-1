import {useMemo,useState} from "react";
import {ReviewNarrationContext} from "@/lib/reviewNarrationContext";
import {CuratedNumberJourney,reviewedNumberJourneys} from "@/components/admin/NumberChapterReview";
import NumberBatchReview from "@/components/admin/NumberBatchReview";
import {findCuratedMathYear1Lesson} from "@/data/kssr/matematikTahun1";
import {MISSION_SUCCESS_CLIP} from "../../../base44/shared/numberMissionSuccess.mjs";

export default function ReviewedNumberStudent({release,onMap,onCoreComplete}){
 const [enabled,setEnabled]=useState(true);
 const context=useMemo(()=>({
   enabled,toggle:()=>setEnabled(x=>!x),ending:release.ending,
   urls:Object.fromEntries(Object.entries(release.clips).map(([slot,c])=>[slot,c.url]))
 }),[enabled,release]);
 const {mission,name}=release;
 const Journey=reviewedNumberJourneys[mission];
 const curated=mission==="compare"||mission==="round";
 const legacy=curated?findCuratedMathYear1Lesson({subtopic:name}):null;
 return <ReviewNarrationContext.Provider value={context}>
   {Journey?<Journey onMap={onMap} student/>:curated?
      <CuratedNumberJourney onCoreComplete={mission==="compare"?onCoreComplete:undefined} student kind={mission} lesson={legacy} title={name} onMap={onMap} trialClips={{[MISSION_SUCCESS_CLIP]:release.ending}}/>:
      <NumberBatchReview student kind={mission} onMap={onMap}/>}
 </ReviewNarrationContext.Provider>;
}
