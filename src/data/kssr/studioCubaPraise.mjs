export const CUBA_PRAISE_TEXT=Object.freeze(["Wah, pandainya!","Wah, bijaknya!","Betul!"]);
const lessonOrder=Object.freeze(["kenali-jisim","kenali-panjang","ukur-panjang","ukur-jisim","kenali-cecair","sukat-cecair","selesaikan-sukatan"]);
const urlOK=u=>typeof u==="string"&&/^https:\/\/media\.base44\.com\/files\/public\/6a3f271e41dc4ee0d0d5abdf\/[\w.-]+\.(?:wav|audio)$/.test(u);
export function cubaPraiseFor(media,{live=false,phase,taskIndex,done,wonTask,assets={}}={}){
 const i=lessonOrder.indexOf(media?.kind);
 if(live||phase!==2||!done||wonTask!==taskIndex||!Number.isSafeInteger(taskIndex)||taskIndex<0||
  media?.format!=="studio-suku-draft-v1"||media.diagrams!=="sukatan-v1"||media.releaseReady!==false||i<0)return null;
 const index=(i+taskIndex)%CUBA_PRAISE_TEXT.length,text=CUBA_PRAISE_TEXT[index],a=assets[index];
 const url=a?.text===text&&a.voice==="Leda"&&a.model==="gemini_3_8_flash_tts"&&/^[a-f0-9]{64}$/.test(a.wavSha256??"")&&Number.isFinite(a.duration)&&a.duration>.25&&urlOK(a.url)?a.url:null;
 return {text,url,key:"cuba-pujian-"+index+"-"+taskIndex};
}

