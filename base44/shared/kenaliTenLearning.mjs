import { isTenDraft } from "./studioSubtopicDraft.mjs";
export const TEN_REVISION = "kenali-1-10-bilang-sebut-padan-r1";
export const NUMBER_WORDS = ["","satu","dua","tiga","empat","lima","enam","tujuh","lapan","sembilan","sepuluh"];
export const TEN_FOCUS = "Saya boleh membilang 1 hingga 10 dan memadankan jumlah dengan angka serta nama nombor.";
// Visible learner mission; independent of persisted content and recorded scripts.
export const TEN_MISSION_DISPLAY = "Aina dan Adam mahu tahu jumlah guli mereka. Jom kira guli satu demi satu dan sebut jumlahnya!";
export const TEN_STORY = "Di dalam bilik, Aina dan Adam bermain guli. Mereka mahu tahu bilangan guli dalam setiap kumpulan.";
const specs = [[3,"count"],[6,"word"],[8,"match"],[1,"match"],[10,"count"],[7,"scatter"],[2,"word"],[4,"match"],[5,"scatter"],[9,"match"]];
const types=["STORY_HOOK","LEARNING_OBJECTIVE","CONCEPT_CPA","WORKED_EXAMPLE","INTERACTIVE_PRACTICE","KNOWLEDGE_CHECK","KEY_TAKEAWAY","MISSION_COMPLETE"];
export const TEN_AI_SPEC = `Matematik Tahun 1, Kenali 1 hingga 10. Rujukan buku teks Matematik Tahun 1 SK Jilid 1 m.s.5–6: bilang, sebut, padankan jumlah, angka dan perkataan. BUKAN banding mana lebih banyak, sifar, operasi, atau >/<. Sediakan hanya JSON {"ten_quiz":[{"count":3,"skill":"count"}]}. Tepat 10 entri: setiap bilangan integer 1 hingga 10 muncul tepat sekali. Lima awal round teras menggunakan count, word dan match (sekurang-kurangnya satu setiap jenis), tanpa scatter. Lima akhir round pilihan, dua atau lebih scatter. Skill count = kira guli teratur; word = padankan angka dengan perkataan; match = padankan perkataan dengan angka; scatter = kira guli yang disusun berbeza. Antara lima soalan awal, pastikan ada contoh 1–3, 4–6, dan 7–10. Contoh satu entri di atas hanya format. Rajah, soalan dan jawapan dibina daripada count/skill yang sama, jadi jangan pulangkan gambar, teks atau nombor tambahan.`;
export function readTenQuizSpecs(value) {
  if (!Array.isArray(value) || value.length !== 10 || value.some(x=>!Number.isInteger(x?.count)||x.count<1||x.count>10||!["count","word","match","scatter"].includes(x.skill)) ||
      new Set(value.map(x=>x.count)).size!==10) return null;
  const core=value.slice(0,5), optional=value.slice(5);
  if (!["count","word","match"].every(skill=>core.some(x=>x.skill===skill)) || core.some(x=>x.skill==="scatter") ||
      ![0,1,2].every(b=>core.some(x=>Math.min(2,Math.floor((x.count-1)/3))===b)) || optional.filter(x=>x.skill==="scatter").length<2) return null;
  return value.map(({count,skill})=>({count,skill}));
}
export function makeTenQuestion({count,skill},i) {
  const order=[count, ...[1,2,3].map(x=>((count+x-1)%10)+1)];
  const shift=(i*3+1)%4, values=[...order.slice(shift),...order.slice(0,shift)];
  const word=NUMBER_WORDS[count], options=values.map(n=>skill==="word"?NUMBER_WORDS[n]:String(n));
  const group = String.fromCharCode(65+i);
  return {stem:skill==="word"?("Apakah nama bagi angka "+count+"?"):skill==="match"?('Pilih angka bagi “'+word+'”.'):skill==="scatter"?"Kira guli berselerak dalam Rajah "+group+". Berapa biji?":"Berapa biji guli dalam Rajah "+group+"?",
    options,correct_index:values.indexOf(count),explanation:"Bilangan ini ialah "+count+", disebut "+word+".",
    hint:skill==="count"||skill==="scatter"?"Tunjuk dan kira setiap guli sekali sahaja.":"Ingat padanan angka dengan nama nombor.",
    visual:["count","scatter"].includes(skill)?{type:"ten_marble_array",object:"guli",count,layout:skill==="scatter"?"scatter":"rows"}:null,round:i<5?"core":"practice",tp_level:""};
}
export function prepareTenLesson(lesson, modelSpecs) {
  if (!isTenDraft(lesson?.metadata||lesson?.meta) || !Array.isArray(lesson.blocks) || types.some((t,i)=>lesson.blocks[i]?.block_type!==t)) throw new Error("Pilih draf Kenali 1 hingga 10 yang lengkap.");
  if (modelSpecs && !readTenQuizSpecs(modelSpecs)) throw new Error("Pelan soalan AI tidak sah.");
  const selected=modelSpecs ?? specs.map(([count,skill])=>({count,skill}));
  const content=[
    {story_text:TEN_STORY,help_continuation:"Mari kira guli satu demi satu.",mascot_dialogue:"Jom kira dan sebut nombor bersama Suku Penyu.",tts_script:TEN_STORY,image_url:"",ten_revision:TEN_REVISION},
    {i_can_statement:TEN_FOCUS},
    {concrete:{title:"Kira 1 hingga 3",count:3,explanation:"Sentuh setiap biji guli sekali sahaja."},
     pictorial:{title:"Kira 4 hingga 6",count:6,explanation:"Kira guli mengikut baris."},
     abstract:{title:"Kira 7 hingga 10",count:10,explanation:"Sebut jumlahnya. Padankan dengan angka dan nama nombor.",key_term:"Jumlah",key_definition:"Nombor terakhir yang disebut menunjukkan jumlah objek."}},
    {problem_statement:"Kira tujuh biji guli.",visual:{type:"ten_marble_array",object:"guli",count:7,layout:"rows"},
     solution_steps:["Tunjuk setiap biji guli sekali.","Nombor terakhir yang disebut ialah tujuh.","Padankan jumlah itu dengan 7 dan perkataan tujuh."],correct_reasoning:"Jumlah tidak berubah apabila guli disusun semula.",common_mistake:"Mengira guli yang sama dua kali."},
    {widget_type:"matching_cards",instruction:"Kira guli. Pilih angka yang sepadan.",seed_data:{pairs:[2,5,7,9].map(n=>({left:n+" biji guli",right:String(n),count:n}))}},
    {questions:selected.map(makeTenQuestion)},
    {summary_points:["Kira setiap guli sekali.","Sebut nombor terakhir. Itulah jumlahnya.","Padankan jumlah dengan angka dan nama nombor."],memory_tip:"Bilang, sebut, padan.",
     flashcards:[3,6,10].map(n=>({term:n+" biji guli",definition:n+" · "+NUMBER_WORDS[n],count:n,visual:{type:"ten_marble_array",object:"guli",count:n,layout:"rows"}}))},
    {celebration_message:"Syabas! Kamu sudah berlatih membilang, menyebut dan memadankan nombor.",badge_name:"",total_xp:0,total_coins:0}
  ];
  return {...lesson,lesson_version_id:undefined,is_fallback:false,
    metadata:{...(lesson.metadata||lesson.meta),title:"Kenali 1 hingga 10: Bilang, Sebut, Padan"},
    blocks:lesson.blocks.map((b,i)=>({...b,content:content[i]}))};
}
