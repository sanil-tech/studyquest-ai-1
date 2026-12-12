// A stale clip, a mute toggle, or initial render must never trigger motion.
export function sukuActionCue({key,endedKey,enabled,hasAudio=true}) {
 if(!enabled||!hasAudio)return "quiet";
 return key&&endedKey===key?"ready":undefined;
}
