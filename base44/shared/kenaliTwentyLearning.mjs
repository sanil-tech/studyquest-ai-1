// SP 1.2.1 restricts the curriculum, but the full identity selects the lesson.
export const TWENTY_META=Object.freeze({subject:"Matematik",grade:"Tahun 1",topic:"Nombor hingga 100",subtopic:"Kenali 11 hingga 20",sp_code:"1.2.1"});
export const TWENTY_REVISION="kenali-11-20-padan-v2";
export const TWENTY_NAME=TWENTY_META.topic+" — "+TWENTY_META.subtopic;
export const TWENTY_TITLE="Kenali 11 hingga 20: Satu Kumpulan 10";
export const NUMBER_NAMES=Object.freeze(["sebelas","dua belas","tiga belas","empat belas","lima belas","enam belas","tujuh belas","lapan belas","sembilan belas","dua puluh"]);
export const TWENTY_SKILLS=Object.freeze(["count","name","digit"]);
export const TWENTY_GUIDE=Object.freeze([11,13,19,20]);
// Visible learner mission; independent of the reviewed draft fingerprint.
export const TWENTY_MISSION_DISPLAY = "Suku Penyu ada dua bekas guli. Jom bilang 10 guli di bekas pertama, kemudian bilang guli di bekas kedua!";
export const TWENTY_PROMPT=`Matematik KSSR Tahun 1, Kenali 11 hingga 20, SP 1.2.1. Objektif: bina satu kumpulan sepuluh; bilang baki; sebut dan padankan jumlah dengan angka dan perkataan. Tunjukkan 20 sebagai dua kumpulan sepuluh. Ini latihan mengenal bilangan, bukan operasi tambah, perbandingan, atau latihan nilai tempat. Pulangkan satu objek JSON sahaja dengan kunci items: {"items":[{"number":11,"skill":"count"}]}. Contoh menunjukkan bentuk satu entri, bukan panjang sebenar. Sediakan tepat 10 entri dengan semua integer 11–20, satu kali setiap satu. Setiap entri hanya mempunyai number dan skill. Skill: count (kira objek), name (angka kepada perkataan), digit (perkataan kepada angka). Entri 1 wajib 13 dengan skill count dan entri 5 wajib 20 dengan skill count. Lima soalan pertama mesti meliputi ketiga-tiga skill. Lima soalan pilihan bermula pada entri keenam. Jangan jana ayat, warna, rajah, pilihan, jawapan, audio, markah atau ganjaran. Sistem membina semuanya berdasarkan number.`;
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
  if(core[0].number!==13||core[0].skill!=="count"||core[4].number!==20||core[4].skill!=="count"||
     !TWENTY_SKILLS.every(skill=>core.some(x=>x.skill===skill)))return null;
  return raw.items.map(({number,skill})=>({number,skill}));
}
export const TWENTY_REVIEWED_PLAN={items:[{number:13,skill:"count"},{number:11,skill:"digit"},{number:16,skill:"name"},{number:19,skill:"count"},{number:20,skill:"count"},{number:12,skill:"name"},{number:14,skill:"count"},{number:15,skill:"digit"},{number:17,skill:"count"},{number:18,skill:"name"}]};
export function twentyModel(number) {
  if (!Number.isInteger(number)||number<11||number>20) throw new RangeError("Nombor mesti 11 hingga 20.");
  return {number,word:NUMBER_NAMES[number-11],groups:number===20?[10,10]:[10,number-10]};
}
function countExplanation(m) {
  return m.number===20 ? "Setiap bekas ada 10 guli. Semuanya ada 20 guli. Kita sebut dua puluh." :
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
      stem:skill==="count"?"Kira guli dalam kedua-dua bekas. Berapa biji semuanya?":skill==="name"?"Lihat angka ini. Pilih nama nombornya.":"Pilih angka bagi nombor ini.",
      cue:skill==="name"?String(number):skill==="digit"?m.word:null,
      options:values.map(n=>skill==="name"?twentyModel(n).word:String(n)),
      correct_index:values.indexOf(number),
      explanation:skill==="count"?countExplanation(m):"Angka "+number+" disebut "+m.word+".",
      hint:skill==="count"?"Mulakan dengan 10 dalam bekas pertama. Kemudian bilang guli di bekas kedua.":(skill==="name"?"Sebut nombor ini. Kemudian baca pilihan satu demi satu.":"Baca nama nombor ini. Cari angka yang kamu sebut begitu.")};
  });
}
export function buildTwentyDraft(plan) {
  const questions=buildTwentyBank(plan);
  return {metadata:{...TWENTY_META,title:TWENTY_TITLE},blocks:[
    {block_type:"STORY_HOOK",content:{text:"Suku Penyu mahu menyusun guli. Satu bekas muat 10 biji. Mari bantu Suku!",twenty_revision:TWENTY_REVISION,twenty_plan:{items:readTwentyPlan(plan)}}},
    {block_type:"LEARNING_OBJECTIVE",content:{text:"Bina satu kumpulan sepuluh. Kemudian bilang, sebut dan padankan."}},
    {block_type:"CONCEPT_CPA",content:{examples:TWENTY_GUIDE.map(twentyModel)}},
    {block_type:"WORKED_EXAMPLE",content:{model:twentyModel(13),steps:["Isi bekas pertama dengan 10 guli.","Bilang guli yang belum masuk ke bekas pertama.","Sebut jumlah guli. Padankan angka dan perkataannya."]}},
    {block_type:"INTERACTIVE_PRACTICE",content:{examples:[12,15,20].map(twentyModel),bridge:{example:twentyModel(13),tryWord:twentyModel(11).word,tryOptions:[12,11,13].map(String),correct:String(twentyModel(11).number)}}},
    {block_type:"KNOWLEDGE_CHECK",content:{questions}},
    {block_type:"KEY_TAKEAWAY",content:{models:[11,13,19,20].map(twentyModel)}},
    {block_type:"MISSION_COMPLETE",content:{text:"Syabas! Kamu sudah membilang, menyebut dan memadankan nombor hingga 20."}}
  ]};
}
export function markTwenty(picked,i,total) {
  if (!Number.isInteger(i)||i<0||i>=total||picked.includes(i)||i!==picked.length) return picked;
  return [...picked,i];
}

const orderedTypes=["STORY_HOOK","LEARNING_OBJECTIVE","CONCEPT_CPA","WORKED_EXAMPLE","INTERACTIVE_PRACTICE","KNOWLEDGE_CHECK","KEY_TAKEAWAY","MISSION_COMPLETE"];
function payload(row) {
  const raw=row?.payload ?? row?.content;
  try{return typeof raw==="string"?JSON.parse(raw):raw||{}}catch{return {}}
}
export function hasTwentyMarker(blocks) {
  return Array.isArray(blocks) && blocks.some(b=>b.block_type==="STORY_HOOK" && typeof payload(b).twenty_revision==="string");
}
export function readTwentyJourney(blocks) {
  if(!Array.isArray(blocks)||blocks.length!==orderedTypes.length||
     blocks.some((block,i)=>block.block_type!==orderedTypes[i]))return null;
  const story=payload(blocks[0]);
  if(story.twenty_revision!==TWENTY_REVISION) return null;
  const plan=readTwentyPlan(story.twenty_plan);
  if(!plan) return null;
  const draft=buildTwentyDraft({items:plan});
  const stable=v=>Array.isArray(v)?v.map(stable):v && typeof v==="object"?Object.fromEntries(Object.keys(v).sort().map(k=>[k,stable(v[k])])):v;
  if(blocks.some((b,i)=>Object.entries(draft.blocks[i].content).some(([k,v])=>
      JSON.stringify(stable(payload(b)[k]))!==JSON.stringify(stable(v)))))return null;
  if (story.suku_audio && typeof story.suku_audio==="object" && !Array.isArray(story.suku_audio)) {
    draft.blocks[0].content.suku_audio=story.suku_audio;
  }
  return draft;
}
export function twentyPublishedView(pkg, blocks) {
  if(!hasTwentyMarker(blocks))return {kind:"other"};
  const cc=pkg?.curriculum_context;
  const correctIdentity=isTwenty({subject:cc?.subject_name,grade:pkg?.lesson?.year_level || cc?.form_level,
    topic:cc?.topic_name,subtopic:TWENTY_META.subtopic,sp_code:pkg?.lesson?.sp_code || cc?.learning_standard_code}) &&
    [TWENTY_NAME,TWENTY_TITLE,TWENTY_META.subtopic].some(label=>normalize(pkg?.lesson?.topic_name)===normalize(label));
  const verified=Boolean(pkg?.version?.id)&&pkg?.lesson?.status==="published"&&
    (!pkg.version.status||pkg.version.status==="published");
  const lesson=correctIdentity&&verified?readTwentyJourney(blocks):null;
  return lesson?{kind:"twenty",lesson}:{kind:"blocked"};
}

// Mirrors the getLearningPackage envelope. Called only by the dev preview and tests.
export function twentySamplePackage() {
  const draft=buildTwentyDraft(TWENTY_REVIEWED_PLAN);
  return {
    success:true,
    curriculum_context:{subject_name:TWENTY_META.subject,topic_name:TWENTY_META.topic,form_level:TWENTY_META.grade,learning_standard_code:TWENTY_META.sp_code},
    lesson:{id:"qa-kenali-11-20",topic_name:TWENTY_NAME,year_level:TWENTY_META.grade,sp_code:TWENTY_META.sp_code,status:"published"},
    version:{id:"qa-kenali-11-20-r2"},
    content_blocks:draft.blocks.map((b,i)=>({block_type:b.block_type,order_number:i+1,payload:JSON.parse(JSON.stringify(b.content))})),
  };
}
