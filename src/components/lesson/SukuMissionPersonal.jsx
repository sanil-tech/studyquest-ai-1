import React,{createContext,useContext} from "react";
import {missionInvitation,NUMBER_MISSION_ACHIEVEMENT,sukuCompliment,sukuGreeting} from "@/lib/sukuMissionCopy.mjs";
import {NUMBER_MISSION_SUCCESS} from "../../../base44/shared/numberMissionSuccess.mjs";

export const MissionNicknameContext=createContext("");
export const useMissionNickname=()=>useContext(MissionNicknameContext);

export function MissionPersonalGreeting({invitation}) {
  const nickname=useMissionNickname();
  return <p data-suku-mission-greeting="" className="text-base font-extrabold leading-snug text-[#174E37]">
    {sukuGreeting(nickname)}{invitation?<span className="block font-normal">{missionInvitation(invitation)}</span>:null}
  </p>;
}

export function NumberMissionPraise({mission,noRecap=false}) {
  const nickname=useMissionNickname();
  const achievement=NUMBER_MISSION_ACHIEVEMENT[mission];
  if(!achievement)return null;
  return <div data-suku-mission-praise={mission} className="min-w-0 space-y-1 rounded-xl bg-[#F2FAF3] px-3 py-2 [overflow-wrap:anywhere]">
    <p className="font-extrabold text-[#174E37]">{sukuCompliment(nickname)}</p>
    <p>{achievement}</p>
    {!noRecap&&<p><strong>Hari ini kamu belajar:</strong> {NUMBER_MISSION_SUCCESS[mission].recap}</p>}
  </div>;
}
