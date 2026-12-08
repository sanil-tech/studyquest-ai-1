import { readTulisDraft } from "./tulisTwenty.mjs";
export const TULIS_DRAFT_ID="6b179513ddea3eb914b69fa6";
export const TULIS_APP="6a3f271e41dc4ee0d0d5abdf";
export const WRITING_WORDS=["sebelas","dua belas","tiga belas","empat belas","lima belas","enam belas","tujuh belas","lapan belas","sembilan belas","dua puluh"];
const single=["sifar","satu","dua","tiga","empat","lima","enam","tujuh","lapan","sembilan"];
export const WRITING_COPY={
 misi:"Hai, saya Suku Penyu. Bekas guli saya belum berlabel. Boleh kamu bantu? Tulis angka di atas. Tulis nama nombor di bawah.",
 "extra-open":"Pilih nombor untuk lihat cara menulisnya.",
 "paper-11":"Tulis angka sebelas. Tulis nama nombor di bawah.",
 "paper-14":"Tulis angka empat belas. Tulis nama nombor di bawah.",
 "paper-20":"Tulis angka dua puluh. Tulis nama nombor di bawah.",
 "paper-next":"Bandingkan tulisan kamu. Semak bentuk angka, ejaan dan ruang.",
 "quiz-bonus":"Lima latihan selesai! Kamu boleh tamat sekarang atau cuba lima soalan lagi.",
 finish:"Syabas, pembuat label! Terima kasih kerana membantu Suku. Cuba sebut. Saya boleh tulis nombor sebelas hingga dua puluh dalam angka dan perkataan.",
 workshop:"Jom buat sepuluh label nombor untuk bengkel kita! Buat label sebelas hingga lima belas dahulu. Sambung enam belas hingga dua puluh apabila kamu sedia. Tulis angka di atas dan nama nombor di bawah. Jika ada ibu bapa atau guru, tunjuk tulisan kamu.",
 "empty":"Taip jawapan dahulu.",
 "two-digits":"Taip dua angka tanpa ruang.",
 "retry-digits":"Belum tepat. Baca nombor sekali lagi dan semak susunan angka.",
 "join-word":"Tulis sebagai satu perkataan, tanpa ruang.",
 "word-space":"Letakkan satu ruang antara dua perkataan.",
 "retry-word":"Belum tepat. Semak ejaan setiap perkataan, kemudian cuba lagi.",
};
export function writingFeedback(result){
 return Object.keys(WRITING_COPY).find(k=>WRITING_COPY[k]===result.message)||"retry-word";
}
export function writingPrompt(task,flash=false){
 if(task.format==="angka")return (flash?"Tulis nombor ini dalam angka. ":"Taip nombor ini dalam angka. ")+task.cue+".";
 return (flash?"Lihat angka ini. Tulis nombor dalam perkataan.":"Lihat angka ini. Taip nombor dalam perkataan.");
}
export function writingAnswer(n){
 const d=String(n).split("").map(x=>single[Number(x)]).join(", kemudian ");
 return "Untuk angka, tulis "+d+". Dalam perkataan, "+WRITING_WORDS[n-11]+".";
}
export function writingModel(n){
 const d=String(n).split("").map(x=>single[Number(x)]);
 const [first,last]=WRITING_WORDS[n-11].split(" ");
 return "Mulakan pada titik jingga. Tulis "+d[0]+" dahulu, kemudian "+d[1]+". Ikut anak panah. "+(last?"Tulis "+first+", tinggalkan satu ruang, kemudian tulis "+last+".":"Tulis sebelas sebagai satu perkataan.");
}
export function tulisAudioScripts(raw){
 const blocks=raw.map(b=>{const p=b.payload??b.content;const c=typeof p==="string"?JSON.parse(p):p;if(b.block_type!=="STORY_HOOK")return {block_type:b.block_type,content:c};const clean={...c};delete clean.suku_audio;return {block_type:b.block_type,content:clean};});
 const valid=readTulisDraft(blocks);if(!valid)return null;
 const out={...WRITING_COPY};
 for(let n=11;n<=20;n++) {out["model-"+n]=writingModel(n);out["answer-"+n]=writingAnswer(n);}
 for(const [key,list] of [["try",valid[4].content.examples],["quiz",valid[5].content.questions],["flash",valid[6].content.cards]]){
  list.forEach((q,i)=>{out[key+"-"+i]=writingPrompt(q,key==="flash");});
 }
 return out;
}
export async function tulisAudioPlan(blocks){
 const scripts=tulisAudioScripts(blocks);if(!scripts)return null;
 return Object.fromEntries(await Promise.all(Object.entries(scripts).map(async ([k,t])=>{
  const h=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("tulis-leda-v1|"+t));
  return [k,Array.from(new Uint8Array(h),v=>v.toString(16).padStart(2,"0")).join("")];
 })));
}
export function tulisAsset(asset,hash){
 if(!hash||asset?.voice!=="leda"||asset.hash!==hash)return false;
 try{const u=new URL(asset.url);return u.protocol==="https:"&&!u.username&&!u.password&&(
  u.hostname==="media.base44.com"&&u.pathname.startsWith("/files/public/"+TULIS_APP+"/")||
  u.hostname==="base44.app"&&(u.pathname.startsWith("/api/apps/"+TULIS_APP+"/files/mp/public/"+TULIS_APP+"/")||u.pathname.startsWith("/files/public/"+TULIS_APP+"/")));}catch{return false;}
}

