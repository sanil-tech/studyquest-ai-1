export const title="Kenali Sifar dan 10";
export const sp="1.1.1";
export const word={0:"sifar",1:"satu",2:"dua",3:"tiga",9:"sembilan",10:"sepuluh"};
export const practice=[
 {id:"p0",count:0,options:[2,0,10],answer:0},
 {id:"p10",count:10,options:[10,0,9],answer:10},
 {id:"p-place",place:{puluh:1,sa:0},object:"guli",options:["1:0","0:9","0:1"],answer:"1:0"},
];
export const practiceTransfer=[
 {id:"p0-baharu",count:0,object:"butang",options:[10,2,0],answer:0},
 {id:"p10-baharu",count:10,object:"butang",layout:"scattered",options:[9,0,10],answer:10},
 {id:"p-place-baharu",place:{puluh:1,sa:0},object:"batang",options:["0:1","0:9","1:0"],answer:"1:0"},
];
export const practiceHints=Object.freeze({
 p0:"Bekas itu masih ada. Lihat bahagian dalam. Kita kira guli di dalam bekas, bukan bekasnya.",
 p10:"Tunjuk satu guli setiap kali kamu sebut satu nombor. Nombor terakhir ialah jumlah semuanya.",
 "p-place":"Satu kumpulan tidak bermaksud sebiji guli. Lihat guli di dalam kumpulan dan cari guli di luar.",
});
export const reinforcement=[
 {id:"q1",count:0,object:"pensel",options:[1,10,0],answer:0},
 {id:"q2",count:10,object:"pensel",layout:"scattered",options:[9,10,0],answer:10},
 {id:"q3",count:9,options:[10,0,9],answer:9},
 {id:"q4",digit:0,pictures:[1,10,0],answer:0},
 {id:"q5",digit:10,pictures:[10,0,9],answer:10},
 {id:"q6",place:{puluh:1,sa:0},options:["0:1","1:0","0:9"],answer:"1:0"},
];
export const sifarPracticeClip=q=>q?.id==="p10"?"practice":undefined;

// Speaker copy is also the script for review. No audio is generated here.
export const sifarSukuDialogue=Object.freeze({
 mission:"Aina dan Adam jumpa dua peti misteri. Nak bantu kami tengok apa yang ada di dalam?",
 openAina:"Ini peti Aina! Nak tengok apa yang ada di dalam? Ketik penutup untuk buka.",
 openAdam:"Ini peti Adam! Nak tengok apa yang ada di dalam? Ketik penutup untuk buka.",
 ainaLook:"Hmm… tengok dalam peti Aina. Kamu nampak guli tak?",
 ainaReveal:"Oh, tiada guli! Petinya masih ada, tapi bilangan gulinya sifar.",
 adamLook:"Wah, ada guli dalam peti Adam! Hmm… berapa biji agaknya? Jom kita kira sama-sama.",
 adamTotal:"Dah kira semuanya! Nombor terakhir yang kamu sebut ialah sepuluh. Jadi, ada sepuluh biji guli.",
 finish:"Kita berjaya bantu Aina dan Adam! Peti Aina tiada guli. Peti Adam ada sepuluh biji. Terima kasih kerana membantu!",
});

// Cue IDs describe the four beats. Missing approved recordings use the visual hold.
export const groupingBeats=Object.freeze({
 gather:{ms:650,cue:"group-gather",next:"travel"},
 travel:{ms:1700,cue:"group-travel",next:"focus-ten"},
 "focus-ten":{ms:1150,cue:"group-one-ten",next:"focus-zero"},
 "focus-zero":{ms:1150,cue:"group-zero-ones",next:"done"},
});

export function nextCount(current,index){
 return Number.isInteger(current)&&current>=0&&current<10&&current===index?current+1:current;
}
export function revealCount(lessonStep,revealed,marks){
 if(lessonStep===0)return revealed?0:null;
 return marks===10?10:null;
}
