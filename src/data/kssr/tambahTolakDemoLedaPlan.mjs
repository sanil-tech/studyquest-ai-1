import {ADD_SUB_CHAPTER} from "./tambahTolakTahun1.mjs";
import {buildAddSubDemo,buildPencilPlaceIntro,buildPracticeDemo} from "./tambahTolakDemo.mjs";
import {sayLeda} from "./tambahTolakAudioHentian.mjs";

export function addSubDemoVoicePlan() {
  return ADD_SUB_CHAPTER.map(topic=>{
    const slots={};
    topic.worked.forEach((w,i)=>{
      const demo=topic.id==="tambah-mudah"&&i===0?buildPencilPlaceIntro():buildAddSubDemo(w.visual,topic.id);
      demo?.forEach((frame,j)=>{slots["teroka-"+(i+1)+"-langkah-"+(j+1)]=sayLeda(frame.lead);});
    });
    buildPracticeDemo(topic.practice,topic.id)?.forEach((frame,j)=>{slots["cuba-langkah-"+(j+1)]=sayLeda(frame.lead);});
    return {id:topic.id,slots};
  });
}
