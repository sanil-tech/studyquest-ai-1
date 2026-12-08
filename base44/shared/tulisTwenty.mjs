export const TULIS_META=Object.freeze({subject:"Matematik",grade:"Tahun 1",topic:"Nombor hingga 100",subtopic:"Tulis 11 hingga 20",sp_code:"1.3.1"});
const words=["sebelas","dua belas","tiga belas","empat belas","lima belas","enam belas","tujuh belas","lapan belas","sembilan belas","dua puluh"];
const norm=s=>String(s??"").trim().toLowerCase().replace(/\s+/g," ");
export const isTulisTwenty=m=>Object.entries(TULIS_META).every(([k,v])=>norm(m?.[k])===norm(v));
export const TULIS_PROMPT=`Anda menyusun latihan Matematik Tahun 1, Tulis 11 hingga 20, SP 1.3.1. Murid menulis nombor dalam angka dan perkataan, bukan sekadar memilih jawapan atau membilang. Pulangkan satu JSON sahaja dengan tepat satu kunci items dan tepat 10 item: {"items":[{"number":13,"format":"angka"}]}. Contoh ini menunjukkan satu item sahaja. Gunakan setiap integer dari 11 hingga 20 tepat sekali. Setiap item hanya ada number (integer) dan format (angka atau perkataan; ini bentuk jawapan yang perlu ditulis). Item pertama mesti 13/angka; lima pertama mesti mengandungi kedua-dua format, 11/perkataan dan 20/perkataan. Lima terakhir pilihan. Pelbagaikan format dalam setiap kumpulan. Jangan jana ayat, gambar, jawapan, skrip audio atau item pilihan berganda. Jangan tambah kunci lain.`;
export function readTulisPlan(input){
  if(!input || typeof input!=="object" || Object.keys(input).length!==1 || !Array.isArray(input.items) || input.items.length!==10)return null;
  const v=input.items;
  if(v.some(x=>!x || typeof x!=="object" || Object.keys(x).length!==2 || !Number.isInteger(x.number) || x.number<11 || x.number>20 || !["angka","perkataan"].includes(x.format)))return null;
  const core=v.slice(0,5), extra=v.slice(5);
  if(new Set(v.map(x=>x.number)).size!==10 || core[0].number!==13 || core[0].format!=="angka"
    || ![11,20].every(n=>core.some(x=>x.number===n&&x.format==="perkataan")) || new Set(extra.map(x=>x.format)).size!==2)return null;
  return v.map(({number,format})=>({number,format}));
}
export function writingTask(number,format){
  const digit=String(number),word=words[number-11];
  if(!word || !["angka","perkataan"].includes(format)) throw new Error("Bentuk latihan tulisan tidak sah.");
  return {number,format,cue:format==="angka"?word:digit,answer:format==="angka"?digit:word,
    instruction:format==="angka"?"Taip nombor ini dalam angka.":"Taip nombor ini dalam perkataan."};
}
export function checkWriting(task,input){
  const typed=norm(input);
  if(!typed)return {correct:false,message:"Taip jawapan dahulu."};
  if(typed===task.answer)return {correct:true,message:"Betul! "+task.number+" ditulis "+words[task.number-11]+" dalam perkataan."};
  if(task.format==="angka"){
    if(!/^[0-9]{2}$/.test(typed))return {correct:false,message:"Taip dua angka tanpa ruang."};
    return {correct:false,message:"Belum tepat. Baca nombor sekali lagi dan semak susunan angka."};
  }
  if(typed.replace(/ /g,"")===task.answer.replace(/ /g,"")){
    return {correct:false,message:task.number===11?"Tulis sebagai satu perkataan, tanpa ruang.":"Letakkan satu ruang antara dua perkataan."};
  }
  return {correct:false,message:"Belum tepat. Semak ejaan setiap perkataan, kemudian cuba lagi."};
}
export function buildTulisDraft(plan){
  const items=readTulisPlan(plan);
  if(!items)throw new Error("Pelan AI Tulis 11 hingga 20 tidak lengkap atau tidak sah.");
  const questions=items.map(({number,format})=>writingTask(number,format));
  const make=(block_type,content)=>({block_type,content});
  return [
    make("STORY_HOOK",{title:"Misi Label Suku Penyu",text:"Kita sudah bilang guli. Sekarang bekas guli perlukan label. Jom tulis jumlahnya dalam angka dan perkataan!",tulis_revision:"tulis-11-20-v1",plan:{items}}),
    make("LEARNING_OBJECTIVE",{text:"Saya boleh tulis nombor 11 hingga 20 dalam angka dan perkataan."}),
    make("CONCEPT_CPA",{models:[13,11,20].map(number=>({number,word:words[number-11]}))}),
    make("WORKED_EXAMPLE",{paper:{digit:"13",word:"tiga belas"}}),
    make("INTERACTIVE_PRACTICE",{examples:[writingTask(12,"angka"),writingTask(14,"perkataan")]}),
    make("KNOWLEDGE_CHECK",{questions,core:5}),
    make("KEY_TAKEAWAY",{cards:[writingTask(11,"perkataan"),writingTask(13,"angka"),writingTask(19,"perkataan"),writingTask(20,"angka")]}),
    make("MISSION_COMPLETE",{text:"Syabas! Kamu sudah berlatih menulis nombor dalam angka dan perkataan."})
  ];
}
export function readTulisDraft(blocks){
  if(!Array.isArray(blocks)||blocks.length!==8||blocks[0]?.content?.tulis_revision!=="tulis-11-20-v1")return null;
  const p=blocks[0].content.plan;
  if(!readTulisPlan(p))return null;
  const verified=buildTulisDraft(p);
  return verified.every((x,i)=>x.block_type===blocks[i].block_type&&JSON.stringify(x.content)===JSON.stringify(blocks[i].content))?verified:null;
}
