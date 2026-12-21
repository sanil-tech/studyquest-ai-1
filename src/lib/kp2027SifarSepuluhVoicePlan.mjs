import {practice,practiceTransfer,practiceHints,reinforcement,sifarSukuDialogue,word} from "./kp2027SifarSepuluh.mjs";

export const replaceVoiceScripts={
 "kp-sapaan":"Hai, saya Suku Penyu. Hari ini kita kenal sifar dan sepuluh.",
 "story-mission":sifarSukuDialogue.mission,
 "table-materials":"Kalau ada bahan, ambil dua bekas dan sepuluh pensel. Kalau tiada, kita boleh terus buka peti pada skrin.",
 "table-empty":"Lihat dalam bekas pertama. Biarkan kosong.",
 "table-count":"Masukkan pensel satu demi satu ke dalam bekas kedua. Ikut bilang.",
 "story-open-aina":sifarSukuDialogue.openAina,
 "story-open-adam":sifarSukuDialogue.openAdam,
 "story-aina-look":sifarSukuDialogue.ainaLook,
 "story-aina-reveal":sifarSukuDialogue.ainaReveal,
 "story-adam-look":sifarSukuDialogue.adamLook,
 "story-adam-total":sifarSukuDialogue.adamTotal,
 "story-adam-fallback":"Gambar peti tak dapat dibuka. Kita boleh kira guli di bawah. Jom kira sama-sama.",
 "group-before":"Lihat Rumah Sa. Ada sembilan biji guli. Ketik Tambah satu guli.",
 "group-arrival":"Lihat, satu guli lagi tiba di ruang depan. Semuanya ada sepuluh. Jom kumpulkan!",
 "group-gather":"Rapatkan kesemua sepuluh guli.",
 "group-travel":"Satu kumpulan sepuluh bergerak ke Rumah Puluh.",
 "group-one-ten":"Di Rumah Puluh, ada satu kumpulan. Inilah satu puluh.",
 "group-zero-ones":"Lihat Rumah Sa. Tiada guli yang tinggal. Sebut sifar sa.",
 "group-result":"Satu puluh dan sifar sa. Jumlahnya masih sepuluh.",
 "writing-try":"Sebut bilangannya. Tulis angka dan nama nombor pada kertas.",
 "core-intro":"Sekarang, jom jawab enam soalan. Pilih satu jawapan setiap kali.",
 "choices-intro":"Ini pilihan kamu.",
 "feedback-retry":"Cuba lagi. Tengok rajah itu sekali lagi.",
 "feedback-zero":"Betul! Bekasnya masih ada, tetapi tiada isi. Bilangannya sifar.",
 "feedback-ten":"Wah, betul! Semuanya sepuluh.",
 "feedback-nine":"Betul! Semuanya sembilan.",
 "feedback-place":"Betul! Satu kumpulan sepuluh ialah satu puluh. Tiada yang tinggal di luar. Jadi, sifar sa.",
 "feedback-match":"Bijak! Bekas ini sepadan dengan angka itu.",
 "reason-a":"Tunjuk dalam peti Aina. Macam mana kamu tahu bilangannya sifar?",
 "reason-b":"Susun sepuluh pensel dengan dua cara. Adakah bilangannya berubah? Kira dan terangkan kepada rakan atau penjaga.",
 "story-finish":sifarSukuDialogue.finish,
 "finish-transfer":"Di sekeliling kamu, cari satu bekas kosong. Kemudian, tunjuk satu kumpulan sepuluh benda.",
 "story-continue":"Jom teruskan.",
 "p0-hint":practiceHints.p0,
 "p10-hint":practiceHints.p10,
 "p-place-hint":practiceHints["p-place"],
};
const names={guli:"biji guli",pensel:"batang pensel",butang:"biji butang",batang:"batang aiskrim"};
// Audio-only spelling of letter names; keep printed labels A, B, C. See DBP Pedoman Umum Ejaan Bahasa Melayu §1.A.
const labels={A:"é",B:"bi",C:"si"};
const all=[...practice,...practiceTransfer,...reinforcement];
function optionFor(q,v,idx) {
 if(q.pictures)return ["opt-box-"+Object.keys(labels)[idx],"Bekas "+Object.values(labels)[idx]+"."];
 if(q.place){
   const [t,u]=v.split(":").map(Number);
   const group=q.object==="guli";
   return ["opt-"+(group?"guli-":"ikat-")+t+"-"+u,word[t]+(group?" kumpulan dan ":" ikat dan ")+word[u]+(group?" biji guli di luar.":" batang di luar.")];
 }
 return [v>0&&v<10?"number-"+v:"option-"+v,word[v]+"."];
}
export function questionCueTracks(q) {
 if(!q)return [];
 return [{key:q.id+"-ask"},{key:"choices-intro"},...(q.pictures??q.options).map((value,option)=>({key:optionFor(q,value,option)[0],option}))];
}
export function feedbackCue(q,value,{guided=false}={}) {
 if(value!==q.answer)return guided&&practiceHints[q.id]?q.id+"-hint":"feedback-retry";
 return q.place?"feedback-place":q.pictures?"feedback-match":q.count===0?"feedback-zero":q.count===9?"feedback-nine":"feedback-ten";
}
for(const q of all) {
 replaceVoiceScripts[q.id+"-ask"]=q.place?(q.object==="guli"?"Lihat rajah. Berapa kumpulan guli? Berapa biji guli di luar?":"Lihat rajah. Berapa ikat? Berapa batang di luar?"):
 q.pictures?"Bekas mana sepadan dengan angka "+word[q.digit]+"?":"Berapa "+names[q.object||"guli"]+" di dalam bekas?";
 (q.pictures??q.options).forEach((v,i)=>{const [key,script]=optionFor(q,v,i);if(!key.startsWith("number-"))replaceVoiceScripts[key]=script;});
}
Object.freeze(replaceVoiceScripts);
