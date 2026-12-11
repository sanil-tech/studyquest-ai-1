import React,{useEffect,useState} from "react";
import {ArrowRight} from "lucide-react";
import MissionCelebrationDialog from "./MissionCelebrationDialog";
import SubtopicRewardNotice from "./SubtopicRewardNotice";
import {missionClosingGate} from "@/lib/missionClosingFlow.mjs";

const secondary="min-h-11 rounded-xl border border-emerald-700 bg-white px-4 py-2 font-bold text-emerald-900";
const primary="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-900 px-4 py-2 font-bold text-white";

export default function MissionEndReward({reward,preview=false,artReady=true,hasClip,voiceEnabled,voiceStatus,sound,
  onMap,onBonus,onNext}) {
  const [open,setOpen]=useState(false),[shown,setShown]=useState(false);
  const core=reward?.status==="awarded"&&reward.xp>0;
  const gate=missionClosingGate({active:core,artReady,hasClip,voiceEnabled,voiceStatus});
  const show=()=>{setShown(true);setOpen(true);};
  useEffect(()=>{if(gate==="auto"&&!shown)show();},[gate,shown]);
  if(!core)return <SubtopicRewardNotice reward={reward} audioEnabled={sound}/>;
  return <>
    {gate!=="waiting"&&<button type="button" className={primary} onClick={show}>Lihat sambutan</button>}
    <MissionCelebrationDialog open={open} onClose={()=>setOpen(false)} preview={preview} actions={<>
      {onNext&&<button type="button" className={primary} onClick={onNext}>Pengembaraan seterusnya <ArrowRight size={17} aria-hidden="true"/></button>}
      {onMap&&<button type="button" className={onNext?secondary:primary} onClick={onMap}>Kembali ke peta</button>}
      {onBonus&&<button type="button" className={secondary} onClick={onBonus}>Cuba Bonus</button>}
      <button type="button" className={secondary} onClick={()=>setOpen(false)}>Tutup</button>
    </>}>
      <SubtopicRewardNotice reward={reward} preview={preview} pace="adventure" audioEnabled={sound&&voiceStatus!=="blocked"}/>
    </MissionCelebrationDialog>
  </>;
}
