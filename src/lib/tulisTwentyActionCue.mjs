// A cue is visual only; it never answers or advances for a pupil.
export function tulisTwentyActionCue({active,enabled,speaking,failed,hasClip}) {
 if(!active||speaking)return undefined;
 return enabled&&!failed&&hasClip?"ready":"quiet";
}
