import { NUMBER_WORDS, TEN_REVISION } from "./kenaliTenLearning.mjs";
import { studioBlockContent } from "./studioSubtopicDraft.mjs";

export const TEN_AUDIO_SCOPE = "kenali-ten-leda-v1";
export const TEN_COPY = {
  mission: "Hai! Saya Suku Penyu. Aina dan Adam sedang bermain guli. Jom kita belajar kira guli dan sebut nombornya.",
  demo: "Lihat contoh saya. Setiap guli dikira sekali. Ketik Kira satu lagi dan ikut sebut.",
  guided: "Ketik guli yang bercahaya. Ikut sebut nombornya.",
  practice: "Kira guli satu demi satu. Kemudian pilih angka yang menunjukkan jumlah guli.",
  retry: "Cuba lagi. Ambil masa dan lihat soalan sekali lagi.",
  "practice-retry": "Cuba lagi. Tunjuk setiap guli semasa membilang.",
  recap: "Tunjuk satu guli untuk setiap nombor yang disebut. Nombor terakhir ialah jumlah semuanya. Berapa biji guli? Ketik guli untuk menanda. Sebut jumlahnya, kemudian tekan Semak jumlah.",
  "flash-front": "Berapa biji guli? Ketik guli untuk menanda. Sebut jumlahnya, kemudian tekan Semak jumlah.",
  bonus: "Syabas! Lima soalan sudah selesai. Kamu boleh tamat atau cuba Laluan Rahsia.",
  finish: "Syabas! Kamu sudah berlatih membilang dan menyebut nombor.",
};
const letters=["A","B","C","D"];
export function tenQuestionPresentation(q) {
  const match=/^Apakah nama bagi angka (10|[1-9])\?$/.exec(q.stem);
  if(match) return {prompt:"Lihat angka ini. Apakah sebutannya?", digit:match[1], readOptions:true};
  if(q.visual) return {prompt:q.visual.layout==="scatter"?"Berapa biji guli di sini? Kira setiap guli sekali.":"Berapa biji guli di sini?", readOptions:true};
  return {prompt:q.stem, readOptions:false};
}
// The final object uses an existing total clip that also names the same number.
export function tenCountClip(number, total) {
  return (number === total ? "total-" : "number-") + number;
}
export function tenCountStep(marks, i, count, ordered) {
  if(!Number.isInteger(i)||i<0||i>=count||marks.includes(i)||(ordered&&i!==marks.length)) return marks;
  return [...marks,i];
}
export function tenAudioScripts(blocks) {
  if(!Array.isArray(blocks)) return null;
  const get=type=>studioBlockContent(blocks.find(b=>b.block_type===type));
  if(get("STORY_HOOK").ten_revision!==TEN_REVISION) return null;
  const rows=get("KNOWLEDGE_CHECK").questions;
  if (!Array.isArray(rows)||rows.length!==10) return null;
  const scripts={...TEN_COPY};
  const practice=get("INTERACTIVE_PRACTICE").seed_data?.pairs || [];
  const flash=get("KEY_TAKEAWAY").flashcards || [];
  const totals=new Set([3,6,10,...flash.map(card=>card.count)]);
  NUMBER_WORDS.slice(1).forEach((word,i)=>{
    if(i<9) scripts["number-"+(i+1)] = word+".";
    if(totals.has(i+1)) scripts["total-"+(i+1)] = "Ada "+word+" biji guli. Kita sebut "+word+".";
    if(practice.some(card=>card.count===i+1)) scripts["correct-"+(i+1)] = "Betul. Jawapannya "+word+".";
  });
  for(const [i,q] of rows.entries()) {
    if(!Array.isArray(q.options)||q.options.length!==4||q.options.some(o=>!NUMBER_WORDS.slice(1).includes(o)&&!/^(10|[1-9])$/.test(o))||
       !Number.isInteger(q.correct_index)||q.correct_index<0||q.correct_index>3||typeof q.stem!=="string") return null;
    if(!q.visual&&!/^Apakah nama bagi angka (10|[1-9])\?$/.test(q.stem)&&!NUMBER_WORDS.slice(1).some(w=>q.stem==='Pilih angka bagi “'+w+'”.')) return null;
    const {prompt,readOptions}=tenQuestionPresentation(q);
    scripts["question-"+i]=(i===0?"Jom jawab lima soalan. Ini latihan, bukan ujian. ":i===5?"Selamat datang ke Laluan Rahsia. ":"")+prompt+(readOptions?" Pilihan jawapan. "+q.options.map((o,j)=>letters[j]+". "+(NUMBER_WORDS[Number(o)]||o)+".").join(" "):" Pilih satu angka yang sepadan.");
    const answer=q.options[q.correct_index];
    const word=NUMBER_WORDS[Number(answer)]||answer;
    scripts["answer-"+i]=q.visual?"Betul. Ada "+word+" biji guli.": "Betul. Angka itu disebut "+word+".";
  }
  return scripts;
}
export async function tenAudioPlan(blocks) {
  const scripts=tenAudioScripts(blocks);
  if(!scripts) return null;
  return Object.fromEntries(await Promise.all(Object.entries(scripts).map(async ([id,script])=>{
    const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(TEN_AUDIO_SCOPE+"|"+script));
    return [id,Array.from(new Uint8Array(buf),n=>n.toString(16).padStart(2,"0")).join("")];
  })));
}

