const supplyNames=["Bekalan pertama","Bekalan kedua","Bekalan ketiga"];
export const supplyName=i=>supplyNames[i];
export const questionOptions=q=>q.options.map(value=>({value,label:q.kind==="sama"?value:q.numeric?String(value):supplyName(q.values.indexOf(value)),source:q.kind==="sama"||q.numeric?null:q.values.indexOf(value)}));
export const titles=["Sapaan","Misi","Teroka","Cuba","Ingat","Pengukuhan","Misi Berjaya"];
export const opening={
 welcome:"Hai, kawan! Ingat lagi benih yang kita kira tadi? Wah, hari ini Suku ada cabaran baharu untuk kamu! Jom belajar membandingkan nombor hingga seratus!",
 mission:"Alamak! Suku ada tiga bekalan benih. Suku belum tahu bekalan mana yang paling banyak dan mana yang paling sedikit. Boleh kamu bantu pasang label yang betul? Jom kita belajar cara membandingkannya!",
 transfer:"Kalau mahu, susun pensel atau penutup botol kepada dua kumpulan. Padankan satu dengan satu. Ceritakan kepada orang di rumah bagaimana kamu tahu kumpulan mana lebih banyak.",
 finish:"Hore! Kita berjaya! Bekalan yang ada empat puluh tujuh benih paling banyak. Bekalan yang ada tiga puluh lapan benih paling sedikit. Terima kasih kerana membantu Suku memasang label yang betul! Kamu sudah berlatih membandingkan nombor hingga seratus.",
 reasoning:"Ceritakan kepada rakan: apakah yang kamu lihat dahulu, dulang penuh atau benih di luar? Mengapa?",
 coreDone:"Wah, semua latihan utama sudah selesai! Mahu cuba cabaran bonus?"
};
export const demos=[
 {title:"Padankan dua bekalan",values:[3,3],cue:"pair",ask:"Jom padankan benih. Ketik benih yang disorot.",observe:"Adakah kedua-dua bekalan sama banyak?",answer:"Semua benih berpasangan. Tiga dan tiga sama banyak."},
 {title:"Banyak dan sedikit: ada yang berbaki",values:[7,3],cue:"pair",ask:"Jom buat pasangan lagi. Ketik benih yang disorot.",observe:"Bekalan manakah masih ada benih tanpa pasangan?",answer:"Bekalan pertama masih ada benih tanpa pasangan. Jadi, bekalan pertama ada lebih banyak benih dan bekalan kedua ada lebih sedikit. Tujuh lebih daripada tiga. Tiga kurang daripada tujuh."},
 {title:"Barisan pendek dan panjang",values:[4,4],cue:"spacing",ask:"Lihat dua barisan benih. Satu barisan lebih panjang.",observe:"Adakah kedua-dua barisan sama banyak?",answer:"Ya. Kedua-dua barisan ada empat benih. Jarak berubah, tetapi bilangannya sama."},
 {title:"Cabaran Rumah Puluh",values:[29,34],cue:"puluh",challenge:"Wah, banyaknya benih! Kedua-dua bekalan ada lebih daripada dua puluh benih. Kalau kira satu-satu, lama juga. Ada cara lebih cepat tak?",method:"Jom lihat Rumah Puluh! Satu dulang penuh ada sepuluh benih. Bandingkan bilangan dulang penuh dahulu.",ask:"Lihat dulang penuh dahulu.",answer:"Tiga dulang lebih daripada dua. Jadi, 34 lebih daripada 29 walaupun 29 ada lebih banyak benih di luar."},
 {title:"Dulang penuh sama banyak",values:[53,58],cue:"sa",ask:"Lihat dulang penuh. Kedua-duanya sama banyak.",answer:"Lapan benih lebih daripada tiga. Jadi, 58 lebih daripada 53, dan 53 kurang daripada 58."},
 {title:"Banding tiga bekalan",values:[42,47,38],cue:"tiga",ask:"Lihat dulang penuh dahulu.",answer:"38 paling kecil kerana ada tiga dulang. 42 dan 47 sama-sama ada empat dulang. 47 paling besar kerana ada tujuh benih di luar."}
];
const same=["Tidak sama banyak","Sama banyak"];
const item=(id,concept,values,kind,options,extra={})=>({id,concept,values,kind,options,...extra,
 ask:extra.ask??(extra.numeric?(values.length===3?(kind==="besar"?"Nombor manakah paling besar?":"Nombor manakah paling kecil?"):"Antara dua nombor ini, yang manakah lebih besar?"):{sama:"Adakah kedua-dua bekalan sama banyak?",besar:values.length===3?"Bekalan manakah paling banyak?":"Bekalan manakah lebih banyak?",kecil:values.length===3?"Bekalan manakah paling sedikit?":"Bekalan manakah lebih sedikit?"}[kind])});
export const practice=item("cuba","puluh",[64,46],"besar",[46,64],{ask:"Digit yang sama, tetapi di tempat berbeza. Bekalan yang manakah lebih banyak?"});
export const core=[
 item("t-sama","sama",[9,9],"sama",same,{visual:"seeds"}),
 item("t-jarak","jarak",[6,6],"sama",[...same].reverse(),{visual:"spacing",ask:"Jarak benih berbeza. Adakah kedua-dua bekalan sama banyak?"}),
 item("t-banyak","banyak",[5,8],"besar",[5,8],{visual:"seeds"}),
 item("t-sifar","sifar",[5,0],"kecil",[0,5]),
 item("t-puluh","puluh",[48,53],"besar",[48,53]),
 item("t-sa","sa",[76,72],"kecil",[72,76]),
 item("t-digit","digit",[60,6],"besar",[6,60],{numeric:true}),
 item("t-ratus","ratus",[99,100],"besar",[100,99],{numeric:true}),
 item("t-terbesar","terbesar",[81,76,87],"besar",[76,81,87],{numeric:true}),
 item("t-terkecil","terkecil",[54,45,59],"kecil",[54,59,45],{numeric:true})
];
export const bonus=[
 item("b-aplikasi","aplikasi",[63,59],"besar",[59,63],{ask:"Suku perlukan lebih banyak benih untuk batas yang panjang. Bekalan manakah patut Suku bawa?"}),
 item("b-penaakulan","penaakulan",[40,41],"sama",[...same].reverse(),{ask:"Dua bekalan ada empat dulang penuh setiap satu. Adakah kedua-dua bekalan sama banyak?"}),
 item("b-pindahan","pindahan",[92,98,83],"kecil",[92,98,83],{ask:"Suku mahu gunakan bekalan paling sedikit dahulu. Bekalan manakah patut Suku ambil?"})
];
export const assessmentPlan=Object.freeze({core,bonus});
export function assessmentStep(step){
 if(step<core.length)return {set:"core",item:core[step],index:step+1,total:core.length,terminal:step===core.length-1};
 if(step===core.length)return {set:"interlude"};
 const i=step-core.length-1;
 return {set:"bonus",item:bonus[i],index:i+1,total:bonus.length,terminal:i===bonus.length-1};
}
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
const recallPuluh={values:[24,31],focus:"puluh",prompt:"Lihat dua bekalan benih ini. Untuk tahu bekalan mana lebih banyak, kita bandingkan apa dahulu: dulang penuh atau benih di luar dulang?",answer:"Bandingkan dulang penuh dahulu. Bekalan kedua ada tiga dulang. Bekalan pertama ada dua dulang. Jadi, bekalan kedua ada lebih banyak benih."};
const recallSa={values:[32,35],focus:"sa",prompt:"Kedua-dua bekalan ada tiga dulang penuh. Apa pula yang perlu kita bandingkan untuk tahu bekalan mana lebih banyak?",answer:"Bandingkan benih di luar dulang. Bekalan kedua ada lima benih di luar. Bekalan pertama ada dua. Jadi, bekalan kedua ada lebih banyak benih."};
export const recall=[
 {values:[5,5],focus:"",prompt:"Bayangkan setiap benih dalam bekalan pertama mempunyai satu pasangan dalam bekalan kedua. Tiada benih berbaki. Adakah kedua-dua bekalan sama banyak?",answer:"Ya, sama banyak. Setiap benih ada satu pasangan. Tiada benih berbaki."},
 {...recallPuluh,answer:recallPuluh.answer+" Untuk nombor hingga sembilan puluh sembilan, lihat puluh dahulu."},
 recallSa,
 {values:[90,100],focus:"angka",prompt:"Lihat sepuluh dulang penuh. Sepuluh kumpulan sepuluh menjadi berapa ratus?",answer:"Sepuluh kumpulan sepuluh ialah seratus. Seratus ada satu ratus. Sebab itu seratus lebih besar daripada nombor yang belum sampai seratus."}
];
export function expected(q){
 return q.kind==="sama"?(q.values[0]===q.values[1]?"Sama banyak":"Tidak sama banyak"):q.kind==="besar"?Math.max(...q.values):Math.min(...q.values);
}
export function groups(n){
 return {trays:Math.floor(n/10),loose:n%10};
}
export function explain(q){
 const answer=expected(q);
 const other=q.values.find(v=>v!==answer);
 const tens=n=>groups(n).trays, units=n=>groups(n).loose;
 switch(q.concept){
 case "jarak": return "Kedua-dua bekalan ada 6 benih. Jarak berubah, tetapi bilangan tetap sama.";
 case "banyak": return "Bekalan kedua ada 8 benih. Bekalan pertama ada 5. 8 lebih daripada 5.";
 case "sifar": return "Bekalan kedua kosong, jadi bilangannya sifar. Sifar kurang daripada 5.";
 case "puluh": return answer+" lebih daripada "+other+" kerana "+tens(answer)+" puluh lebih daripada "+tens(other)+" puluh.";
 case "sa": return "Kedua-dua nombor ada "+tens(answer)+" puluh. "+answer+" kurang daripada "+other+" kerana "+units(answer)+" sa kurang daripada "+units(other)+" sa.";
 case "digit": return "60 ada 6 puluh. 6 hanya ada 6 sa. Jadi, 60 lebih daripada 6.";
 case "ratus": return "100 ada 1 ratus. 99 belum cukup 1 ratus. Jadi, 99 kurang daripada 100.";
 case "terbesar": return "81 dan 87 ada 8 puluh, lebih daripada 76. Antara 81 dan 87, 87 ada lebih banyak sa. Jadi, 87 paling besar.";
 case "terkecil": return "45 ada 4 puluh. 54 dan 59 ada 5 puluh. Jadi, 45 paling kecil.";
 case "aplikasi": return "Bawa bekalan pertama. 63 ada 6 puluh. 59 ada 5 puluh.";
 case "penaakulan": return "Puluh sama, tetapi benih di luar berbeza. Bekalan pertama tiada benih di luar, bekalan kedua ada 1. Tidak sama banyak.";
 case "pindahan": return "Bekalan ketiga ada 8 puluh. Dua bekalan lain ada 9 puluh. Jadi, 83 paling kecil.";
 default: return "Kedua-dua bekalan ada "+q.values[0]+" benih. Setiap benih ada pasangan. Sama banyak.";
 }
}
const sameHint="Padankan atau kira benih dalam kedua-dua bekalan.";
const tensHint="Bandingkan bilangan dulang penuh terlebih dahulu.";
const outsideHint="Dulang penuh sama banyak. Cuba bandingkan benih di luar.";
const relHint="Bandingkan puluh dahulu. Jika sama, lihat sa.";
export function recovery(q,attempt){
 if(attempt===0)return null;
 const help=attempt>=2;
 const hints={
  sama:[sameHint,"Kira satu demi satu. Semak sama ada ada benih berbaki."],
  jarak:["Jangan banding panjang barisan. Kira benih satu demi satu.","Kira dari kiri ke kanan pada setiap barisan. Ruang kosong bukan benih."],
  banyak:[sameHint,"Kira benih bagi setiap bekalan. Cari bekalan yang bilangannya lebih banyak."],
  sifar:["Lihat sama ada setiap bekalan mempunyai benih.","Jika bekas kosong, itu bermaksud sifar. Bandingkan dengan bekas yang berisi."],
  puluh:[tensHint,"Satu dulang penuh ada sepuluh benih. Bandingkan dulang, bukan benih lepas."],
  sa:[outsideHint,"Perhatikan benih lepas bagi setiap bekalan. Yang manakah ada lebih sedikit?"],
  digit:["Fikir tentang puluh dan sa bagi setiap nombor.","Lihat rajah. Bandingkan kumpulan sepuluh dengan benih yang tidak masuk dulang."],
  ratus:["Fikir tentang kumpulan ratus dahulu.","Lihat rajah. Sepuluh dulang penuh membentuk satu ratus."],
  terbesar:[relHint,"Lihat rajah. Bandingkan dulang penuh, kemudian benih lepas jika perlu."],
  terkecil:[relHint,"Lihat rajah. Cari bekalan dengan dulang penuh yang lebih sedikit dahulu."],
  aplikasi:[tensHint,"Untuk mendapatkan lebih banyak benih, bandingkan bilangan kumpulan sepuluh."],
  penaakulan:[outsideHint,"Kira benih di luar dulang pada setiap bekalan. Adakah bilangannya sama?"],
  pindahan:[relHint,"Cari kumpulan yang lebih sedikit dulang. Jika sama, lihat benih lepas."]
 };
 return {text:"Belum tepat. "+hints[q.concept][help?1:0],diagram:help};
}
export function chooseDemo(d,finishedSmall=false){
 if(d.cue==="tiga")return finishedSmall?
  {cue:"sa",ask:"Lihat benih di luar dulang.",prompt:"Ketik bekalan yang paling banyak.",answerIndex:d.values.indexOf(Math.max(...d.values)),options:[0,1]}:
  {cue:"puluh",ask:"Lihat dulang penuh.",prompt:"Ketik bekalan yang paling sedikit.",answerIndex:d.values.indexOf(Math.min(...d.values)),options:[0,1,2]};
 return {cue:d.cue,ask:d.cue==="sa"?"Lihat benih di luar dulang.":d.ask,prompt:"Ketik bekalan yang lebih banyak.",answerIndex:d.values.indexOf(Math.max(...d.values)),options:[0,1]};
}
