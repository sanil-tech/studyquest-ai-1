export const patternDraft = {
  title: "Jejak Papan Tanda",
  curriculum: ["1.9.1", "1.9.2"],
  story: "Suku Penyu mahu hantar benih ke pondok. Di simpang, papan tanda ke pondok sudah jatuh. Satu nombor pada papan itu hilang.",
  mission: "Bantu Suku cari pola nombor. Nombor apa patut diisi dalam ruang kosong?",
  openingVoice: "Suku Penyu mahu hantar benih ke pondok. Di simpang, papan tanda ke pondok sudah jatuh. Satu nombor pada papan itu hilang. Bantu Suku cari pola nombor. Nombor apa patut diisi dalam ruang kosong?",
  art: { alt: "Suku Penyu membawa beg benih di simpang berhampiran pondok. Papan tanda yang jatuh menunjukkan 22, 24, 26, satu ruang kosong dan 30.", brief: "Pondok beratap merah, simpang, Suku dengan beg kuning dan satu papan tanda kayu. Di awal, papan jatuh dan ruang keempat kosong dalam 22, 24, 26, kosong, 30. Di penutup, papan yang sama dipasang semula dengan 28 di ruang keempat." },
  references: { title: "Matematik Tahun 1 SK Jilid 1", printedPages: "39–42", url: "https://fliphtml5.com/uctwc/heni/Matematik_Tahun_1_SK_Jilid_1/48/" },
  examples: {
    repeat: { group: [{ count: 3, icon: "leaf", noun: "daun" }, { count: 2, icon: "flower", noun: "bunga" }], copies: 3 },
    repeatThree: { group: [1, 3, 5], copies: 2 },
  },
  reflection: ["Saya boleh sebut corak nombor.", "Saya boleh isi nombor yang hilang mengikut corak."],
  steps: [
    {title:"Nombor pada papan tanda hilang!", action:"Mula misi"},
    {title:"Teroka corak berulang", text:"Sebelum baiki papan, lihat corak di kebun. Kira tiga daun, kemudian dua bunga. Kumpulan 3, 2 berulang dalam susunan yang sama.", visual:[3,2,3,2,3,2], action:"Lihat corak seterusnya"},
    {title:"Teroka langkah tetap", text:"Sekarang lihat papan tanda ke pondok. Dari 22 ke 24, naik dua. Dari 24 ke 26, naik dua lagi. Di sini nombor semakin besar, bukan berulang.", visual:[22,24,26], delta:2, action:"Lihat langkah turun"},
    {title:"Contoh berpandu", text:"Baca dari kiri ke kanan. Nombor semakin kecil: setiap kali, bilang turun lima.", visual:[34,29,24,19], delta:-5, action:"Baiki papan tanda"},
    {title:"Baiki papan tanda", text:"Lihat pola nombor. Ketik satu nombor untuk mengisi ruang kosong.", action:"Pilih nombor", questionIds:["guided-repeat","guided-step"]},
    {title:"Imbas kembali", text:"Cuba sebut corak. Kemudian ketik kad untuk selak. Kamu boleh ketik lagi untuk lihat soalan semula.", action:"Selak kad", questionIds:["flash-repeat","flash-step"]},
    {title:"Latihan pengukuhan", text:"Baiki lima tanda dahulu. Kemudian kamu boleh tamat atau cuba lima soalan pilihan.", action:"Mula latihan pengukuhan"},
    {title:"Papan tanda sudah siap!", text:"Syabas! Papan tanda sudah dipasang semula. Terima kasih kerana membantu Suku.", action:"Tamat misi"}
  ],
};
const entries = [
  ["guided-repeat",{repeat:[5,8], length:7},6,[8,9,5],"Cari dua nombor yang berulang. Lihat kembali kumpulan pertama."],
  ["guided-step",{start:22,step:2,length:5},3,[27,28,29],"Lihat perubahan dari nombor pertama ke nombor kedua. Gunakan langkah yang sama."],
  ["flash-repeat",{repeat:[2,7],length:6},null,["7, 2","2, 7","2, 2"],"Mulakan pada nombor pertama. Cari kumpulan paling pendek yang berulang."],
  ["flash-step",{start:42,step:-2,length:4},null,["Turun dua","Naik dua","Turun lima"],"Nombor semakin kecil atau semakin besar? Lihat dua nombor pertama."],
  ["core-1",{repeat:[2,5],length:6},null,["5, 2","2, 5","2, 2"],"Cari kumpulan paling pendek yang bermula pada nombor pertama dan berulang."],
  ["core-2",{repeat:[4,9],length:7},6,[8,4,9],"Sebut kumpulan dari mula. Kemudian ulang kumpulan itu."],
  ["core-3",{start:16,step:2,length:4},null,["Turun dua","Naik satu","Naik dua"],"Lihat arah perubahan, kemudian kira berapa langkah dari satu nombor ke nombor selepasnya."],
  ["core-4",{start:32,step:2,length:5},3,[38,37,39],"Gunakan langkah yang sama selepas 36 dan semak sebelum 40."],
  ["core-5",{start:57,step:-5,length:5},3,[45,41,42],"Nombor semakin kecil. Gunakan langkah yang sama selepas 47."],
  ["bonus-1",{repeat:[1,4,6],length:9},null,["4, 6, 1","1, 4","1, 4, 6"],"Mulakan pada nombor pertama. Cari kumpulan paling pendek yang berulang."],
  ["bonus-2",{repeat:[2,6,9],length:9},7,[2,6,9],"Cari kumpulan pertama. Ruang kosong ada pada tempat kedua dalam kumpulan."],
  ["bonus-3",{start:63,step:5,length:4},null,["Naik sepuluh","Turun lima","Naik lima"],"Perhatikan arah, kemudian kira langkah dari 63 ke 68."],
  ["bonus-4",{start:46,step:10,length:5},3,[86,76,75],"Lihat langkah dari 46 ke 56. Ulang langkah yang sama hingga ruang kosong."],
  ["bonus-5",{start:83,step:-10,length:5},3,[53,63,54],"Lihat langkah dari 83 ke 73. Ulang langkah yang sama hingga ruang kosong."],
];
const names = {1:"satu",2:"dua",5:"lima",10:"sepuluh"};
export function makePatternQuestion([id,rule,gap,options,hint]) {
  const terms=Array.from({length:rule.length},(_,i)=>rule.repeat?rule.repeat[i%rule.repeat.length]:rule.start+i*rule.step);
  const label=rule.repeat?rule.repeat.join(", "):(rule.step>0?"Naik ":"Turun ")+names[Math.abs(rule.step)];
  const answer=gap===null?label:terms[gap];
  const prompt=gap===null?(rule.repeat?"Kumpulan nombor manakah yang berulang?":"Apakah langkahnya setiap kali?"):"Apakah nombor dalam ruang kosong?";
  const explanation=(rule.repeat?`Kumpulan ${label} berulang.`:`${label} setiap kali.`)+(gap===null?"":` Nombor yang hilang ialah ${answer}.`);
  const shown=terms.map((value,i)=>i===gap?null:value);
  return {id,terms,shown,gap,rule,answer,options,hint,prompt,explanation,
    sp:gap===null?"1.9.1":"1.9.2",
    voice:{question:prompt+" "+shown.map(v=>v??"ruang kosong").join(". ")+".", options:options.map((v,i)=>["A","B","C"][i]+". "+v+"."), correct:"Betul. "+explanation, retry:hint}};
}
export const patternQuestions = entries.map(makePatternQuestion);
export const patternMissionRoute = Object.freeze(patternQuestions.find(q=>q.id==="guided-step").shown);
export const patternCore = patternQuestions.filter(q=>q.id.startsWith("core-"));
export const patternBonus = patternQuestions.filter(q=>q.id.startsWith("bonus-"));