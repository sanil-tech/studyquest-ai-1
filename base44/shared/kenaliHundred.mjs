export const HUNDRED_META=Object.freeze({subject:"Matematik",grade:"Tahun 1",topic:"Nombor hingga 100",subtopic:"Kenali 21 hingga 100",sp_code:"1.2.1"});
const norm=s=>String(s??"").trim().toLowerCase().replace(/\s+/g," ");
const names=["","satu","dua","tiga","empat","lima","enam","tujuh","lapan","sembilan"];
const validNumber=n=>Number.isInteger(n)&&n>=21&&n<=100;
export const isKenaliHundred=m=>Object.entries(HUNDRED_META).every(([k,v])=>norm(m?.[k])===norm(v));
export function modelHundred(n){
  if(!validNumber(n))throw new RangeError("Nombor mesti dalam lingkungan 21 hingga 100.");
  const trays=Math.floor(n/10), loose=n%10;
  const word=n===100?"seratus":names[trays]+" puluh"+(loose?" "+names[loose]:"");
  return {number:n,trays,loose,word};
}
export const HUNDRED_PROMPT="Susun latihan Matematik Tahun 1: Kenali 21 hingga 100. Pulangkan satu objek JSON dengan satu kunci items. Isi tepat sepuluh item {number: integer 21–100, format: 'angka' atau 'perkataan'}; setiap nombor unik. Lima pertama teras: mesti ada nombor 21–29, satu gandaan 10 antara 30 dan 90, sekurang-kurangnya satu nombor 31–98 dengan benih di luar dulang (bukan gandaan 10), nombor 100, serta kedua-dua format. Lima terakhir pilihan: mesti ada 99 dan kedua-dua format. Jangan cipta jawapan, nama nombor, pilihan salah, teks cerita atau jumlah objek.";
export function readHundredPlan(input){
  const items=input?.items;
  if(!input||Object.keys(input).length!==1||!Array.isArray(items)||items.length!==10||items.some(x=>!x||Object.keys(x).length!==2||!validNumber(x.number)||!["angka","perkataan"].includes(x.format)))return null;
  const p=items.slice(0,5), q=items.slice(5);
  if(new Set(items.map(i=>i.number)).size!==10||!p.some(i=>i.number===100)||!p.some(i=>i.number>=21&&i.number<=29)||!p.some(i=>i.number>=30&&i.number<=90&&i.number%10===0)||!p.some(i=>i.number>=31&&i.number<=98&&i.number%10!==0)||!q.some(i=>i.number===99)||[p,q].some(a=>new Set(a.map(i=>i.format)).size!==2))return null;
  return items.map(({number,format})=>({number,format}));
}
export function makeHundredQuestions(input,{includeAllNumeric=false}={}){
  const plan=readHundredPlan(input);
  if(!plan)throw new Error("Pelan Kenali 21 hingga 100 belum melepasi syarat pengukuhan.");
  return plan.map(({number,format},i)=>{
    const model=modelHundred(number);
    const reversed=model.loose*10+model.trays;
    const candidates=number===100?[100,99,90]:[number,reversed,model.trays*10,number-10,number+10,number-1,number+1,90,100];
    const distinct=[...new Set(candidates.filter(validNumber))].slice(0,3);
    const correctIndex=(i+1)%3;
    const arranged=[...distinct.slice(1)];arranged.splice(correctIndex,0,number);
    const options=arranged.map(n=>includeAllNumeric||format==="angka"?String(n):modelHundred(n).word);
    const instruction=format==="angka"?"Bilang benih. Pilih angka yang sepadan.":"Bilang benih. Pilih nama nombor yang sepadan.";
    return {...model,format,instruction,options,correctIndex,hint:"Bilang dulang penuh dahulu. Selepas itu, bilang benih di luar dulang."};
  });
}
export function buildHundredDraft(input){
  const items=readHundredPlan(input);
  if(!items)throw new Error("Pelan Kenali 21 hingga 100 tidak sah.");
  const block=(block_type,content)=>({block_type,content});
  return [
    block("STORY_HOOK",{title:"Bekalan Benih Suku Penyu",text:"Jom sediakan benih untuk kebun Suku Penyu.",hundredPlan:{items}}),
    block("LEARNING_OBJECTIVE",{text:"Saya boleh membilang dalam kumpulan sepuluh dan menyebut nombor hingga seratus."}),
    block("CONCEPT_CPA",{seedsPerTray:10,models:[24,36].map(modelHundred)}),
    block("WORKED_EXAMPLE",regroupNinetyNine()),
    block("INTERACTIVE_PRACTICE",{model:modelHundred(42)}),
    block("KNOWLEDGE_CHECK",{questions:makeHundredQuestions({items}),core:5}),
    block("KEY_TAKEAWAY",{cards:[28,53,80,100].map(modelHundred)}),
    block("MISSION_COMPLETE",{text:"Syabas! Kamu sudah membilang sepuluh-sepuluh, kemudian satu-satu."})
  ];
}
export function regroupNinetyNine(){
  return {before:modelHundred(99),added:1,after:modelHundred(100)};
}
