import {ADD_SUB_STORIES} from "./tambahTolakCeritaTahun1.mjs";
import {buildMissionPraise} from "./tambahTolakPujian.mjs";
import {sukuGreeting} from "../../lib/sukuMissionCopy.mjs";

const words=["sifar","satu","dua","tiga","empat","lima","enam","tujuh","lapan","sembilan"];
function speakNumber(n){
  if(n<10)return words[n];
  if(n===10)return "sepuluh";
  if(n===11)return "sebelas";
  if(n<20)return words[n-10]+" belas";
  if(n===100)return "seratus";
  return words[Math.floor(n/10)]+" puluh"+(n%10?" "+words[n%10]:"");
}
export function ledaReadText(text) {
  return text.replace(/\b\d{1,3}\b/g, digits=>Number(digits)<=100?speakNumber(Number(digits)):digits)
    .replaceAll(" + "," tambah ").replaceAll(" − "," tolak ").replaceAll(" = "," sama dengan ")
    .replaceAll(":",".").replace(/\s+/g," ").trim();
}
// Reusable tracks are public audio; do not accept a pupil name here.
export function buildAddSubLedaMissionScript(topic,part){
  const story=Object.hasOwn(ADD_SUB_STORIES,topic)?ADD_SUB_STORIES[topic]:null;
  if(!story)return null;
  if(part==="opening")return ledaReadText([sukuGreeting(),story.opening,story.challenge].join(" "));
  const praise=buildMissionPraise(topic);
  if(part==="closing"&&praise)return ledaReadText([praise.greeting,story.closing,"Hari ini kamu belajar.",praise.learning].join(" "));
  return null;
}
