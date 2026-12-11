import {LEDA_COUNT_CUES} from "./tambahTolakLedaCueAssets.mjs";

export function audioCountCueAt(key,sequence,clock){
  if(!sequence.length||!clock||!("time" in clock))return {tick:-1,shown:false};
  const cues=LEDA_COUNT_CUES[key];
  if(clock.status==="ended")return {tick:sequence.length,shown:false};
  if(!Number.isFinite(clock.duration))return {tick:-1,shown:false};
  if(cues?.length===sequence.length&&Math.abs(cues.at(-1)[1]-clock.duration)<0.8){
    const tick=cues.findLastIndex(([start])=>clock.time>=start);
    return {tick,shown:tick>=0&&clock.time<cues[tick][0]+(cues[tick][2]??0.62)};
  }
  // For descriptive audio which doesn't pronounce each number, follow the voice's
  // actual playback as a visual guide; never advance during a buffered/paused track.
  const start=Math.min(0.85,clock.duration*.18);
  if(clock.time<start)return {tick:-1,shown:false};
  const end=Math.max(start+.1,clock.duration-.18);
  const tick=Math.min(sequence.length-1,Math.floor((clock.time-start)/(end-start)*sequence.length));
  return {tick,shown:true};
}
