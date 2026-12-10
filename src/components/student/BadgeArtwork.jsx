import React from "react";
import langkahPertama from "@/assets/badges/langkah-pertama.webp";
import { FIRST_MISSION_BADGE } from "../../../base44/shared/firstMissionBadge.mjs";

const images = {
  [FIRST_MISSION_BADGE.id]: langkahPertama,
};

export function hasBadgeArtwork(badge) {
  return Object.hasOwn(images, badge?.id);
}

export default function BadgeArtwork({ badge, earned = true, className = "" }) {
  return hasBadgeArtwork(badge) ? (
    <img
      src={images[badge.id]}
      alt=""
      aria-hidden="true"
      width="384"
      height="384"
      className={`block object-contain ${earned ? "" : "opacity-45 grayscale"} ${className}`}
    />
  ) : <span aria-hidden="true" className={className}>{earned ? badge?.icon || "🏅" : "🔒"}</span>;
}
