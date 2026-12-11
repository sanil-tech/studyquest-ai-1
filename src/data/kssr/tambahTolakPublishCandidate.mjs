import {ADD_SUB_CHAPTER,ADD_SUB_PROJECTS} from "./tambahTolakTahun1.mjs";
import {ADD_SUB_STORIES} from "./tambahTolakCeritaTahun1.mjs";
import {ADD_SUB_STORY_MEDIA} from "./tambahTolakCeritaMedia.mjs";
import {ADD_SUB_MEMORY_CARDS} from "./tambahTolakKadIngat.mjs";
import {ADD_SUB_LEDA_AUDIO} from "./tambahTolakLedaAudio.mjs";
import {buildAddSubLedaMissionScript} from "./tambahTolakLedaPlan.mjs";
import {makeAddSubHentianScripts} from "./tambahTolakAudioHentian.mjs";
import {noteLedaClip} from "./tambahTolakLedaHentianAssets.mjs";
import {addSubDemoVoicePlan} from "./tambahTolakDemoLedaPlan.mjs";
import {getAddSubDemoVoice} from "./tambahTolakDemoLedaAssets.mjs";
import {buildMissionPraise} from "./tambahTolakPujian.mjs";
import {ADD_SUB_TRANSFER} from "./tambahTolakSemakTahun1.mjs";

export const ADD_SUB_PRODUCTION_TOPIC="6a67751abb108f8219842e84";
export const ADD_SUB_PRODUCTION_SUBJECT="6a3f275441dc4ee0d0d5abe9";
const app="6a3f271e41dc4ee0d0d5abdf";
const base="https://media.base44.com/files/public/"+app+"/";
const complete=(asset,exact)=>asset?.script===exact&&asset?.url?.startsWith(base);

/** Builds a draft candidate only. Voice and real pupil acceptance are separate release gates. */
export function makeAddSubPublishCandidate(){
  const notes=new Map(makeAddSubHentianScripts().map(x=>[x.id,x.slots]));
  const demos=new Map(addSubDemoVoicePlan().map(x=>[x.id,x.slots]));
  let slots=0;
  const topics=ADD_SUB_CHAPTER.map((topic,position)=>{
    const {id,title,dskp,alignment,worked,core,bonus,practice,teacherExtension,extension}=topic;
    const narration={};
    for(const part of ["opening","closing"]){
      const clip=ADD_SUB_LEDA_AUDIO[id]?.[part];
      if(!complete(clip,buildAddSubLedaMissionScript(id,part)))throw Error(id+":"+part);
      narration[part]=clip;
    }
    for(const [key,script] of Object.entries(notes.get(id)??{})){
      const clip=noteLedaClip(id,key);
      if(!complete(clip,script))throw Error(id+":"+key);
      narration[key]=clip;
    }
    for(const [key,script] of Object.entries(demos.get(id)??{})){
      const [scope,index]=key.split("-langkah-");
      const clip=getAddSubDemoVoice(id,scope,Number(index)-1);
      if(!complete(clip,script))throw Error(id+":"+key);
      narration[key]=clip;
    }
    slots+=Object.keys(narration).length;
    if(core.length!==5||bonus.length!==5)throw Error(id+": bank soalan tidak lengkap");
    return {id,sort:position+1,title,sp:dskp[0],dskp,alignment,
      story:ADD_SUB_STORIES[id],art:ADD_SUB_STORY_MEDIA[id],worked,practice,
      memory:ADD_SUB_MEMORY_CARDS[id],core,bonus,praise:buildMissionPraise(id),extension,
      teacher:{transfer:ADD_SUB_TRANSFER[id],enrichment:teacherExtension,
        activities:ADD_SUB_PROJECTS.filter(p=>p.after===id)},
      narration};
  });
  if(topics.length!==12||slots!==693)throw Error("Pakej audio tidak lengkap.");
  return {format:"studyquest-add-sub-candidate-v1",appId:app,topicId:ADD_SUB_PRODUCTION_TOPIC,
    subjectId:ADD_SUB_PRODUCTION_SUBJECT,status:"draft",slots,topics};
}
