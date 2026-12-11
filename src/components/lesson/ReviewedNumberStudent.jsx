import {NumberClosingRewardContext} from "@/lib/numberClosingRewardContext";
import {previewMissionAward} from "@/lib/missionClosingFlow.mjs";
import {useMemo,useRef,useState} from "react";
import {ReviewNarrationContext} from "@/lib/reviewNarrationContext";
import {ReviewNumberProgress} from "@/lib/reviewNumberProgress";
import {CuratedNumberJourney,reviewedNumberJourneys} from "@/components/admin/NumberChapterReview";
import NumberBatchReview from "@/components/admin/NumberBatchReview";
import {findCuratedMathYear1Lesson} from "@/data/kssr/matematikTahun1";
import {MISSION_SUCCESS_CLIP} from "../../../base44/shared/numberMissionSuccess.mjs";
const finalActivity=new Set(["round","pattern","estimate"]);

export default function ReviewedNumberStudent({release,onMap,onCoreComplete,onBonusComplete,onReviewComplete,onNext}){
 const [enabled,setEnabled]=useState(true), [saving,setSaving]=useState(false),[error,setError]=useState("");
 const replies=useRef([]),busy=useRef(false),retry=useRef(null);
 const [showReward,setShowReward]=useState(true),[effects,setEffects]=useState(true);
 const {mission,name}=release;
 const context=useMemo(()=>({
   enabled,toggle:()=>setEnabled(x=>!x),ending:release.ending,
   urls:Object.fromEntries(Object.entries(release.clips).map(([slot,c])=>[slot,c.url]))
 }),[enabled,release]);
 const [reward,setReward]=useState(null);
 const finish=async (next,bonus=false)=>{
   if(busy.current)return;
   if(!onCoreComplete){if(!bonus){setReward(previewMissionAward(mission));setShowReward(true);}next();return;}
   busy.current=true;retry.current=()=>finish(next,bonus);setSaving(true);setError("");
   try{const result=await (bonus?onBonusComplete(replies.current.slice(5,10)):onCoreComplete(replies.current.slice(0,5)));setReward(result);setShowReward(true);retry.current=null;next();}
   catch{setError("Kemajuan belum disimpan. Cuba simpan semula.");}
   finally{busy.current=false;setSaving(false);}
 };
 const take=(i,value,next)=>{
   if(busy.current)return;
   replies.current[i]=value;
   if(i>=5&&i<9)setShowReward(false);
   if(i===9&&onBonusComplete){void finish(()=>{next();onReviewComplete?.()},true);return;}
   if(i===4&&!finalActivity.has(mission)){void finish(next);return;}
   next();
   if(i===9)onReviewComplete?.();
 };
 const Journey=reviewedNumberJourneys[mission];
 const curated=mission==="compare"||mission==="round";
 const legacy=curated?findCuratedMathYear1Lesson({subtopic:name}):null;
 return <ReviewNumberProgress.Provider value={{take,finish,onEffectsChange:setEffects,onBonusStart:()=>setShowReward(false)}}>
  <ReviewNarrationContext.Provider value={context}>
   <NumberClosingRewardContext.Provider value={{reward:showReward?reward:null,preview:!onCoreComplete,sound:effects,onNext}}>
   {saving&&<p role="status">Menyimpan kemajuan…</p>}
   {error&&<div role="alert"><p>{error}</p><button type="button" className="rounded-lg border px-3 py-2" onClick={()=>{if(retry.current)void retry.current()}}>Cuba simpan semula</button></div>}
   {Journey?<Journey onMap={onMap} student/>:curated?
      <CuratedNumberJourney student kind={mission} lesson={legacy} title={name} onMap={onMap} trialClips={{[MISSION_SUCCESS_CLIP]:release.ending}}/>:
      <NumberBatchReview student kind={mission} onMap={onMap}/>}
   </NumberClosingRewardContext.Provider>
  </ReviewNarrationContext.Provider>
 </ReviewNumberProgress.Provider>;
}
