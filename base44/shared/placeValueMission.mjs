export const PLACE_SUBTOPIC = "Kenali Nilai Tempat dan Nilai Digit";
export const PLACE_TITLE = "Papan Label Kebun";
const identityText = s => String(s || "").trim().replace(/\s+/g, " ").toLowerCase();
export function isPlaceValueMission({subject,grade,topic,subtopic,sp_code} = {}) {
  return [subject,grade,topic,subtopic,sp_code].map(identityText).join("|") ===
    ["matematik","tahun 1","nombor hingga 100",PLACE_SUBTOPIC.toLowerCase(),"1.6.1"].join("|");
}

export const PLACE_PROMPT = [
  "Susun pelan nota StudyQuest Matematik Tahun 1 SP 1.6.1. Tema papan label Kebun Suku.",
  "Pilih enam integer sahaja; tulis objek JSON TANPA markdown atau kunci tambahan.",
  "Format tepat: { \"guided\": 35, \"pair\": 42, \"ones\": 76, \"zero\": 30, \"tens\": 54, \"mirror\": 27 }.",
  "Nombor di atas hanya contoh format. Cuba nombor lain yang sah.",
  "guided, pair, ones, tens antara 21 dan 98 dengan digit puluh dan sa bukan sifar dan berbeza.",
  "zero mestilah gandaan 10 dari 20 hingga 90. mirror antara 23 dan 48 dengan digit sa 5 hingga 8.",
  "Semua enam nombor mesti unik dan bukan 46 atau 60. Nombor terbalik daripada mirror juga mesti unik.",
  "Jangan jana teks soalan, gambar, jawapan, ganjaran atau penilaian TP."
].join("\n");

const keys = ["guided","pair","ones","zero","tens","mirror"];
const isTwo = n => Number.isInteger(n) && n>=21 && n<=98 && n%10>0 && Math.floor(n/10)!==n%10;
const reverse = n => n%10*10+Math.floor(n/10);
export function validatePlacePlan(plan) {
  if (!plan||Array.isArray(plan)||typeof plan!=="object"||Object.keys(plan).length!==keys.length) return null;
  if (!keys.every(k=>Number.isInteger(plan[k]))) return null;
  if (["guided","pair","ones","tens"].some(k=>!isTwo(plan[k]))) return null;
  if (plan.zero<20||plan.zero>90||plan.zero%10!==0) return null;
  if (plan.mirror<23||plan.mirror>48||plan.mirror%10<5||plan.mirror%10>8) return null;
  const seen=[...keys.map(k=>plan[k]),reverse(plan.mirror),46,60];
  return new Set(seen).size===seen.length ? Object.fromEntries(keys.map(k=>[k,plan[k]])) : null;
}

const weights = {ratus:100,puluh:10,sa:1};
export function makePlaceQuestion(number, place, kind, slot=0) {
  if (!Number.isInteger(number)||number<10||number>100||!Object.hasOwn(weights,place)||!["tempat","nilai"].includes(kind)||(place==="ratus"&&number!==100)) {
    throw new Error("Soalan nilai tempat di luar skop.");
  }
  const weight=weights[place];
  const digit=Math.floor(number/weight)%10;
  const correct=kind==="tempat"?place:String(digit*weight);
  const names=number===100?["ratus","puluh","sa"]:["puluh","sa"];
  const other=place==="sa"?Math.floor(number/10)%10:number%10;
  const numeric=[digit,other,digit*10,digit*100,number,0,1,10].map(String);
  const distractors=[...new Set(kind==="tempat"?names:numeric)].filter(o=>o!==correct).slice(0,kind==="tempat"?names.length-1:2);
  distractors.splice(slot%(distractors.length+1),0,correct);
  const target=number===100&&digit===0?`digit 0 yang digaris dalam ${number}`:`digit ${digit} dalam ${number}`;
  return {
    number,place,digit,kind,answer:correct,options:distractors,
    prompt:kind==="tempat"?`Apakah tempat bagi ${target}?`:`Berapakah nilai ${target}?`,
    hint:number===100
      ?"Lihat tiga tempat dari kanan: sa, puluh, ratus. Perhatikan digit yang bergaris."
      :kind==="tempat"
        ?"Mula dari kanan: sa, kemudian puluh. Pilih nama tempat digit yang bergaris."
        :"Lihat digit yang bergaris. Adakah tempatnya mewakili kumpulan sepuluh atau satu-satu?",
    feedback:`Digit ${digit} di tempat ${place} bernilai ${digit*weight}.`
  };
}
export function makePlacePack(plan) {
  const safe=validatePlacePlan(plan);
  if(!safe)return null;
  const {guided,pair,ones,zero,tens,mirror}=safe;
  const m=reverse(mirror);
  const q=(...args)=>makePlaceQuestion(...args);
  const questionSets=[
    [q(pair,"puluh","tempat",1),q(pair,"puluh","nilai",0),q(ones,"sa","tempat",0),q(zero,"sa","nilai",1),q(tens,"puluh","nilai",2)],
    [q(mirror,"sa","nilai",2),q(m,"puluh","nilai",1),q(guided,"sa","tempat",1),q(100,"ratus","tempat",1),q(100,"ratus","nilai",2)]
  ];
  return {plan:safe,guided,questionSets,flash:[q(46,"puluh","tempat"),q(guided,"sa","nilai"),q(60,"sa","nilai"),q(100,"ratus","tempat")]};
}

// A different generated plan must not pick up a recording for a different number.
export function placeReviewFlashSlot(question, shown) {
  return ["ingat",question.number,question.place,question.kind,shown?"jawapan":"soalan"].join("-");
}
