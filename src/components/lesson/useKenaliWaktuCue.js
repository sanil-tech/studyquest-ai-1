import {useCallback,useState} from "react";
import {narratedCue} from "@/lib/kenaliWaktuAudit.mjs";
import "./suku-next-cue.css";

export default function useKenaliWaktuCue(slot,voice){
 const [event,setEvent]=useState(null);
 const onStatus=useCallback(status=>{
  setEvent(previous=>previous?.slot===slot&&previous?.status===status?previous:{slot,status});
 },[slot]);
 const status=event?.slot===slot?event?.status:undefined;
 const cue=narratedCue({slot,voice,status});
 return {cue,onStatus,status};
}
