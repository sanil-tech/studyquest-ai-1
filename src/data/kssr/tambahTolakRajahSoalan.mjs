/** A question diagram depicts given information only; never reads question.answer. */
const p=(label,n,icon,shape)=>({label,n,icon,shape});
const b=(panels,operator)=>({kind:"panels",panels,operator});
const unknown=label=>p(label,null);
const R="🍓", C="🍪", D="🧸", S="🌟", P="✏️", B="📘";
const books="📘", sticker="🌟";
const unnumberedCases={
  "Pilih simbol untuk gabungkan dua kumpulan.":b([p("Pinggan Aina",3,R,"plate"),p("Dulang Adam",2,R,"tray")],"□"),
  "Empat tambah satu mempunyai nilai yang sama dengan lima. Simbol manakah sesuai di tengah?":{
    kind:"symbol-gap",left:[4,1],right:[5],label:"Kiri: 4 tambah 1. Kanan: 5.",icon:R,
  },
  "6 □ 2 + 4. Pilih tanda untuk menunjukkan kedua-duanya sama nilai.":{
    kind:"symbol-gap",left:[6],right:[2,4],label:"Kiri: 6. Kanan: 2 tambah 4.",icon:R,
  },
  "Pilih simbol untuk ayat matematik apabila biskut dikeluarkan.":b([p("Sebelum diambil",5,C,"tray"),p("Diambil",2,C,"tin")],"□"),
  "Manakah cerita untuk 4 + 3?":b([p("Mula-mula",4),p("Datang lagi",3)],"+"),
  "Aina ada enam boneka. Adam beri dua lagi kepada Aina. Pilih tambah atau tolak untuk mencari jumlah Aina.":b([p("Boneka Aina",6,D),p("Diberi kepada Aina",2,D)],"□"),
  "Adam ada tujuh boneka. Adam beri tiga kepada Aina. Pilih tambah atau tolak untuk mencari baki Adam.":b([p("Boneka Adam pada awalnya",7,D),p("Diberi kepada Aina",3,D)],"□"),
  "Pilih cerita yang sepadan dengan 8 − 3.":b([p("Mula-mula",8),p("Diambil",3)],"−"),
  "Ada 2 boneka merah dan 5 boneka biru. Pilih ayat matematik untuk jumlahnya.":b([p("Boneka merah",2,"boneka-merah"),p("Boneka biru",5,"boneka-biru")]),
  "Ada 6 boneka. Dua boneka dibawa keluar. Pilih soalan yang sesuai.":b([p("Sebelum dibawa keluar",6,D),p("Dibawa keluar",2,D)]),
  "Aina ada 12 pelekat. Dia menerima 4 lagi. Untuk mencari jumlah Aina, tambah atau tolak?":b([p("Pelekat Aina",12,S),p("Diterima",4,S)],"□"),
  "Aina ada 14 pelekat dan Mira ada 9. Untuk mencari beza, tambah atau tolak?":b([p("Aina",14,S),p("Mira",9,S)],"□"),
  "Pilih cerita yang sepadan dengan 10 − 4.":b([p("Mula-mula",10),p("Diambil",4)],"−"),
  "Baki ialah 18 selepas 7 dihantar. Pilih cara menyemak jumlah asal 25.":b([p("Masih ada",18,B),p("Dihantar",7,B)],"□"),
  "Pilih ayat matematik untuk empat kumpulan, setiap kumpulan ada lima.":{kind:"packs",count:4,unit:5},
  "Ada 15 kek cawan. Ambil 5 setiap kali hingga habis. Pilih ayat matematik.":{
    kind:"repeat-out",start:15,unit:5,count:null,icon:"🧁",
  },
};
export function buildQuestionDiagram(q,topic){
  const proof=q.proof;
  if(!proof)return unnumberedCases[q.stem]??null;
  const [a,v]=proof.values;
  const op=proof.mode;
  if(proof.blank){
    const knownResult=op==="+"?a+v:a-v; // This is already stated in the question, not the missing term.
    const icon=/buku/.test(q.stem)?books:/kotak/.test(q.stem)?"📦":undefined;
    return {
      kind:"missing",
      top:proof.blank==="start"?unknown("Bilangan asal"):p("Bilangan asal",a,icon),
      move:proof.blank==="start"?p("Dihantar",v,icon):unknown(op==="+"?"Berapa ditambah?":"Berapa diambil?"),
      known:p(op==="+"?"Jumlah yang diberi":"Baki yang diberi",knownResult,icon),
      operator:op,
    };
  }
  if(op==="repeat+")return {kind:"packs",count:proof.values.length,unit:a};
  if(op==="repeat−")return {kind:"repeat-out",start:a,unit:v,count:proof.values.length-1};
  if(topic==="tambah-cepat"||topic==="tolak-cepat") return {kind:"jump",start:a,stepCount:v,forward:op==="+"};
  if(topic==="kenali-tambah"){
    const storyNames=/Aina/.test(q.stem);
    return b([p(storyNames?"Pinggan Aina":"Di atas pinggan",a,R,"plate"),p(storyNames?"Dulang Adam":"Strawberi tambahan",v,R,"tray")],"+");
  }
  if(topic==="kenali-tolak"){
    if(/pelekat/.test(q.stem))return b([p("Aina",a,sticker),p("Adam",v,sticker)]);
    return b([p("Sebelum diambil",a,C,"tray"),p("Bilangan diambil",v,C,"tin")],"−");
  }
  if(["tambah-mudah","tambah-lagi","tolak-mudah","tolak-lagi"].includes(topic)){
    const names=/Aina ada 21/.test(q.stem)?["Aina","Adam"]:op==="+"?["Kumpulan pertama","Kumpulan tambahan"]:["Bilangan asal","Bilangan diambil"];
    const icon=proof.show?.icon??({"tambah-lagi":"🌰","tolak-lagi":"🎀"}[topic]??P);
    return {kind:"place-inputs",values:[a,v],names,icon};
  }
  if(topic==="cerita-tambah-tolak"){
    const icon=/topi/.test(q.stem)?"🧢":"🎟️";
    return b([p(op==="+"?"Di kiri pentas":"Tiket asal",a,icon),p(op==="+"?"Di kanan pentas":"Diberikan",v,icon)],op);
  }
  if(topic==="selesaikan"){
    const isCompare=/Kelas A|beza/.test(q.stem);
    const labels=isCompare?(/Kelas A/.test(q.stem)?["Kelas A","Kelas B"]:["Aina","Adam"]):op==="+"?(/rak/.test(q.stem)?["Rak pertama","Rak kedua"]:["Buku cerita","Buku lukisan"]):["Sebelum dihantar atau dialih","Yang dihantar atau dialih"];
    const icon=/pelekat/.test(q.stem)?sticker:books;
    return b([p(labels[0],a,icon),p(labels[1],v,icon)],isCompare?undefined:op);
  }
  return null;
}
