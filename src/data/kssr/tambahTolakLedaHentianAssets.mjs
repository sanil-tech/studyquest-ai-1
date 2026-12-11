import {makeAddSubHentianScripts} from "./tambahTolakAudioHentian.mjs";
// Replaced by the verification step when the recordings are ready.
export const ADD_SUB_NOTE_LEDA=Object.freeze({});
const scripts=new Map(makeAddSubHentianScripts().map(({id,slots})=>[id,slots]));

export function noteLedaScriptFingerprint(script) {
  let hash=2166136261;
  for(let i=0;i<script.length;i++)hash=Math.imul(hash^script.charCodeAt(i),16777619);
  return (hash>>>0).toString(36);
}

export function noteLedaClip(topic,slot){
  const item=ADD_SUB_NOTE_LEDA[topic]?.[slot];
  const script=scripts.get(topic)?.[slot];
  if(!Array.isArray(item)||typeof script!=="string")return null;
  const [url,fingerprint]=item;
  return typeof url==="string"&&noteLedaScriptFingerprint(script)===fingerprint?{url,script}:null;
}
