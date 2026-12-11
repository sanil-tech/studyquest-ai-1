import {makeAddSubHentianScripts} from "./tambahTolakAudioHentian.mjs";
export const ADD_SUB_NOTE_LEDA=Object.freeze({});
const scripts=new Map(makeAddSubHentianScripts().map(({id,slots})=>[id,slots]));
export function noteLedaClip(topic,slot){
  const url=ADD_SUB_NOTE_LEDA[topic]?.[slot];
  const script=scripts.get(topic)?.[slot];
  return typeof url==="string"&&typeof script==="string"?{url,script}:null;
}
