import {studioAudioUrl} from "../../../base44/shared/studioVerifiedContracts.mjs";

const BLUE="Hujung kiri reben biru", YELLOW="Hujung kiri reben kuning";
const prefix="cuba-0-1";
const oldYellow=prefix+"-pilihan-1", soloYellow=prefix+"-pilihan-0";

// This is a guided movement, not a fresh assessment question. Leave the blue
// end visible on the line but no longer actionable after it has been aligned.
// Retain the authored task for production and retain both practice comparisons.
export function prepareRibbonPracticePreview(media,live=false){
 const a=media?.practice?.[0], next=a?.steps?.[1];
 if(live||media?.releaseReady===true||media?.format!=="studio-suku-draft-v1"||media?.diagrams!=="sukatan-v1"||
  media?.kind!=="kenali-panjang"||a?.interaction!=="align"||a.visual?.mode!=="align"||a.steps?.[0]?.target!==BLUE||
  next?.target!==YELLOW||next.options?.length!==2||next.options[0]!==BLUE||next.options[1]!==YELLOW||
  media.scripts?.[oldYellow]!==YELLOW+".")return media;
 const scripts={...media.scripts,[soloYellow]:media.scripts[oldYellow]};
 const clips={...media.clips};
 if(studioAudioUrl(clips[oldYellow]))clips[soloYellow]=clips[oldYellow];else delete clips[soloYellow];
 delete clips[oldYellow];delete scripts[oldYellow];
 // A composite containing the obsolete blue recording must never play. Use
 // the existing exact yellow singleton; the spoken instruction remains intact.
 const choiceTakes={...media.choiceTakes};delete choiceTakes[prefix];
 const steps=a.steps.map((step,i)=>i===1?{...step,options:[YELLOW],guidedSingleAction:true}:step);
 return {...media,scripts,clips,choiceTakes,practice:media.practice.map((task,i)=>i===0?{...task,steps}:task)};
}
