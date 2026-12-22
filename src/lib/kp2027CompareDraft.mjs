const supplyNames=["Bekalan pertama","Bekalan kedua","Bekalan ketiga"];
export const supplyName=i=>supplyNames[i];
export const questionOptions=q=>q.options.map(value=>({value,label:q.kind==="sama"?value:q.numeric?String(value):supplyName(q.values.indexOf(value)),source:q.kind==="sama"||q.numeric?null:q.values.indexOf(value)}));
export const titles=["Sapaan","Misi","Teroka","Cuba","Ingat","Pengukuhan","Misi Berjaya"];
export const opening={
 welcome:"Hai, saya Suku! Hari ini kita belajar membandingkan nombor hingga seratus.",
 mission:"Tadi kita sudah labelkan bekalan benih. Sekarang, Suku belum tahu bekalan mana paling banyak dan mana paling sedikit. Boleh bantu Suku pasang label yang betul?",
 transfer:"Kalau mahu, susun pensel atau penutup botol kepada dua kumpulan. Padankan satu dengan satu. Ceritakan kepada orang di rumah bagaimana kamu tahu kumpulan mana lebih banyak.",
 finish:"Terima kasih! Kamu sudah bantu Suku pasang label. Lihat dulang penuh dahulu. Jika sama, lihat benih di luar.",
 reasoning:"Ceritakan kepada rakan: apakah yang kamu lihat dahulu, dulang penuh atau benih di luar? Mengapa?"
};
export const demos=[
 {title:"Padankan dua bekalan",values:[3,3],cue:"pair",ask:"Jom padankan benih. Ketik benih yang disorot.",observe:"Adakah kedua-dua bekalan sama banyak?",answer:"Semua benih berpasangan. Tiga dan tiga sama banyak."},
 {title:"Banyak dan sedikit: ada yang berbaki",values:[7,3],cue:"pair",ask:"Jom buat pasangan lagi. Ketik benih yang disorot.",observe:"Bekalan manakah masih ada benih tanpa pasangan?",answer:"Bekalan pertama masih ada benih tanpa pasangan. Jadi, bekalan pertama ada lebih banyak benih dan bekalan kedua ada lebih sedikit. Tujuh lebih daripada tiga. Tiga kurang daripada tujuh."},
 {title:"Barisan pendek dan panjang",values:[4,4],cue:"spacing",ask:"Lihat dua barisan benih. Satu barisan lebih panjang.",observe:"Adakah kedua-dua barisan sama banyak?",answer:"Ya. Kedua-dua barisan ada empat benih. Jarak berubah, tetapi bilangannya sama."},
 {title:"Cabaran Rumah Puluh",values:[29,34],cue:"puluh",challenge:"Wah, banyaknya benih! Kedua-dua bekalan ada lebih daripada dua puluh benih. Kalau kira satu-satu, lama juga. Ada cara lebih cepat tak?",method:"Jom lihat Rumah Puluh! Satu dulang penuh ada sepuluh benih. Bandingkan bilangan dulang penuh dahulu.",ask:"Lihat dulang penuh dahulu.",answer:"Tiga dulang lebih daripada dua. Jadi, 34 lebih daripada 29 walaupun 29 ada lebih banyak benih di luar."},
 {title:"Dulang penuh sama banyak",values:[53,58],cue:"sa",ask:"Lihat dulang penuh. Kedua-duanya sama banyak.",answer:"Lapan benih lebih daripada tiga. Jadi, 58 lebih daripada 53, dan 53 kurang daripada 58."},
 {title:"Banding tiga bekalan",values:[42,47,38],cue:"tiga",ask:"Lihat dulang penuh dahulu.",answer:"38 paling kecil kerana ada tiga dulang. 42 dan 47 sama-sama ada empat dulang. 47 paling besar kerana ada tujuh benih di luar."}
];
export const practice={values:[64,46],kind:"besar",answer:64,options:[46,64],ask:"Digit yang sama, tetapi di tempat berbeza. Bekalan yang manakah lebih banyak?",hint:"Bandingkan bilangan dulang penuh terlebih dahulu."};
const item=(values,kind,options,numeric=false)=>({values,kind,options,numeric,ask:numeric?(values.length===3?"Nombor manakah paling besar?":"Antara dua nombor ini, yang manakah lebih besar?"):{sama:"Adakah kedua-dua bekalan sama banyak?",besar:values.length===3?"Bekalan manakah paling banyak?":"Bekalan manakah lebih banyak?",kecil:values.length===3?"Bekalan manakah paling sedikit?":"Bekalan manakah lebih sedikit?"}[kind]});
export const core=[
 item([9,9],"sama",["Tidak sama banyak","Sama banyak"]),
 item([0,5],"kecil",[0,5]),
 item([60,6],"besar",[6,60],true),
 item([99,100],"besar",[100,99],true),
 item([81,76,87],"besar",[76,81,87],true)
];
export const bonus=[item([63,59],"besar",[59,63]),item([12,55],"kecil",[12,55]),item([40,41],"sama",["Sama banyak","Tidak sama banyak"]),item([67,33,63],"besar",[33,67,63]),item([92,98,83],"kecil",[92,98,83])];
export const partTwoCopy=Object.freeze({
  "count29": "Wah, betul! Bekalan pertama ada dua dulang penuh. Itu dua puluh benih.",
  "count34": "Bekalan kedua ada tiga dulang penuh. Itu tiga puluh benih. Tiga puluh lebih daripada dua puluh, walaupun bekalan pertama ada lebih banyak benih di luar dulang.",
  "tieOpen": "Bagaimana kalau dulang penuh sama banyak? Lihat, kedua-dua bekalan ada lima puluh.",
  "tieMethod": "Apabila puluh sama, barulah kita bandingkan benih di luar dulang.",
  "tieDone": "Wah, betul! Bekalan kedua ada lapan benih di luar dulang. Bekalan pertama ada tiga. Jadi, lima puluh lapan lebih daripada lima puluh tiga.",
  "tieNumbers": "Lima puluh tiga kurang daripada lima puluh lapan.",
  "small": "Betul! Bekalan ketiga ada tiga dulang penuh. Tiga puluh lapan paling kecil.",
  "threeTie": "Bekalan pertama dan kedua sama-sama ada empat puluh. Sekarang, bandingkan benih di luar dulang.",
  "large": "Wah, betul! Bekalan kedua ada tujuh benih di luar dulang. Empat puluh tujuh paling besar.",
  "recap": "Empat puluh tujuh paling besar dan tiga puluh lapan paling kecil. Kita lihat puluh dahulu. Apabila puluh sama, kita lihat sa."
});
export const twentyNineSteps=[
 {focus:"puluh",text:"Lihat dulang penuh dahulu."},
 {focus:"puluh",text:"Bekalan pertama ada dua dulang. Bekalan kedua ada tiga dulang. Tiga dulang lebih banyak daripada dua dulang."},
 {focus:"angka",text:"Jadi, 34 lebih daripada 29. 29 kurang daripada 34."}
];
export const recall=[
 {values:[24,31],focus:"puluh",prompt:"Lihat dua bekalan benih ini. Untuk tahu bekalan mana lebih banyak, kita bandingkan apa dahulu: dulang penuh atau benih di luar dulang?",answer:"Bandingkan dulang penuh dahulu. Bekalan kedua ada tiga dulang. Bekalan pertama ada dua dulang. Jadi, bekalan kedua ada lebih banyak benih."},
 {values:[32,35],focus:"sa",prompt:"Kedua-dua bekalan ada tiga dulang penuh. Apa pula yang perlu kita bandingkan untuk tahu bekalan mana lebih banyak?",answer:"Bandingkan benih di luar dulang. Bekalan kedua ada lima benih di luar. Bekalan pertama ada dua. Jadi, bekalan kedua ada lebih banyak benih."},
 {values:[5,5],focus:"",prompt:"Bayangkan setiap benih dalam bekalan pertama mempunyai satu pasangan dalam bekalan kedua. Tiada benih berbaki. Adakah kedua-dua bekalan sama banyak?",answer:"Ya, sama banyak. Setiap benih ada satu pasangan. Tiada benih berbaki."}
];
export function expected(q){
 return q.kind==="sama"?(q.values[0]===q.values[1]?"Sama banyak":"Tidak sama banyak"):q.kind==="besar"?Math.max(...q.values):Math.min(...q.values);
}
export function groups(n){
 return {trays:Math.floor(n/10),loose:n%10};
}
export function explain(q){
 const answer=expected(q);
 if(q.numeric)return q.values.length===3?answer+" paling besar antara "+q.values.join(", ")+".":answer+" lebih daripada "+Math.min(...q.values)+". "+Math.min(...q.values)+" kurang daripada "+answer+".";
 if(q.kind==="sama")return q.values[0]===q.values[1]?"Kedua-dua bekalan ada "+q.values[0]+" benih. Sama banyak.":"Bilangan benih tidak sama.";
 return supplyName(q.values.indexOf(answer))+" ada "+answer+" benih. Bekalan itu "+(q.kind==="besar"?(q.values.length===3?"paling banyak.":"lebih banyak."):(q.values.length===3?"paling sedikit.":"lebih sedikit."));
}

export function chooseDemo(d,finishedSmall=false){
 if(d.cue==="tiga")return finishedSmall?
  {cue:"sa",ask:"Lihat benih di luar dulang.",prompt:"Ketik bekalan yang paling banyak.",answerIndex:d.values.indexOf(Math.max(...d.values)),options:[0,1]}:
  {cue:"puluh",ask:"Lihat dulang penuh.",prompt:"Ketik bekalan yang paling sedikit.",answerIndex:d.values.indexOf(Math.min(...d.values)),options:[0,1,2]};
 return {cue:d.cue,ask:d.cue==="sa"?"Lihat benih di luar dulang.":d.ask,prompt:"Ketik bekalan yang lebih banyak.",answerIndex:d.values.indexOf(Math.max(...d.values)),options:[0,1]};
}
