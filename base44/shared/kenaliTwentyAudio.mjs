import { NUMBER_NAMES, readTwentyJourney } from "./kenaliTwentyLearning.mjs";
export const TWENTY_APP="6a3f271e41dc4ee0d0d5abdf";
export const TWENTY_DRAFT_ID="6b1785feeb9626a5e521f752";
export const TWENTY_COPY={
 greeting:"Hai, saya Suku Penyu. Jom bilang guli bersama saya!",
 mission:"Lihat dua bekas guli. Jom bilang guli dari bekas pertama ke bekas kedua.",
 guide:"Ketik guli dalam bingkai. Ikut sebut.",
 ten:"Bekas pertama ada sepuluh. Sambung dengan sebelas di bekas kedua.",
 practice:"Ketik guli dalam bingkai, satu demi satu.",
 check:"Sebut jumlahnya. Kemudian tekan Semak jumlah.",
 bridge:"Lihat dua bekas. Satu bekas ada sepuluh. Ada tiga lagi. Semuanya tiga belas.",
 bridgeTry:"Dengar atau baca. Ketik angka bagi nombor sebelas.",
 bridgeRight:"Betul. Angka ini ialah sebelas.",
 bridgeHint:"Cuba lagi. Cari angka yang sepadan dengan nama nombor itu.",
 flash:"Bilang guli dalam kedua-dua bekas. Kemudian tekan Semak jumlah.",
 bonus:"Lima latihan selesai! Kamu boleh tamat atau cuba lima soalan pilihan.",
 finish:"Syabas! Kamu sudah membilang dan menyebut nombor sebelas hingga dua puluh.",
};
const small=["","satu","dua","tiga","empat","lima","enam","tujuh","lapan","sembilan","sepuluh"];
export function twentyWord(n){return n<=10 ? small[n] : NUMBER_NAMES[n-11];}
export function twentyTotal(n){
 return n===20?"Setiap bekas ada sepuluh. Semuanya dua puluh.":
   "Satu bekas ada sepuluh. Ada "+twentyWord(n-10)+" lagi. Semuanya "+twentyWord(n)+".";
}
export const twentyQuizPrompt={
 count:"Bilang guli dalam kedua-dua bekas. Ketik jumlahnya.",
 name:"Lihat angka ini. Ketik perkataan yang sepadan.",
 digit:"Dengar atau baca nama nombor. Ketik angka yang sepadan."
};
export function twentySayAnswer(q) {
 return "Betul. "+(q.skill==="count"?twentyTotal(q.number):"Angka "+twentyWord(q.number)+" disebut "+twentyWord(q.number)+".");
}
export function twentyAudioScripts(blocks){
 const draft=readTwentyJourney(blocks);
 if(!draft)return null;
 const scripts={...TWENTY_COPY,misi:TWENTY_COPY.greeting+" "+TWENTY_COPY.mission};
 delete scripts.greeting;delete scripts.mission;
 for(let i=1;i<=19;i++)if(i!==10)scripts["number-"+i]=twentyWord(i)+".";
 for(const n of [11,12,13,15,19,20])scripts["total-"+n]=twentyTotal(n);
 draft.blocks[5].content.questions.forEach((q,i)=>{
  const options=q.skill==="digit"?" "+q.cue+".": " Pilihan jawapan. "+q.options.map((o,j)=>["A","B","C","D"][j]+". "+(q.skill==="count"?twentyWord(Number(o)):o)+".").join(" ");
  scripts["question-"+i]=twentyQuizPrompt[q.skill]+options;
  scripts["answer-"+i]=twentySayAnswer(q);
  scripts["hint-"+i]="Cuba lagi. "+q.hint;
 });
 return scripts;
}
export async function twentyAudioPlan(blocks){
 const scripts=twentyAudioScripts(blocks);
 if(!scripts)return null;
 return Object.fromEntries(await Promise.all(Object.entries(scripts).map(async ([k,t])=>{
  const binary=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("twenty-leda-r1|"+t));
  return [k,Array.from(new Uint8Array(binary),b=>b.toString(16).padStart(2,"0")).join("")];
 })));
}
export function twentyAsset(asset,hash){
 if(!hash||asset?.voice!=="leda"||asset.hash!==hash)return false;
 try{
  const u=new URL(asset.url);
  return u.protocol==="https:" && !u.username && !u.password &&
   ((u.hostname==="media.base44.com" && u.pathname.startsWith("/files/public/"+TWENTY_APP+"/")) ||
    (u.hostname==="base44.app" && (u.pathname.startsWith("/api/apps/"+TWENTY_APP+"/files/mp/public/"+TWENTY_APP+"/") ||
    u.pathname.startsWith("/files/public/"+TWENTY_APP+"/"))));
 }catch{return false;}
}
