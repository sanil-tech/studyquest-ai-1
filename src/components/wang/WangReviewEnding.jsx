import React,{useCallback,useState} from "react";
import MissionEndReward from "../lesson/MissionEndReward";
import WangStory from "./WangStory";
import {WangNarration} from "./WangNarration";
import {WANG_REVIEW_AUDIO} from "@/data/kssr/wangReviewAudio.mjs";
import {WANG_BUTTON} from "./wangButtons.mjs";

export default function WangReviewEnding({lesson,nickname,enabled,onMap}){
 const [artReady,setArtReady]=useState(false),[voiceStatus,setVoiceStatus]=useState("loading");
 const artDone=useCallback(()=>setArtReady(true),[]);
 return <>
  <WangStory lesson={lesson} ending review name={nickname} onArtReady={artDone}/>
  <WangNarration slot="review-closing" clipUrl={WANG_REVIEW_AUDIO} waitForArt onStatus={setVoiceStatus}/>
  <div className="flex flex-wrap justify-center gap-2">
   <MissionEndReward review nickname={nickname} artReady={artReady} hasClip={Boolean(WANG_REVIEW_AUDIO)}
    voiceEnabled={enabled} voiceStatus={voiceStatus} onMap={onMap}/>
   <button type="button" className={WANG_BUTTON} onClick={onMap}>Kembali ke peta</button>
  </div>
 </>;
}
