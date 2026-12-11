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
     .replace(/\s+/g," ").trim();
}
const openingOverrides={
  "tambah-lagi":"Suku ada dua puluh tujuh biji benih: dua paket penuh, dengan sepuluh biji dalam setiap paket, dan tujuh biji longgar. Aina bawa lapan biji lagi. Bantu Suku isi satu paket baharu dengan sepuluh biji. Berapa biji benih semuanya?",
  "kenali-tolak":"Suku sediakan tujuh biskut di pondok rehat. Adam mahu ambil tiga untuk rakannya. Bantu Suku kira berapa biskut yang tinggal.",
  "tolak-lagi":"Aina perlukan tujuh jalur reben untuk menghias kelas. Kotak Suku ada empat puluh dua jalur: empat ikat dan dua jalur longgar. Setiap ikat ada sepuluh jalur. Dua jalur longgar belum cukup. Bantu Suku buka satu ikat, beri tujuh jalur kepada Aina dan kira baki.",
};
// Reusable tracks are public audio; do not accept a pupil name here.
export function buildAddSubLedaMissionScript(topic,part){
  const story=Object.hasOwn(ADD_SUB_STORIES,topic)?ADD_SUB_STORIES[topic]:null;
  if(!story)return null;
  if(part==="opening")return ledaReadText([sukuGreeting(),openingOverrides[topic]||[story.opening,story.challenge].join(" ")].join(" "));
  const praise=buildMissionPraise(topic);
  if(part==="closing"&&praise)return ledaReadText([praise.greeting,story.closing,"Hari ini kamu belajar:",praise.learning].join(" "));
  return null;
}
