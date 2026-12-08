// SP 1.2.1 restricts the curriculum, but the full identity selects the lesson.
export const TWENTY_META=Object.freeze({subject:"Matematik",grade:"Tahun 1",topic:"Nombor hingga 100",subtopic:"Kenali 11 hingga 20",sp_code:"1.2.1"});
export const TWENTY_TITLE="Kenali 11 hingga 20: Satu Kumpulan 10";
export const NUMBER_NAMES=Object.freeze(["sebelas","dua belas","tiga belas","empat belas","lima belas","enam belas","tujuh belas","lapan belas","sembilan belas","dua puluh"]);
export const TWENTY_SKILLS=Object.freeze(["count","name","digit"]);
export const TWENTY_GUIDE=Object.freeze([11,13,19,20]);
export const TWENTY_PROMPT=`Matematik KSSR Tahun 1, Kenali 11 hingga 20, SP 1.2.1. Objektif: bina satu kumpulan sepuluh; bilang baki; sebut dan padankan jumlah dengan angka dan perkataan. Tunjukkan 20 sebagai dua kumpulan sepuluh. Ini latihan mengenal bilangan, bukan operasi tambah, perbandingan, atau latihan nilai tempat. Pulangkan satu objek JSON sahaja dengan kunci items: {"items":[{"number":11,"skill":"count"}]}. Contoh menunjukkan bentuk satu entri, bukan panjang sebenar. Sediakan tepat 10 entri dengan semua integer 11–20, satu kali setiap satu. Setiap entri hanya mempunyai number dan skill. Skill: count (kira objek), name (angka kepada perkataan), digit (perkataan kepada angka). Lima soalan pertama mesti bermula dengan count; mesti meliputi ketiga-tiga skill; mesti mengandungi 20 dengan skill count dan sekurang-kurangnya satu bilangan 11–14. Lima soalan pilihan bermula pada entri keenam. Jangan jana ayat, warna, rajah, pilihan, jawapan, audio, markah atau ganjaran. Sistem membina semuanya berdasarkan number.`;
const normalize=v=>String(v??"").normalize("NFKC").toLowerCase().trim().replace(/\s+/g," ");
export function isTwenty(meta) {
  return Object.entries(TWENTY_META).every(([k,v])=>normalize(meta?.[k])===normalize(v));
}
export function readTwentyPlan(raw) {
  if (!raw || typeof raw!=="object" || Object.keys(raw).length!==1 || !Array.isArray(raw.items) || raw.items.length!==10) return null;
  if (raw.items.some(x=>!x||typeof x!=="object"||Object.keys(x).length!==2||
    !Number.isInteger(x.number)||x.number<11||x.number>20||!TWENTY_SKILLS.includes(x.skill))) return null;
  if(new Set(raw.items.map(x=>x.number)).size!==10) return null;
  const core=raw.items.slice(0,5);
  if(core[0].skill!=="count"||!core.some(x=>x.number===20&&x.skill==="count")||
     !TWENTY_SKILLS.every(skill=>core.some(x=>x.skill===skill))||!core.some(x=>x.number<=14))return null;
  return raw.items.map(({number,skill})=>({number,skill}));
}
export const TWENTY_REVIEWED_PLAN={items:[{number:13,skill:"count"},{number:11,skill:"digit"},{number:16,skill:"name"},{number:19,skill:"count"},{number:20,skill:"count"},{number:12,skill:"name"},{number:14,skill:"count"},{number:15,skill:"digit"},{number:17,skill:"count"},{number:18,skill:"name"}]};
export function twentyModel(number) {
  if (!Number.isInteger(number)||number<11||number>20) throw new RangeError("Nombor mesti 11 hingga 20.");
  return {number,word:NUMBER_NAMES[number-11],groups:number===20?[10,10]:[10,number-10]};
}
function countExplanation(m) {
  return m.number===20 ? "Dua kumpulan 10 guli menunjukkan dua puluh." :
    "Ada 10 guli dalam bekas pertama dan "+m.groups[1]+" guli lagi. Jumlahnya "+m.word+".";
}
export function buildTwentyBank(plan) {
  const items=readTwentyPlan(plan);
  if(!items) throw new Error("Pelan belum sah. Tiada draf ditulis.");
  return items.map(({number,skill},i)=>{
    const m=twentyModel(number);
    const candidates=[number,...Array.from({length:10},(_,j)=>j+11).filter(n=>n!==number)
      .sort((a,b)=>Math.abs(a-number)-Math.abs(b-number)).slice(0,3)];
    const shift=(i+1)%4;
    const values=candidates.slice(shift).concat(candidates.slice(0,shift));
    return {number,skill,round:i<5?"core":"optional",visual:skill==="count"?m.groups:null,
      stem:skill==="count"?"Berapa biji guli semuanya?":skill==="name"?"Apakah perkataan bagi angka ini?":"Pilih angka yang sepadan dengan perkataan ini.",
      cue:skill==="name"?String(number):skill==="digit"?m.word:null,
      options:values.map(n=>skill==="name"?twentyModel(n).word:String(n)),
      correct_index:values.indexOf(number),
      explanation:skill==="count"?countExplanation(m):"Angka "+number+" disebut "+m.word+".",
      hint:skill==="count"?"Mulakan dengan 10 dalam bekas pertama. Kemudian bilang guli di bekas kedua.":"Lihat petunjuk sekali lagi. Cuba sebut perlahan-lahan."};
  });
}
export function buildTwentyDraft(plan) {
  const questions=buildTwentyBank(plan);
  return {metadata:{...TWENTY_META,title:TWENTY_TITLE},blocks:[
    {block_type:"STORY_HOOK",content:{text:"Suku Penyu mahu menyusun guli. Satu bekas muat 10 biji. Mari bantu Suku!"}},
    {block_type:"LEARNING_OBJECTIVE",content:{text:"Bina satu kumpulan sepuluh. Kemudian bilang, sebut dan padankan."}},
    {block_type:"CONCEPT_CPA",content:{examples:TWENTY_GUIDE.map(twentyModel)}},
    {block_type:"WORKED_EXAMPLE",content:{model:twentyModel(13),steps:["Isi bekas pertama dengan 10 guli.","Bilang guli yang belum masuk ke bekas pertama.","Sebut jumlah guli. Padankan angka dan perkataannya."]}},
    {block_type:"INTERACTIVE_PRACTICE",content:{examples:[12,15,20].map(twentyModel)}},
    {block_type:"KNOWLEDGE_CHECK",content:{questions}},
    {block_type:"KEY_TAKEAWAY",content:{models:[11,13,19,20].map(twentyModel)}},
    {block_type:"MISSION_COMPLETE",content:{text:"Syabas! Kamu sudah membilang, menyebut dan memadankan nombor hingga 20."}}
  ]};
}
export function markTwenty(picked,i,total) {
  if (!Number.isInteger(i)||i<0||i>=total||picked.includes(i)||i!==picked.length) return picked;
  return [...picked,i];
}
