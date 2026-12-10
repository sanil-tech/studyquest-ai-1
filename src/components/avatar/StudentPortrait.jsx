import React, { useState } from "react";
import { resolveCssAvatar } from "@/lib/avatarSystem";
import { studentPortrait } from "@/lib/studentPortrait.mjs";

export default function StudentPortrait({ profile, className = "size-12 rounded-xl text-xl", allowPhoto = true, placeholder = "🦧" }) {
  const [broken, setBroken] = useState("");
  const resolved = studentPortrait(profile, resolveCssAvatar, { allowPhoto, placeholder });
  const fallback = resolved.kind === "photo" ? resolved.fallback : resolved;
  const src = resolved.kind === "photo" && broken !== resolved.src ? resolved.src : null;
  return <span aria-hidden="true" className={`relative grid shrink-0 place-items-center overflow-hidden ${className} ${!src && fallback.bg ? "bg-gradient-to-br " + fallback.bg : "bg-[#EDF6EE] text-[#173F2D]"}`}>
    {src ? <img src={src} alt="" draggable={false} referrerPolicy="no-referrer" className="absolute inset-0 size-full object-cover"
      onError={() => setBroken(src)} /> : <span className="select-none">{fallback.emoji}</span>}
  </span>;
}
