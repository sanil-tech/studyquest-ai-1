import {addSubDemoVoicePlan} from "./tambahTolakDemoLedaPlan.mjs";
const clips=Object.freeze({});
const prefix="https://media.base44.com/files/public/6a3f271e41dc4ee0d0d5abdf/";
const copy=new Map(addSubDemoVoicePlan().map(({id,slots})=>[id,slots]));
export function getAddSubDemoVoice(topic,base,index) {
  const slot=base+"-langkah-"+(index+1);
  const script=copy.get(topic)?.[slot];
  const item=clips[topic]?.[slot];
  return script&&item&&item[0]===script?{url:prefix+item[1],script}:null;
}
export function demoLedaCoverage() {
  return [...copy].reduce((count,[id,slots])=>count+Object.entries(slots).filter(([slot,script])=>clips[id]?.[slot]?.[0]===script).length,0);
}
