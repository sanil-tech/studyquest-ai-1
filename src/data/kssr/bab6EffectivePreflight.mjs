import {validateStoryDiagramPreflight} from "../../lib/storyDiagramPreflight.mjs";
import {effectiveBab6Preview,bab6ActiveAudio,checkKenaliJisimEffective} from "./bab6EffectivePreview.mjs";

export function validateEffectiveBab6Preflight(raw,questions){
 const {media,questions:bank}=effectiveBab6Preview(raw,questions);
 if(!media?.preflight)return validateStoryDiagramPreflight(media,bank);
 const active=bab6ActiveAudio(media), audioEvidence={...media.preflight.audioEvidence};
 // The runtime adapter already verified exact text for replacements and shifted only
 // validated same-copy choices. This is an active binding, not a hash/listening receipt.
 const inherited=Object.entries(raw.preflight.audioEvidence??{});
 for(const [id,{route,text,url}] of Object.entries(active.slots)){
  if(route!=="solo"||audioEvidence[id]?.text===text&&audioEvidence[id]?.url===url)continue;
  if(media.draftAudioCorrections?.includes(id)||inherited.some(([,a])=>a?.text===text&&a.url===url))audioEvidence[id]={text,url};
 }
 const result=validateStoryDiagramPreflight({...media,preflight:{...media.preflight,audioEvidence}},bank);
 const errors=[...result.errors,...checkKenaliJisimEffective(media)];
 return {...result,errors,authoring:errors.length===0,runtimeAudioInventory:active.counts,
  packet:result.packet?{...result.packet,runtimeAudioBindings:active}:null};
}
