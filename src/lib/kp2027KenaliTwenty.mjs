import { NUMBER_NAMES } from "../../base44/shared/kenaliTwentyLearning.mjs";
export const lessonTopic=Object.freeze({title:"Kenali Nombor 11 hingga 20",goal:"Kira guli. Kenal puluh dan sa."});
export const stages=["Sapaan","Misi","Teroka","Cuba","Ingat","Pengukuhan","Misi Berjaya"];
export const word=n=>n===10?"sepuluh":NUMBER_NAMES[n-11];
export function place(n){
 if(!Number.isInteger(n)||n<10||n>20)throw new RangeError("10–20 sahaja");
 return {tens:Math.floor(n/10),ones:n%10};
}
export const realSteps=[
 "Ambil sebelas batang aiskrim atau penutup botol.",
 "Susun sepuluh benda rapat-rapat dalam satu kumpulan.",
 "Letakkan satu lagi di sebelah kumpulan."
];
export const scripts={
 start:"Hai, saya Suku Penyu! Hari ini kita belajar nombor sebelas hingga dua puluh. Jom kira guli dan kenal puluh dan sa!",
 mission:"Lihat dua bekas Suku. Bekas kiri ada sepuluh guli. Eh, ada guli lagi di bekas kanan! Jom kita kira semuanya.",
 group:"Lihat bingkai penuh ini. Sepuluh guli dalam satu kumpulan ialah satu puluh.",
 tap11:"Kita cuba dengan sebiji dahulu. Ketik guli di luar kumpulan.",
 tap13:"Sekarang, jom kira guli dalam bekas Suku tadi. Ketik guli di luar kumpulan satu demi satu.",
 sum11:"Satu puluh dan satu sa. Semuanya sebelas.",
 sum13:"Satu puluh dan tiga sa. Semuanya tiga belas.",
 add20:"Dalam rumah Sa ada sembilan guli. Ketik guli di luar rumah untuk masukkan satu lagi.",
 gatherRecall:"Sembilan guli, tambah satu, jadi sepuluh guli di rumah Sa. Ingat tak apa kita buat apabila ada sepuluh guli di rumah Sa?",
 gather:"Kita kumpulkan kesemua sepuluh guli. Kemudian kita pindahkan satu kumpulan itu ke rumah Puluh.",
 travel:"Kita pindahkan kesemua sepuluh guli ini ke rumah Puluh.",
 tens20:"Lihat rumah Puluh. Ada dua kumpulan. Setiap kumpulan ada sepuluh guli.",
 zero20:"Lihat rumah Sa. Tiada guli di sini. Itu sifar sa. Semuanya masih dua puluh guli.",
 catalog:"Ketik satu nombor. Lihat kumpulan sepuluh dan guli lepas.",
 build:"Jom bina empat belas. Tekan Letak guli satu demi satu. Berhenti bila jumlahnya empat belas.",
 buildRetry:"Kita sudah ada satu puluh. Kira guli di luar kumpulan semula.",
 buildRight:"Wah, betul! Satu puluh dan empat sa ialah empat belas.",
 explain:"Bagaimana kamu tahu jumlahnya empat belas? Tunjuk kumpulan dan guli lepas. Sebut jawapan kamu. Bila sudah, tekan Saya sudah terangkan.",
 recall:"Lihat kumpulan sepuluh dan guli lepas. Kira semuanya dan sebut nombornya. Bila sudah, tekan Semak nombor.",
 recallCheck:"Betul jika kamu sebut dua belas. Ada satu puluh dan dua sa.",
 nextWriting:"Dah sedia untuk menulis? Kamu boleh sambung ke Tulis sebelas hingga dua puluh sekarang, atau berehat dahulu.",
 finish:"Syabas! Kamu sudah membilang dan menyebut nombor sebelas hingga dua puluh."
};
export const quiz=[
 {id:"sticks",n:16,object:"batang",ask:"Berapa batang aiskrim semuanya?",options:[15,16,17],answer:1,why:"Satu kumpulan sepuluh dan enam batang lepas ialah enam belas.",hint:"Mula daripada sepuluh. Bilang batang yang di luar kumpulan."},
 {id:"picture",n:18,ask:"Dengar nombor: lapan belas. Gambar manakah menunjukkan nombor itu?",options:[18,17,19],answer:0,picture:true,why:"Lapan belas ada satu puluh dan lapan sa.",hint:"Lihat setiap bingkai. Bilang guli yang berada di luar kumpulan."},
 {id:"twenty",n:20,object:"batang",ask:"Berapa batang aiskrim semuanya?",options:[19,18,20],answer:2,why:"Dua kumpulan sepuluh dan tiada batang lepas ialah dua puluh.",hint:"Lihat kedua-dua kumpulan. Ada berapa batang dalam setiap kumpulan?"},
 {id:"symbol",n:15,optionMode:"ordinal",ask:"Pilih angka bagi nombor lima belas.",options:[15,14,16],answer:0,why:"Lima belas ditulis 15.",hint:"Fikirkan satu puluh dan lima sa."},
 {id:"marbles",n:12,object:"guli",ask:"Berapa biji guli semuanya?",options:[11,13,12],answer:2,why:"Satu puluh dan dua sa ialah dua belas.",hint:"Mula daripada sepuluh. Bilang guli di luar bingkai penuh."}
];
export const optionLabel=i=>["Pilihan pertama","Pilihan kedua","Pilihan ketiga"][i];
export const right=q=>"Betul! "+q.why;
export const retry=q=>"Cuba lagi. "+q.hint;

export function voiceScripts(){
 const {finish,...newDialogue}=scripts;
 return {...newDialogue,
  ...Object.fromEntries(realSteps.map((line,i)=>["real-"+i,line])),
  ...Object.fromEntries(quiz.flatMap(q=>[["question-"+q.id,q.ask],["right-"+q.id,right(q)],["retry-"+q.id,retry(q)]])),
  ...Object.fromEntries(["Gambar pertama.","Gambar kedua.","Gambar ketiga."].map((line,i)=>["picture-"+i,line])),
  ...Object.fromEntries([0,1,2].map(i=>["ordinal-"+i,optionLabel(i)+"."])),
  "number-20":"Dua puluh."
 };
}
export function twentyOptionAudioKey(q,n,option){
 if(q.picture)return "picture-"+option;
 if(q.optionMode==="ordinal")return "ordinal-"+option;
 return "number-"+n;
}
export function reviewQuestionTracks(q){
 return [{key:"question-"+q.id},...q.options.map((n,option)=>({key:twentyOptionAudioKey(q,n,option),option}))];
}

// Use the existing short attention cue only after the active instruction finishes.
export function twentyNextCue({ready,enabled,speaking,hasClip,heard,failed,sapaan=false,disabled=false}){
 if(disabled||!ready||speaking)return undefined;
 if(sapaan||!enabled||!hasClip||failed)return "quiet";
 return heard?"ready":undefined;
}
