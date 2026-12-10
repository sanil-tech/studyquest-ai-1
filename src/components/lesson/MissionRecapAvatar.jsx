import React,{createContext,useContext} from "react";
import { UserRound } from "lucide-react";
import { resolveCssAvatar } from "@/lib/avatarSystem";
import { missionRecapAvatar } from "@/lib/missionRecapAvatar.mjs";

const RecapAvatarContext=createContext(null);

export function MissionRecapAvatarProvider({profile,children}){
  return <RecapAvatarContext.Provider value={missionRecapAvatar(profile,resolveCssAvatar)}>{children}</RecapAvatarContext.Provider>;
}

export default function MissionRecapAvatar(){
  const avatar=useContext(RecapAvatarContext);
  return <span className={"grid size-11 shrink-0 place-items-center overflow-hidden rounded-full border border-teal-200 text-xl text-teal-800 "+(avatar?.bg?"bg-gradient-to-br "+avatar.bg:avatar?"bg-white":"bg-teal-50")}
    data-recap-avatar={avatar?"profile":"placeholder"} aria-hidden="true">
    {avatar?<span>{avatar.emoji}</span>:<UserRound className="size-5"/>}
  </span>;
}
