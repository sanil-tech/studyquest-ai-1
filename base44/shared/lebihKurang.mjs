export const BANDING_META=Object.freeze({subject:"Matematik",grade:"Tahun 1",topic:"Nombor hingga 100",subtopic:"Lebih atau Kurang",sp_code:"1.2.2"});
const norm=s=>String(s??"").trim().toLowerCase().replace(/\s+/g," ");
export const isLebihKurang=m=>Object.entries(BANDING_META).every(([key,value])=>norm(m?.[key])===norm(value));
export const BANDING_TITLE="Bekalan Benih untuk Batas Kebun";
const pairKey=(a,b)=>[a,b].sort((x,y)=>x-y).join(":");
const usedPairs=new Set(["11:13","34:41","38:45","53:57","69:74","88:90","32:36","4:6","29:34","53:58","46:47"]);
const digit=n=>n%10, tens=n=>Math.floor(n/10);
const sameTens=({a,b})=>a>=10&&b>=10&&b<100&&a<100&&tens(a)===tens(b);
const trap=({a,b})=>a>=10&&b>=10&&a<100&&b<100&&(tens(a)-tens(b))*(digit(a)-digit(b))<0;
const showTypes=["lebih","kurang","ayat"];
export const BANDING_PROMPT=`Tugas: rancang latihan asal Matematik Tahun 1 "Lebih atau Kurang", SP 1.2.2. Pulangkan JSON sahaja berbentuk {"items":[{"a":5,"b":8,"format":"lebih"}, ...]}. Tepat 10 item, lima pertama teras, lima seterusnya pilihan. Setiap item hanya a dan b (integer berbeza 0–100), dan format ("lebih" memilih nombor lebih banyak, "kurang" memilih nombor lebih sedikit, "ayat" minta melengkapkan A lebih/kurang daripada B). Jangan beri jawapan atau gambar. Pasangan mesti unik walau diterbalikkan; jangan ulang contoh buku teks atau contoh nota. Elak pasangan 11/13, 34/41, 38/45, 53/57, 69/74, 88/90, 32/36, 4/6, 29/34, 53/58 dan 46/47. Teras: paling kurang satu pasangan dua nombor 0–9, satu pasangan dua digit dengan puluh sama, dan satu pasangan dua digit dengan puluh lebih besar tetapi sa lebih kecil. Sertakan ketiga-tiga format dalam teras. Pilihan: sertakan satu pasangan 100 dan 90–99, serta sekurang-kurangnya dua format. Tiada sama banyak, simbol >/< atau operasi tolak.`;
export function readBandingPlan(input){
  const items=input?.items;
  if(!input||Object.keys(input).length!==1||!Array.isArray(items)||items.length!==10)return null;
  if(items.some(x=>!x||Object.keys(x).length!==3||![x.a,x.b].every(n=>Number.isInteger(n)&&n>=0&&n<=100)||x.a===x.b||!showTypes.includes(x.format)||usedPairs.has(pairKey(x.a,x.b))))return null;
  if(new Set(items.map(x=>pairKey(x.a,x.b))).size!==10)return null;
  const core=items.slice(0,5),extra=items.slice(5);
  if(!core.some(({a,b})=>a<10&&b<10)||!core.some(sameTens)||!core.some(trap)||new Set(core.map(x=>x.format)).size!==3)return null;
  if(!extra.some(({a,b})=>Math.max(a,b)===100&&Math.min(a,b)>=90)||new Set(extra.map(x=>x.format)).size<2)return null;
  return items.map(({a,b,format})=>({a,b,format}));
}
export function bandingQuestion({a,b,format},idx=0){
  const relation=a>b?"lebih daripada":"kurang daripada";
  const options=format==="ayat"?(idx%2===0?["lebih daripada","kurang daripada"]:["kurang daripada","lebih daripada"]):[String(a),String(b)];
  const correct=format==="ayat"?relation:String(format==="lebih"?Math.max(a,b):Math.min(a,b));
  const hint=Math.max(a,b)<10?"Padankan satu benih dari setiap bekalan. Lihat bekalan yang masih ada benih tanpa pasangan.":Math.max(a,b)===100?"Satu ratus sama dengan sepuluh dulang penuh. Bandingkan bilangan dulang dahulu.":tens(a)!==tens(b)?"Bandingkan bilangan dulang penuh dahulu.":"Dulang penuh sama banyak. Bandingkan benih di luar dulang.";
  return {a,b,format,instruction:format==="ayat"?`Lengkapkan ayat: ${a} … ${b}.`:format==="lebih"?"Pilih nombor yang lebih besar.":"Pilih nombor yang lebih kecil.",options,correctIndex:options.indexOf(correct),hint,explanation:`${a} ${relation} ${b}.`};
}
export const BANDING_MISSION = "Suku ada dua bakul benih. Padankan satu benih dari Bakul A dengan satu benih dari Bakul B. Bakul mana ada lebih banyak benih?";

export function buildBandingDraft(input){
  const items=readBandingPlan(input);
  if(!items)throw new Error("Pelan Lebih atau Kurang belum menepati syarat latihan.");
  const block=(block_type,content)=>({block_type,content});
  return [
    block("STORY_HOOK",{title:BANDING_TITLE,text:BANDING_MISSION,bandingPlan:{items}}),
    block("LEARNING_OBJECTIVE",{text:"Saya boleh membandingkan dua nombor dan menyebut lebih daripada atau kurang daripada."}),
    block("CONCEPT_CPA",{pairing:{a:4,b:6},compare:{a:29,b:34},compareOnes:{a:53,b:58}}),
    block("WORKED_EXAMPLE",{line:{a:46,b:47,min:44,max:50}}),
    block("INTERACTIVE_PRACTICE",{question:bandingQuestion({a:61,b:59,format:"kurang"})}),
    block("KNOWLEDGE_CHECK",{questions:items.map(bandingQuestion),core:5}),
    block("KEY_TAKEAWAY",{text:"Jika satu nombor ialah 100, lihat tempat ratus dahulu. Untuk nombor dua digit, bandingkan puluh; jika sama, bandingkan sa. Sebut lebih daripada atau kurang daripada."}),
    block("MISSION_COMPLETE",{text:"Syabas! Kamu boleh pilih bekalan benih yang sesuai untuk batas kebun."})
  ];
}
