import {MissionPersonalGreeting} from "./SukuMissionPersonal";
import {missionInvitation} from "@/lib/sukuMissionCopy.mjs";
import React from "react";
import sukuPortrait from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";

export default function SukuWelcome({ children, action }) {
  return <div className="grid max-w-3xl grid-cols-[3.5rem_minmax(0,1fr)] items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 sm:grid-cols-[4.5rem_minmax(0,1fr)] sm:gap-4 sm:p-4">
    <img src={sukuPortrait} width="72" height="72" alt="Suku Penyu" className="size-14 rounded-full border-2 border-white bg-emerald-100 object-cover sm:size-[72px]"/>
    <div className="min-w-0 space-y-1">
      <p className="text-sm font-bold text-teal-900">Suku Penyu</p>
      <MissionPersonalGreeting/>
      <p className="text-lg leading-relaxed">{missionInvitation(children)}</p>
    </div>
    <div className="col-span-2">{action}</div>
  </div>;
}
