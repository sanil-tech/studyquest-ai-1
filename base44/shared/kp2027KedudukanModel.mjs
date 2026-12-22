// Module identity stays independent of chapter/card order. DK Matematik T1 KP2027, pp. 21,31,38.
export const SCOPE=Object.freeze({id:"kp2027-t1-mat-1.1.4-kedudukan",edition:"KP2027",year:"Tahun 1",sk:"1.1",sp:"1.1.4",title:"Kedudukan Nombor",revision:"s319-review-1",source:"DK Matematik Tahun 1 KP2027, m.s. 21, 31, 38"});
export const ORDINAL=["pertama","kedua","ketiga","keempat","kelima","keenam","ketujuh","kelapan","kesembilan","kesepuluh"];
export const LABELS=["bintang","bulan","matahari","daun","bunga","hati","ikan","rama-rama","epal","awan"];
const reverse=xs=>[...xs].reverse();
export function positionOf(items,start,item){if(!["near","far"].includes(start))return undefined;const i=items.indexOf(item);return i<0?undefined:start==="near"?i:items.length-1-i;}
export function objectAt(items,start,word){const i=ORDINAL.indexOf(word);return i<0||i>=items.length||!["near","far"].includes(start)?undefined:start==="near"?items[i]:items[items.length-1-i];}
export const countWords=["sifar","satu","dua","tiga","empat","lima","enam","tujuh","lapan","sembilan","sepuluh"];
export const greeting="Hai, kawan! Papan tanda kebun sudah siap. Hari ini Suku nak ajak kamu belajar kedudukan nombor. Jom kita lihat siapa dalam barisan!";
export const mission="Wah, bekalan benih sudah sampai ke pintu kebun! Setiap beg ada tanda berbeza. Penjaga kebun mahu beg bunga yang berada di tempat ketiga dari penanda mula. Boleh bantu Suku memahami kedudukan dalam barisan dahulu?";
export const missionSafe="Wah, bekalan benih sudah sampai ke pintu kebun! Setiap beg ada tanda berbeza. Penjaga kebun mahu beg di tempat ketiga dari penanda mula. Boleh bantu Suku mencari beg itu? Jom belajar dahulu!";
export const wrong="Belum tepat. Mari fikir dan cuba sekali lagi.";
export const bonusIntro="Wah, kamu hebat! Semua soalan utama selesai. Mahu cuba tiga soalan bonus atau kembali selesaikan misi?";
export const transfer="Jom cuba di rumah! Susun sepuluh pensel atau mainan dalam satu barisan. Tentukan penanda mula. Tunjuk yang pertama, kelima dan kesepuluh. Pindahkan penanda mula ke hujung yang lain. Apakah kedudukan mainan tadi sekarang?";
const d=(id,title,items,start,lead,positions,summary)=>({id,title,items,start,lead,positions,summary});
const countLine=(items,start,i)=>({focus:"item:"+objectAt(items,start,ORDINAL[i]),text:"Beg "+objectAt(items,start,ORDINAL[i])+" di tempat "+ORDINAL[i]+"."});
const firstFive=LABELS.slice(0,5);
export const demos=[
 d("d-bilangan","Bilangan dan kedudukan",LABELS.slice(0,3),"near","Lihat tiga beg. Bilangan memberitahu berapa beg semuanya. Kedudukan memberitahu tempat sesuatu beg dalam barisan.",[
  {focus:"all",text:"Ada tiga beg semuanya."},countLine(LABELS.slice(0,3),"near",0),countLine(LABELS.slice(0,3),"near",1),countLine(LABELS.slice(0,3),"near",2)
 ],"Ada tiga beg, tetapi beg bulan berada di tempat kedua. Bilangan dan kedudukan tidak sama."),
 d("d-five","Pertama hingga kelima",firstFive,"near","Cari penanda mula. Ikut arah anak panah. Jom sebut tempat setiap beg.",firstFive.map((_,i)=>countLine(firstFive,"near",i)),"Kita bermula dari penanda mula dan bergerak sepanjang satu barisan."),
 d("d-ten","Keenam hingga kesepuluh",LABELS,"near","Wah, ada sepuluh beg! Ingat tempat pertama hingga kelima? Mari lihat semua kedudukan dan teruskan hingga kesepuluh.",LABELS.map((_,i)=>countLine(LABELS,"near",i)),"Beg awan berada di tempat kesepuluh. Semua kedudukan mempunyai nama."),
 d("d-reverse","Titik mula boleh berubah",firstFive,"far","Sekarang penanda mula berada di hujung yang satu lagi. Beg tidak berpindah. Ikut arah anak panah yang baharu.",firstFive.map((_,i)=>countLine(firstFive,"far",i)),"Tadi beg bunga berada di tempat kelima. Sekarang beg bunga berada di tempat pertama. Kedudukan bergantung pada titik mula."),
 d("d-select","Cari beg mengikut kedudukan",firstFive,"near","Suku mahu beg di tempat keempat. Mari cari dari penanda mula, bukan dari hujung yang salah.",firstFive.slice(0,4).map((_,i)=>countLine(firstFive,"near",i)),"Beg daun berada di tempat keempat. Kita boleh memilih beg berdasarkan kedudukannya.")
];
const rotate=(n)=>[...LABELS.slice(n),...LABELS.slice(0,n)];
const arrange=(n,shift=0)=>rotate(shift).slice(0,n);
function objectQuestion(id,items,start,rank,choices=undefined){
 const word=ORDINAL[rank],answer=objectAt(items,start,word);const options=choices??items;
 return {id,kind:"object",items,start,rank,word,answer,options,ask:"Ketik beg di tempat "+word+" dari penanda mula.",hint:"Cari penanda mula. Ikut arah anak panah dan kira tempat satu demi satu.",reason:"Betul! Beg "+answer+" berada di tempat "+word+"."};
}
function rankQuestion(id,items,start,rank,options){
 const item=objectAt(items,start,ORDINAL[rank]),answer=ORDINAL[rank];
 return {id,kind:"rank",items,start,rank,item,answer,options:options.map(x=>ORDINAL[x]),ask:"Di tempat manakah beg "+item+" dari penanda mula?",hint:"Cari beg "+item+". Mula di hujung yang ada penanda mula dan kira tempat hingga beg itu.",reason:"Bagus! Beg "+item+" berada di tempat "+answer+"."};
}
function quantityQuestion(id,items,start,rank){
 const item=objectAt(items,start,ORDINAL[rank]),answer=countWords[items.length];
 return {id,kind:"quantity",items,start,rank,item,answer,options:[countWords[items.length-2],answer,countWords[items.length-1]],ask:"Berapa beg semuanya? Kita mahu bilangan, bukan kedudukan beg.",hint:"Kira setiap beg sekali sahaja, dari satu hujung ke hujung yang lain.",reason:"Betul! Ada "+answer+" beg semuanya. Beg "+item+" berada di tempat "+ORDINAL[rank]+"; itu kedudukannya."};
}
export const practice=[
 objectQuestion("c1",arrange(4,1),"near",0),
 rankQuestion("c2",arrange(5,3),"near",2,[1,2,3]),
 objectQuestion("c3",arrange(7,4),"near",5),
 rankQuestion("c4",arrange(10,1),"near",9,[7,8,9]),
 objectQuestion("c5",arrange(5,2),"far",1),
 quantityQuestion("c6",arrange(4,5),"near",1)
];
export const core=[
 objectQuestion("p01",arrange(5,2),"near",0),
 rankQuestion("p02",arrange(5,4),"far",1,[2,0,1]),
 objectQuestion("p03",arrange(6,5),"near",2),
 rankQuestion("p04",arrange(6,6),"near",3,[3,4,2]),
 objectQuestion("p05",arrange(7,1),"far",4),
 rankQuestion("p06",arrange(8,7),"near",5,[4,6,5]),
 objectQuestion("p07",arrange(8,3),"near",6),
 rankQuestion("p08",arrange(10,4),"far",7,[8,6,7]),
 objectQuestion("p09",arrange(10,6),"near",8),
 rankQuestion("p10",arrange(10,9),"far",9,[9,7,8]),
 quantityQuestion("p11",arrange(7,2),"near",3),
 rankQuestion("p12",["awan","hati","ikan","daun","bintang"],"far",0,[4,0,1])
];
export const bonus=[
 objectQuestion("b01",arrange(10,7),"far",8),
 rankQuestion("b02",arrange(9,8),"near",6,[5,6,7]),
 quantityQuestion("b03",arrange(10,2),"far",4)
];
export const missionItems=["bintang","ikan","bunga","daun","bulan","matahari","hati","rama-rama","epal","awan"];
export const finishQ=objectQuestion("mission-finish",missionItems,"near",2);
export const closing="Syabas, kawan! Kamu sudah jumpa beg bunga di tempat ketiga. Penjaga kebun pun menerima bekalannya. Ingat, kedudukan bermula dari penanda mula. Terima kasih kerana membantu Suku!";
export const recalls=[
 {id:"r1",items:firstFive,start:"near",ask:"Di manakah kita mula menentukan kedudukan?",answer:"Mula dari penanda mula dan ikut arah anak panah.",focus:"start"},
 {id:"r2",items:firstFive,start:"near",ask:"Di tempat manakah beg daun?",answer:"Beg daun berada di tempat keempat.",focus:"item:daun"},
 {id:"r3",items:LABELS,start:"near",ask:"Apakah nama tempat terakhir dalam barisan sepuluh beg ini?",answer:"Tempat kesepuluh.",focus:"item:awan"},
 {id:"r4",items:firstFive,start:"far",ask:"Jika penanda mula berpindah ke hujung ini, adakah kedudukan masih sama?",answer:"Tidak. Beg bunga kini berada di tempat pertama.",focus:"item:bunga"}
];
export function questionCues(q){
 const prefix=[{text:q.ask,focus:q.kind==="rank"?"subject:"+q.item:"start"}];
 // A spoken list of ten object labels is not an ordinal count. Use each selectable bag, in displayed order.
 return [...prefix,...q.options.map((value,i)=>({text:q.kind==="object"?"Beg "+value:value,focus:"option:"+i}))];
}
export const scriptPlan=()=>[
 {id:"greet",segments:[{text:greeting,focus:"suku"}]},{id:"mission",segments:[{text:missionSafe,focus:"start"}]},
 ...demos.map(d=>({id:d.id,segments:[{text:d.lead,focus:"start"},...d.positions,{text:d.summary,focus:"summary"}]})),
 ...[...practice,...core,...bonus,finishQ].flatMap(q=>[
  {id:q.id+"-ask",segments:questionCues(q)},{id:q.id+"-correct",segments:[{text:q.reason,focus:"correct"}]},
  {id:q.id+"-retry",segments:[{text:wrong},{text:q.hint,focus:"start"},...questionCues(q)]}
 ]),
 ...recalls.flatMap(r=>[{id:r.id+"-q",segments:[{text:r.ask,focus:"start"}]},{id:r.id+"-a",segments:[{text:r.answer,focus:r.focus}]}]),
 {id:"bonus",segments:[{text:bonusIntro}]},{id:"closing",segments:[{text:closing,focus:"item:"+finishQ.answer}]},{id:"transfer",segments:[{text:transfer}]}
];
export const bank=[...core,...bonus].map(q=>({id:SCOPE.id+":"+q.id,revision:SCOPE.revision,sp:SCOPE.sp,kind:q.kind,question:q.ask,items:q.items,start:q.start,options:q.options,answer:q.answer,reason:q.reason,canonical:q.id,phase:core.includes(q)?"core":"bonus"}));
export function checkResponses(mode,responses){const set=mode==="core"?core:mode==="bonus"?bonus:null;return !!set&&Array.isArray(responses)&&responses.length===set.length&&set.every((q,i)=>responses[i]?.id===q.id&&responses[i]?.answer===q.answer&&typeof responses[i].independent==="boolean");}
