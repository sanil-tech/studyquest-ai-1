import {isSHA256,verifyExistingAudio} from "./storyDiagramPreflight.mjs";
import {studioAudioUrl} from "../../base44/shared/studioVerifiedContracts.mjs";

function sameWindows(actual,stored,duration){
 return Array.isArray(actual)&&Array.isArray(stored)&&actual.length===stored.length&&actual.length>=2&&stored.every((p,i)=>{
  const q=actual[i];return Array.isArray(p)&&p.length===2&&Array.isArray(q)&&q.length===2&&
   p.every(Number.isFinite)&&p[0]>=0&&p[0]<p[1]&&p[1]<=duration&&(i===0||stored[i-1][1]<=p[0])&&q[0]===p[0]&&q[1]===p[1];
 });
}
const manuallyHeld=r=>typeof r==="string"&&/rejected|withdrawn|ditolak|blocked/i.test(r);
const cleanCounts=()=>({verifiedSingletons:0,matchingHashPending:0,groupedSlots:0,unmatchedSlots:0,voiceHeldSlots:0,groupedRecordings:0,groupVoiceFlags:0});

// A grouped take must match the runtime-selected URL, current exact scripts and validated windows.
// Its stored digest is manifest evidence only, never a stand-alone rehash or listening verdict.
export async function auditStoryDiagramAudio(source,{singleton,grouped}={}){
 if(!source.packet||!source.ledger)return source;
 const verified=await verifyExistingAudio(source,singleton);
 const ledger=new Map(source.ledger.flatMap(r=>Object.entries(r.audio??{})));
 const takes=new Map();
 for(const r of source.ledger){
  for(const [prefix,take] of Object.entries(r.choiceTakes??{}))takes.set(prefix,{r,take});
  if(r.choiceTake?.stemKey?.endsWith("-stem"))takes.set(r.choiceTake.stemKey.slice(0,-5),{r,take:r.choiceTake});
 }
 const grouping=new Map(), groups=new Map();
 for(const [prefix,{r,take}] of takes){
  const record=grouped?.[prefix];
  if(!record||record.url!==take?.url||!studioAudioUrl(record.url)||!isSHA256(record.sha256)||record.voice!=="Leda"||record.model!=="gemini_3_8_flash_tts"||
   !Number.isFinite(record.duration_seconds)||record.duration_seconds<=0||!sameWindows(take.windows,record.windows,record.duration_seconds))continue;
  const stemKey=prefix.startsWith("soalan-")?prefix+"-stem":prefix;
  if(stemKey!==take.stemKey)continue;
  const options=Object.keys(r.audio??{}).filter(k=>k.startsWith(prefix+"-pilihan-"));
  if(options.length!==take.windows.length||options.some((k,i)=>k!==prefix+"-pilihan-"+i))continue;
  const split=record.pilot_stem===true;
  if(Boolean(take.intro)!==split||split&&r.audio?.[stemKey]?.clip!==take.intro)continue;
  const slots=split?options:[stemKey,...options];
  if(!Array.isArray(record.segments)||record.segments.length!==slots.length||
   slots.some((k,i)=>!r.audio?.[k]?.script||r.audio[k].script!==record.segments[i]))continue;
  groups.set(prefix,record);
  for(const k of slots)grouping.set(k,prefix);
 }
 const pending=new Set((verified.audioPending??[]).map(a=>a.slot));
 const counts=cleanCounts(), slots={}, countedGroups=new Set(), flaggedGroups=new Set();
 for(const [k,a] of ledger){
  const prefix=grouping.get(k), group=prefix?groups.get(prefix):null;
  const activeReceipt=singleton?.mission===source.packet.mission?singleton.slots?.[k]:null;
  const voiceHeld=manuallyHeld(activeReceipt?.voiceReview)||manuallyHeld(group?.review);
  // Exclusive categories: never count a group if a singleton is already playable.
  const status=voiceHeld?"voiceHeldSlots":a.clip?pending.has(k)?"matchingHashPending":"verifiedSingletons":group?"groupedSlots":"unmatchedSlots";
  if(status==="groupedSlots"&&group){countedGroups.add(group.url);if(group.review!=="technical-timing-validated")flaggedGroups.add(group.url);}
  counts[status]++;
  slots[k]={status,...(group?{take:prefix,review:group.review??"not-recorded"}:{})};
 }
 counts.groupedRecordings=countedGroups.size;
 counts.groupVoiceFlags=flaggedGroups.size;
 // Leave the shared release gate unchanged; grouped coverage is not proof of voice acceptance.
 return {...verified,verifiedAudioSlots:verified.verifiedAudioSlots??0,audioInventory:{...counts,total:ledger.size},audioInventorySlots:slots,...(counts.voiceHeldSlots?{audioVoiceReview:"not_verified"}:{})};
}
