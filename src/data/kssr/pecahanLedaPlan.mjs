import {FRAC_CHAPTER,fracNames,sceneReading} from "./pecahanTahun1.mjs";

// Fixed editorial scripts. Never include a learner profile or generate audio in pupil mode.
export const PECAHAN_LEDA_PROFILE=Object.freeze({
  voice:"Leda", locale:"ms-MY", version:"pecahan-ms-my-v1",
  style:"Baca teks sahaja, tanpa menambah atau menukar perkataan. Gunakan Bahasa Melayu Malaysia yang semula jadi, bukan loghat Indonesia. Suara Suku Penyu mesra, lembut dan ceria. Baca dengan jelas pada tempo sederhana, dengan jeda pendek antara ayat. Sebut pecahan dengan jelas. Jangan nyanyi. Tiada muzik atau bunyi latar.",
});
const smallNumbers=["sifar","satu","dua","tiga","empat","lima","enam","tujuh","lapan","sembilan","sepuluh"];
export function spokenPecahan(value){
 return String(value??"").normalize("NFC").replace(/\b[123]\/[24]\b/g,x=>fracNames[x]?.toLowerCase()??x)
   .replace(/[½¼¾]/g,x=>({"½":"satu perdua","¼":"satu perempat","¾":"tiga perempat"})[x])
   .replace(/\b(?:10|[0-9])\b/g,x=>smallNumbers[Number(x)]).replace(/\s+/g," ").trim();
}
const sentence=s=>/[.!?]$/.test(s)?s:s+".";
const sayOptions=(q)=>"Pilihan jawapan. "+q.options.map(x=>sentence(/^[ABC]$/.test(x)?"Rajah "+x:spokenPecahan(x))).join(" ");
const join=(...s)=>s.filter(Boolean).map(x=>sentence(spokenPecahan(x))).join(" ");
export const PECAHAN_LEDA_GROUPS=["Misi","Teroka","Cuba","Ingat","Pengukuhan","Bonus","Misi Berjaya"];
export const pecahanLedaPlan=Object.freeze(FRAC_CHAPTER.flatMap(lesson=>{
 const clips=[];
 const put=(group,slot,label,script)=>clips.push(Object.freeze({id:lesson.id+"--"+slot,mission:lesson.id,group,slot,label,script:spokenPecahan(script)}));
 const s=sceneReading(lesson); // no nickname; audio remains valid regardless of the pupil preview name
 put("Misi","opening","Sapaan dan misi",join(s.greet,s.story,s.challenge));
 lesson.teach.forEach((topic,card)=>topic.steps.forEach((frame,index)=>{
  put("Teroka","teroka-"+(card+1)+"-"+(index+1),topic.title+" · Langkah "+(index+1),frame.say);
 }));
 const p=lesson.practice;
 if(p.startTarget){
  put("Cuba","cuba-awal","Arahan: dua bahagian",p.startPrompt);
  put("Cuba","cuba-awal-betul","Maklum balas: dua bahagian",join("Betul!",p.startExplain));
 }
 put("Cuba","cuba","Arahan sentuh",p.prompt);
 put("Cuba","cuba-betul","Maklum balas betul",join("Betul!",p.explain));
 put("Cuba","cuba-petunjuk","Petunjuk",p.hint);
 put("Cuba","cuba-kurang","Terlalu banyak dipilih","Terlalu banyak. Sentuh satu bahagian berwarna untuk buang warna.");
 lesson.cards.forEach((c,i)=>{
  const k="ingat-"+(i+1);
  const front=fracNames[c.title]?"Lihat pecahan pada kad. Apakah maksudnya?":c.title;
  put("Ingat",k,c.title+" · Depan",join(front,"Sentuh kad untuk selak"));
  put("Ingat",k+"-jawapan",c.title+" · Belakang",c.prompt);
 });
 for(const mode of ["core","bonus"]){
  const section=mode==="core"?"Pengukuhan":"Bonus";
  lesson[mode].forEach((q,i)=>{
   const k=(mode==="core"?"teras":"bonus")+"-"+(i+1);
   const label="Soalan "+(i+1);
   put(section,k,label,join(q.prompt,sayOptions(q)));
   put(section,k+"-betul",label+" · Betul",join("Betul!",q.feedback));
   put(section,k+"-petunjuk",label+" · Petunjuk",join("Cuba lagi",q.hint));
  });
 }
 put("Misi Berjaya","closing","Babak penutup",join(s.closing,s.result,s.skill));
 return clips;
}));
export const pecahanLedaById=Object.freeze(Object.fromEntries(pecahanLedaPlan.map(x=>[x.id,x.script])));
