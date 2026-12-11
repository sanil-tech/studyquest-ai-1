import {ADD_SUB_CHAPTER} from "./tambahTolakTahun1.mjs";
import {ADD_SUB_STORIES} from "./tambahTolakCeritaTahun1.mjs";
import {ADD_SUB_MEMORY_CARDS} from "./tambahTolakKadIngat.mjs";
import {ledaReadText} from "./tambahTolakLedaPlan.mjs";

const signs={"+":"tanda tambah","＋":"tanda tambah","−":"tanda tolak","-":"tanda tolak","=":"tanda sama dengan","＝":"tanda sama dengan"};
export const sayLeda=(value)=>ledaReadText(signs[value]||String(value))
  .replace(/□/g,"kotak kosong").replace(/\s+[–—]\s+/g,", ").replace(/→/g,", kemudian ").replace(/×/g," darab ").replace(/\s+/g," ").trim();
const sentence=(value)=>/[.!?]$/.test(value)?value:value+".";
function questionScripts(result,prefix,q){
  result[prefix]=sayLeda(sentence(q.stem)+" Pilihan jawapan. "+q.choices.map(x=>sentence(sayLeda(x))).join(" "));
  result[prefix+"-petunjuk"]=sayLeda("Cuba lagi. "+q.hint);
  result[prefix+"-jawapan"]=sayLeda("Betul. "+q.feedback);
}
export function makeAddSubHentianScripts(){
  return ADD_SUB_CHAPTER.map(topic=>{
    const result={};
    topic.worked.forEach((w,i)=>{result["teroka-"+(i+1)]=sayLeda((i===0?ADD_SUB_STORIES[topic.id].bridge+" ":"")+w.say);});
    ADD_SUB_MEMORY_CARDS[topic.id].forEach((card,i)=>{
      result["ingat-"+(i+1)]=sayLeda(card.front);
      result["ingat-"+(i+1)+"-jawapan"]=sayLeda(card.back);
    });
    questionScripts(result,"cuba",topic.practice);
    for(const [group,bank] of [["teras",topic.core],["bonus",topic.bonus]]){
      bank.forEach((q,i)=>questionScripts(result,group+"-"+(i+1),q));
    }
    return {id:topic.id,slots:result};
  });
}
