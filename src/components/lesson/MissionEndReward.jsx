import React,{useEffect,useState} from "react";
import {ArrowRight} from "lucide-react";
import MissionCelebrationDialog from "./MissionCelebrationDialog";
import SubtopicRewardNotice,{ReviewCongratulations} from "./SubtopicRewardNotice";
import {missionClosingGate} from "@/lib/missionClosingFlow.mjs";

const secondary="min-h-11 rounded-xl border border-emerald-700 bg-white px-4 py-2 font-bold text-emerald-900";
const primary="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-900 px-4 py-2 font-bold text-white";

export default function MissionEndReward({reward,preview=false,artReady=true,hasClip,voiceEnabled,voiceStatus,sound,
  onMap,onBonus,onNext,review=false,nickname=""}) {
  const [open,setOpen]=useState(false),[shown,setShown]=useState(false);
  const core=!review&&reward?.status==="awarded"&&reward.xp>0;
  const gate=review&&artReady&&(!hasClip||!voiceEnabled)?"auto":missionClosingGate({
    active:review||core,artReady,hasClip,voiceEnabled,voiceStatus
  });
  const show=()=>{setShown(true);setOpen(true);};
  useEffect(()=>{if(gate==="auto"&&!shown)show();},[gate,shown]);
  if(!core&&!review)return <SubtopicRewardNotice reward={reward} audioEnabled={sound}/>;
  return <>
    {gate!=="waiting"&&<button type="button" className={primary} onClick={show}>Lihat sambutan</button>}
    <MissionCelebrationDialog open={open} onClose={()=>setOpen(false)} preview={preview&&!review} label={review?"Sambutan Ulang Kaji Selesai":undefined} actions={<>
      {!review&&onNext&&<button type="button" className={primary} onClick={onNext}>Pengembaraan seterusnya <ArrowRight size={17} aria-hidden="true"/></button>}
      {onMap&&<button type="button" className={!review&&onNext?secondary:primary} onClick={onMap}>Kembali ke peta</button>}
      {!review&&onBonus&&<button type="button" className={secondary} onClick={onBonus}>Cuba Bonus</button>}
      <button type="button" className={secondary} onClick={()=>setOpen(false)}>Tutup</button>
    </>}>
      {review?<ReviewCongratulations nickname={nickname}/>:<SubtopicRewardNotice reward={reward} preview={preview} pace="adventure" audioEnabled={sound&&voiceStatus!=="blocked"}/>}
    </MissionCelebrationDialog>
  </>;
}
