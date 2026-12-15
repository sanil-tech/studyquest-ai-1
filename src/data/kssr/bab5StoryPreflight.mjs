// Authoring preflight for the actual five ReviewedStudioJourney sources. None can publish.
import {KENALI_WAKTU_DRAFT} from "./kenaliWaktuDraft.mjs";
import {KENALI_JAM_DRAFT} from "./kenaliJamDraft.mjs";
import {SEBUT_WAKTU_DRAFT} from "./sebutTulisWaktuDraft.mjs";
import {KALENDAR_DRAFT,SOLVE_TIME_DRAFT,moveCalendarCursor} from "./bab5KalendarDraf.mjs";
import {INITIAL_TIME_DIAL,TIME_PERIODS,selectTimeDial} from "../../lib/kenaliWaktuDial.mjs";
import {KW_DAY_TEXT,KW_NIGHT_COMPARE,KW_ORAL_PROMPT,KW_ORAL_RESPONSE,KW_ORAL_IMAGE,KW_ROUTINE_INTRO} from "../../lib/kenaliWaktuAudit.mjs";
import {validateStoryDiagramPreflight} from "../../lib/storyDiagramPreflight.mjs";
export const bab5Drafts=Object.freeze([KENALI_WAKTU_DRAFT,KENALI_JAM_DRAFT,SEBUT_WAKTU_DRAFT,KALENDAR_DRAFT,SOLVE_TIME_DRAFT]);
const modes=["kenali-waktu","kenali-jam-dan-masa","sebut-dan-tulis-waktu","hari-minggu-bulan","selesaikan-masa"];
const stems=[
 [
  "Langit tadi gelap. Sekarang langit mula cerah. Waktu apakah ini?",
  "Matahari tinggi. Bayang-bayang tiang sangat pendek. Waktu apakah ini?",
  "Matahari semakin rendah dan hampir terbenam. Langit masih cerah. Waktu apakah ini?",
  "Matahari sudah terbenam. Langit gelap dan bintang mula kelihatan. Waktu apakah ini?",
  "Matahari rendah dalam kedua-dua gambar. Di gambar A, langit makin gelap. Di gambar B, langit makin cerah. Yang manakah menunjukkan waktu pagi?",
  "Pilih dua waktu yang berlaku ketika masih siang dalam cerita Suku.",
  "Jadual Suku: pagi, ___, petang, malam. Apakah yang hilang?",
  "Suku bangun tidur dan, selepas itu, melihat bintang. Yang manakah berlaku dahulu?",
  "Tengah malam sebahagian daripada waktu apa?",
  "Urutan waktu dalam sehari yang manakah betul?"
 ],
 [
  "Yang manakah jarum jam?",
  "Yang manakah jarum minit?",
  "Lihat bahagian berwarna. Berapa lama jarum minit bergerak?",
  "Lihat bahagian berwarna. Berapa lama jarum minit bergerak?",
  "Lihat bahagian berwarna. Berapa lama jarum minit bergerak?",
  "Muka jam dibahagi kepada empat bahagian sama besar. Berapa bahagian dilalui dalam suku jam?",
  "Berapa bahagian dilalui dalam setengah jam?",
  "Berapa bahagian dilalui dalam tiga suku jam?",
  "Dari nombor 12, jarum minit bergerak mengikut arah jam. Di manakah jarum berhenti selepas suku jam?",
  "Jarum minit bergerak setengah jam. Kemudian jarum bergerak satu suku jam lagi. Berapa lama semuanya?"
 ],
 [
  "Lihat muka jam. Kad waktu yang manakah betul?",
  "Lihat muka jam. Pukul berapa?",
  "Lihat muka jam. Bagaimanakah kamu menulis waktu ini?",
  "Kedua-dua jarum menunjuk nombor yang sama. Pukul berapa?",
  "Lihat kedua-dua jarum. Pilih cara menyebut waktu ini.",
  "Lihat muka jam. Pukul berapa?",
  "Lihat muka jam. Pilih kad waktu.",
  "Lihat muka jam. Bagaimanakah kamu menyebut waktu ini?",
  "Lihat muka jam. Kad waktu yang manakah betul?",
  "Lihat muka jam. Pilih cara menyebut waktu ini."
 ],
 [
  "Aina mula mengira tujuh hari pada hari Sabtu. Apakah hari yang ketujuh?",
  "Hari ini Isnin. Semalam hari apa?",
  "Hari manakah di antara Rabu dengan Jumaat?",
  "Berapakah bilangan bulan dalam satu tahun?",
  "Apakah bulan sebelum Ogos?",
  "Hari ini Rabu. Lusa hari apa?",
  "Hari ini Ahad. Esok hari apa?",
  "Bulan ketiga namanya apa?",
  "Apakah bulan selepas Disember?",
  "Lengkapkan jadual. Hari apa kita melakar peta?"
 ],
 [
  "Bilakah Aina menyiram bunga?",
  "Bilakah Adam membaca buku?",
  "Hari ini Selasa. Lusa, Aina melawat nenek. Hari apa?",
  "Persembahan selepas bulan September. Bulan apa?",
  "Lihat jadual. Pukul berapa pondok dibuka?",
  "Aina berjalan pada waktu pagi. Pukul berapa?",
  "Lihat jadual. Apakah semua hari pondok dibuka?",
  "Hari ini Jumaat. Esok, Adam ke perpustakaan. Hari apa?",
  "Keluarga Aina bercuti pada bulan terakhir tahun ini. Bulan apa?",
  "Lihat jadual. Pukul berapa pondok ditutup?"
 ]
];
const DAYS="Isnin Selasa Rabu Khamis Jumaat Sabtu Ahad".split(" ");
const MONTHS="Januari Februari Mac April Mei Jun Julai Ogos September Oktober November Disember".split(" ");
const PERIODS=["Pagi","Tengah hari","Petang","Malam"];
const WORDS=["","satu","dua","tiga","empat","lima","enam","tujuh","lapan","sembilan","sepuluh","sebelas","dua belas"];
const HOURS=Array.from({length:12},(_,i)=>i+1);
const suffix={0:"",15:" suku",30:" setengah"};
const DUR=["","Suku jam","Setengah jam","Tiga suku jam"];
const unique=a=>new Set(a).size===a.length;
const full=(x)=>typeof x==="string"&&x.trim().length>0;
const shift=(seq,i,step)=>seq[(i+step+seq.length)%seq.length];
const isClock=v=>v&&Number.isInteger(v.hour)&&v.hour>=1&&v.hour<=12&&[0,15,30].includes(v.minute);
export function bab5ClockGeometry(v){
 return isClock(v)?{minuteDegrees:v.minute*6,hourDegrees:(v.hour%12)*30+v.minute/2,longNumber:v.minute/5||12}:null;
}
function readClock(v,spoken){
 if(!bab5ClockGeometry(v))return null;
 return "pukul "+(spoken?WORDS[v.hour]:v.hour)+suffix[v.minute];
}
function stripSeries(items,maxBlank=1){
 if(!Array.isArray(items)||!items.length||items.filter(x=>x==="?").length>maxBlank)return null;
 const seq=[DAYS,MONTHS].find(s=>items.every(x=>x==="?"||s.includes(x)));
 if(!seq||items.length>seq.length)return null;
 const ai=items.findIndex(x=>x!=="?");if(ai<0)return null;
 const start=seq.indexOf(items[ai]);
 return items.every((x,i)=>x==="?"||x===shift(seq,start,i-ai))?items.map((_,i)=>shift(seq,start,i-ai)):null;
}
function timetable(items){
 if(!Array.isArray(items)||items.length<2||items.some(x=>!Array.isArray(x)||x.length!==2||!x.every(full))||!unique(items.map(x=>x[0])))return null;
 return new Map(items);
}
function inspect(x,row){
 if(!x)return null;
 if(x.kind==="strip"){
  if(!stripSeries(x.items,row?.phase==="Ingat"?2:1)||(!Array.isArray(x.labels)||x.labels.length&&!([x.items.length].includes(x.labels.length)))||x.labels.some((s,i)=>/^\d+$/.test(s)&&MONTHS.includes(x.items[i])&&MONTHS.indexOf(x.items[i])+1!==Number(s)))return "Jalur hari/bulan tidak sepadan.";
  return null;
 }
 if(x.kind==="timetable")return timetable(x.items)?null:"Jadual atau kunci baris tidak sah.";
 if(x.kind==="clock")return bab5ClockGeometry(x.reading)&&(!x.scene||["pagi","tengah hari","petang","malam"].includes(x.scene))?null:"Bacaan jam atau suasana tidak sah.";
 if(x.kind==="jam-clock")return (x.hands==="both"&&Object.keys(x).length===2||Number.isInteger(x.quarters)&&x.quarters>=0&&x.quarters<=3&&Object.keys(x).length===2)?null:"Bulatan jam atau jarum tidak sah.";
 if(x.kind==="waktu-scene")return Array.isArray(x.tiles)&&x.tiles.length>0&&x.tiles.every(n=>Number.isInteger(n)&&n>=0&&n<=5)&&unique(x.tiles)?null:"Panel cahaya tidak sepadan.";
 if(x.kind==="lesson-beats")return Array.isArray(x.items)&&x.items.length>0&&x.items.every(t=>inspect(t,row)===null)?null:"Keadaan rajah Teroka tidak sah.";
 return "Jenis visual Bab 5 tidak disokong: "+(x.kind??"tiada");
}
const pos=(v,i)=>v?.kind==="strip"?stripSeries(v.items)?.[i]??null:null;
function blank(v,i){
 return v?.items?.[i]==="?"?pos(v,i):null; // a prefilled blank is an early answer leak
}
function tableValue(v,key){return timetable(v?.items)?.get(key)?.toLowerCase()??null;}
function weekdays(v){
 const m=timetable(v?.items)?.get("Hari")?.match(/^(\w+) hingga (\w+)$/);if(!m)return null;
 let a=DAYS.indexOf(m[1]), end=DAYS.indexOf(m[2]);if(a<0||end<0||end-a!==2)return null;
 return DAYS.slice(a,end).join(", ")+" dan "+DAYS[end];
}
function derive(rule,visual,row){
 const j=rule?.mode, i=rule?.index;
 if(stems[j]?.[i]!==row.copy||inspect(visual,row)!==null)return null;
 const v=visual;
 if(j===0){
  if(i<4)return v?.tiles?.length===1&&v.tiles[0]===i?PERIODS[i]:null;
  if(i===4)return v?.tiles?.join(",")==="4,5"?"Gambar "+"AB"[[4,5].indexOf(5)]:null;
  if(v)return null;
  return [PERIODS[0]+" dan "+PERIODS[1].toLowerCase(),PERIODS[1],"Bangun tidur",PERIODS[3],PERIODS.map((w,n)=>n?w.toLowerCase():w).join(", ")][i-5];
 }
 if(j===1){
  if(v?.kind!=="jam-clock")return null;
  if(i<2)return v.hands==="both"?["Jarum pendek","Jarum panjang"][i]:null;
  if(i<5)return DUR[v.quarters]??null;
  if(i===9)return v.quarters===2?DUR[v.quarters+1]:null;
  if(v.quarters!==0)return null;
  const time=[15,30,45][i-5];
  return i===8?"Nombor "+(15/5):WORDS[time/15]?.replace(/^./,s=>s.toUpperCase())+" bahagian";
 }
 if(j===2)return v?.kind==="clock"?readClock(v.reading,/menyebut|menyebut waktu/.test(row.copy)):null;
 if(j===3){
  if(i===3)return v?.kind==="strip"&&v.items.length===12&&!v.items.includes("?")&&unique(v.items)?"Dua belas":null;
  if(i===9){
   const xs=v?.kind==="timetable"&&v.items;if(!xs||xs.length!==3||xs[1]?.[0]!=="Hari belum diisi"||xs[1]?.[1]!=="Lakar peta")return null;
   return stripSeries([xs[0][0],"?",xs[2][0]])?.[1]??null;
  }
  return blank(v,[6,0,1,null,0,2,1,2,2][i]);
 }
 if(j===4){
  if([0,1,5].includes(i))return v?.kind==="clock"&&v.scene?readClock(v.reading,false)+(i===5?"":" "+v.scene):null;
  if([2,3,7,8].includes(i))return blank(v,{2:2,3:2,7:1,8:2}[i]);
  if(i===4)return tableValue(v,"Mula");
  if(i===6)return weekdays(v);
  if(i===9)return tableValue(v,"Tutup");
 }
 return null;
}
const bankVisual=(q,j)=>j===0&&q.assessed_visual?{kind:"waktu-scene",tiles:q.assessed_visual.tiles}:j===1&&q.clock_view?{kind:"jam-clock",...q.clock_view}:j===2&&q.clock_view?{kind:"clock",...q.clock_view}:q.visual??null;
const asAudio=(m,keys)=>Object.fromEntries(keys.filter(x=>full(m.scripts?.[x])).map(k=>[k,{script:m.scripts[k],clip:m.clips?.[k]??null,hash:null}]));
const clipUrl=s=>typeof s==="string"&&(/^https:\/\/media\.base44\.com\/images\/public\/6a3f271e41dc4ee0d0d5abdf\/[^?#]+\.(?:webp|png|jpe?g)$/i.test(s)||/^\/kenali-waktu\/misi(?:-berjaya)?-suku-v2\.svg$/.test(s));
const goal=[
 ["Mengenali waktu dan urutan harian","Bezakan cahaya yang semakin cerah dan gelap; matahari rendah sahaja tidak cukup.","Waktu pagi dan petang sama apabila matahari rendah.","Kad Suku bercampur","Susun kad dan kenal tengah hari ketika Suku makan bersama Ketam.",[31,32],["5.1.1","5.1.2"]],
 ["Mengenali jarum dan tempoh","Satu suku = satu daripada empat bahagian, bermula pada 12.","Jarum panjang ialah jarum jam atau suku bermula dari mana-mana nombor.","Jam mainan belum diterokai","Kenal kedua-dua jarum dan tiga tempoh.",[33,34],["5.2.1","5.2.2"]],
 ["Membaca jam dan menulis waktu","Baca jarum panjang, kemudian semak jarum pendek yang mungkin melepasi angka.","Baca jarum pendek yang sedang menghampiri angka seterusnya.","Tiga kad waktu belum diisi","Baca dan lengkapkan kad waktu.",[35,36],["5.2.3"]],
 ["Menyusun hari dan bulan","Kitaran tidak berhenti pada Ahad atau Disember; lusa memerlukan dua langkah.","Lompat terus dari Sabtu ke Isnin atau berhenti pada penghujung kitaran.","Peta masih tertutup dan tiga kad kosong","Isi kad hari, minggu dan bulan; peta membuka laluan.",[38,39,40],["5.1.3","5.1.4"]],
 ["Menyelesaikan masalah masa dan waktu","Pagi/malam perlukan petunjuk visual selain muka jam; jadual dibaca pada baris sendiri.","Anggap jarum jam membuktikan pagi atau malam.","Kad jemputan di pondok masih kosong","Ketiga-tiga kad diisikan selepas misi.",[41,42,43,44],["5.3.1"]]
];
const state=(initial,during,end,extra={})=>({initial,during,end,action:during,reveal:"Hasil hanya selepas tindakan yang tepat.",wrong:"Pilihan salah tidak menyelesaikan langkah.",reset:"Kembali kepada keadaan mula.",...extra});
const row=(id,phase,copy,diagram,audio,st,more={})=>({id,phase,copy,diagram,action:st.action,audio,state:st,...more});
function taskValidity(j,t,i){
 if(j===0){
  const all=[0,1,2,3].reduce(selectTimeDial,INITIAL_TIME_DIAL);
  return t.periodIds.join(",")==="pagi,tengah-hari,petang,malam"&&all.ordered===4&&selectTimeDial(INITIAL_TIME_DIAL,2).ordered===0;
 }
 if(j===1)return i<2?t.hand===["short","long"][i]:i===2?t.minute===1:t.quarters===[2,1,3][i-3];
 if(j===2){
  const geometry=bab5ClockGeometry(t.time);if(!geometry||!t.hours?.includes(t.time.hour))return false;
  return t.mode==="set"?t.choices?.includes(geometry.longNumber):t.mode==="write"&&t.choices?.includes(suffix[t.time.minute]?.trim()||"tepat");
 }
 const answer=t.options?.[t.correct],v=t.visual;
 if(j===3&&i===1)return t.steps?.length===2&&v.items?.join(",")==="Sabtu,Ahad,Isnin"&&answer===pos(v,2)
  &&moveCalendarCursor(0,2,v.items.length)===0&&moveCalendarCursor(0,1,v.items.length)===1&&moveCalendarCursor(1,2,v.items.length)===2;
 if(j===3)return answer===[blank(v,2),null,blank(v,2),v.items.find(x=>x[1]==="Lukis")?.[0]][i];
 if(j===4)return v.kind==="clock"?answer===readClock(v.reading,false)+" "+v.scene:answer===blank(v,2);
 return false;
}
export function checkBab5StoryPreflight(draft,index=bab5Drafts.indexOf(draft)){
 if(!draft||!modes[index])return {enabled:false,authoring:false,errors:["Subtopik Bab 5 tidak disokong."]};
 const j=index,m=draft.story?.sukuJourney;
 if(!m||m.kind&&m.kind!==modes[j]||j===0&&draft.spCode!=="5.1.1")return {enabled:true,authoring:false,errors:["Media Studio tidak sepadan dengan misi."]};
 const [skill,why,misconception,initial,end,pages,sp]=goal[j];
 const customTour=m.calendarPresentation?.scenes;
 const explore=j===0?[{title:"Siang dan Malam",parts:[KW_DAY_TEXT,KW_NIGHT_COMPARE]},...(m.explore??[])]:customTour??m.explore??[];
 const tasks=j===0?[{prompt:"Sentuh Pagi. Kemudian, pilih waktu seterusnya hingga Malam.",periodIds:TIME_PERIODS.map(x=>x.id),feedback:"Pagi, tengah hari, petang dan malam dipilih mengikut urutan."}]:draft.practice?.seed_data?.items??[];
 const memory=draft.takeaway?.flashcards??[], questions=draft.questions??[];
 const urlA=m.storyArt?.opening?.url??draft.story.imageUrl, urlB=m.storyArt?.ending?.url??m.closingArt;
 const id=modes[j], opening=id+":opening";
 const cards={};
 const known=[];
 const buildRow=(id,phase,copy,diagram,keys,st,more={})=>{
  cards[id]=st; known.push(row(id,phase,copy,diagram,asAudio(m,keys),st,more));
 };
 const clips=Object.fromEntries(Object.entries(m.clips??{}).filter(([k])=>full(m.scripts?.[k])).map(([k,url])=>[k,{url,text:m.scripts[k]}]));
 const errors=[];
 buildRow("sapaan","Sapaan",draft.story.dialogue,null,["opening"],state("Belum dibuka","Dengar sapaan","Misi dibuka"));
 buildRow("misi","Misi",{text:draft.story.text,task:draft.story.helpContinuation},null,["opening"],state(initial,"Baca misi","Keputusan belum diterangkan",{reveal:"Kad awal tidak memaparkan keputusan."}));
 explore.forEach((x,i)=>{
  const doc=x.parts??x.beats??[];
  const visuals=doc.map(a=>a.visual??null).filter(Boolean);
  const v=x.time?{kind:"clock",reading:x.time}:visuals.length?{kind:"lesson-beats",items:visuals}:null;
  buildRow("teroka-"+i,"Teroka",x.title?{title:x.title,doc}:x,v,Object.keys(m.scripts??{}).filter(k=>k==="teroka-"+i||k.startsWith("teroka-"+i+"-")),state("Contoh belum dijalankan","Ikut demonstrasi satu langkah","Contoh selesai tanpa menanda pilihan dalam latihan."));
 });
 tasks.forEach((t,i)=>{
  let valid=false;try{valid=Boolean(taskValidity(j,t,i));}catch{}
  if(!valid)errors.push("cuba-"+i+": tindakan atau urutan tidak sepadan dengan data.");
  const v=t.visual??(t.time?{kind:"clock",reading:t.time}:null);
  buildRow("cuba-"+i,"Cuba",t.prompt??t.label,v,Object.keys(m.scripts??{}).filter(k=>k==="cuba-"+i||k.startsWith("cuba-"+i+"-")||k==="cuba-betul-"+i||k==="cuba-cuba-"+i),state("Jawapan belum disemak",t.prompt??"Susun kad",t.feedback??"Kad ditempatkan tanpa ulang catat"),{task:t});
 });
 memory.forEach((r,i)=>buildRow("ingat-"+i,"Ingat",{front:r.front??r.term,back:r.definition},r.visual??(r.time?{kind:"clock",reading:r.time}:null),["ingat-teka-"+i,"ingat-"+i],state("Belakang kad tersembunyi","Sentuh kad untuk semak","Paparkan penerangan",{reveal:"Belakang kad tidak didedah sebelum sentuhan."})));
 if(j===0)buildRow("ingat-lisan","Ingat",{prompt:KW_ORAL_PROMPT,response:KW_ORAL_RESPONSE,image:KW_ORAL_IMAGE,routine:KW_ROUTINE_INTRO},null,[],state("Jawapan contoh belum dibuka","Ceritakan gambar dan pilih satu rutin harian","Contoh petang dan soal rutin sesuai waktu",{reveal:"Contoh jawapan muncul selepas Semak jawapan; galakkan jawapan murid berbeza."}));
 questions.forEach((q,i)=>{
  const key=(i<5?"teras-":"bonus-")+(i%5+1),visual=bankVisual(q,j),opts=q.options??[];
  const keys=Object.keys(m.scripts??{}).filter(k=>k.startsWith("soalan-"+i+"-")||k==="betul-"+i||k==="cuba-soalan-"+i);
  buildRow(key,i<5?"Pengukuhan":"Bonus",q.stem,visual,keys,state("Pilihan belum ditanda","Pilih satu jawapan","Tunjuk penerangan selepas betul",{rule:{mode:j,index:i}}),{options:opts,answer:opts[q.correct_index],retry:q.retry});
 });
 buildRow("misi-berjaya","Misi Berjaya",draft.celebrationMessage,null,["closing","bonus-intro","bonus-done"],state("5 Pengukuhan selesai","Semak hasil cerita dan buka Bonus",end));
 if((j===3&&(!customTour||customTour.map(x=>x.id).join(",")!=="hari,relatif,bulan"))||explore.length!==(j===3?3:j===0?5:4)||memory.length!==4||tasks.length!==(j===1?6:j===0?1:4))errors.push("Bilangan atau urutan hentian sebenar berubah.");
 if(j===0&&(!unique((draft.practice?.seed_data?.items??[]).map(t=>t.id))||!/tengah hari/.test(draft.celebrationMessage??"")))errors.push("Urutan waktu atau hasil misi makan belum disahkan.");
 if(j===4&&JSON.stringify(m.missionCards?.map(x=>x[0]))!==JSON.stringify(["Waktu","Hari","Bulan"]))errors.push("Kad jemputan tidak konsisten.");
 if(!clipUrl(urlA)||!clipUrl(urlB)||urlA===urlB&&j!==4)errors.push("Pasangan aset asal tidak sepadan.");
 const normalized={kind:id,spCodes:sp,clipHashes:{},preflight:{scope:"bab5-studio-draft",skill,why,misconception,setting:"Meja/pondok Suku dan lokasi cerita asal",motive:draft.story.text,pupilAction:draft.story.helpContinuation,success:end,camera:"Lokasi dan aset cerita sedia diterima; gunakan rajah masa berasingan.",
 rendererVersion:"reviewed-studio-journey-bab5",curriculum:{reference:"Buku Teks Matematik Tahun 1 SK Jilid 2, Bab 5",pages,sp,status:"verified"},props:{sameBackdropDeterministicCards:j===4},cards,audioEvidence:clips,art:{opening:{assetId:opening,state:initial,url:urlA,reference:"aset-terbit-draf-asal"},ending:{assetId:id+":ending",state:end,url:urlB,reference:opening}},renderCases:["story-pair","diagram-counts","wrong-retry","reset","no-early-reveal","quiz-and-bonus","asset-fallback"]}};
 const result=validateStoryDiagramPreflight(normalized,questions,{ledgerFor:()=>known,deriveAnswer:derive,inspectDiagram:inspect,assetUrlAccepted:clipUrl});
 // Bind adapter data (including audio inventory and actual story overlays), not just normalized rows.
 const packet={...result.packet,studioDraft:draft,rendererScope:"ReviewedStudioJourney"};
 return {...result,packet,authoring:result.authoring&&!errors.length,errors:[...result.errors,...errors],unmappedAudio:Object.keys(m.clips??{}).filter(k=>!full(m.scripts?.[k])),audioVoiceReview:"not_verified"};
}

