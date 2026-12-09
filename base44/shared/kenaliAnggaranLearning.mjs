// Original teacher-reviewed Year 1 content. Keep separate from live lessons until reviewed.
export const ANGGARAN_META = Object.freeze({
  subject:"Matematik", grade:"Tahun 1", topic:"Nombor hingga 100", subtopic:"Kenali Anggaran",
  sk_code:"1.7", sp_code:"1.7.1", status:"qa_only",
});
export const ANGGARAN_STORY = Object.freeze({
  title:"Kit Kraf",
  greeting:"Hai, kawan! Jom buat kit kraf. Boleh bantu Suku?",
  story:"Aina dan Adam mahu buat kraf. Suku bawa sebalang penutup botol. Eh, cukup tak untuk kit kita?",
  mission:"Jom bantu Suku anggar bilangan penutup botol!",
  voice:"Aina dan Adam mahu buat kraf. Suku bawa sebalang penutup botol. Eh, cukup tak untuk kit kita? Jom bantu Suku anggar bilangan penutup botol!",
  object:"penutup botol", anchorCounts:[10,20], target:16,
  brief:"Gunakan watak dan meja kraf dalam gambar penutup yang sama. Aina dan Adam memandang balang bertutup yang dibawa Suku. Sediakan dulang kosong untuk penutup botol. Jangan paparkan bilangan dalam balang. Jangan letak nombor pada karya. Teroka: tiga balang kaca yang sama bentuk dan saiz seperti gambar Misi. Balang contoh ada 10 dan 20 penutup. Balang Suku di tengah. Tuang ke dulang dan dedahkan bilangan 16 hanya selepas murid memilih untuk membilang.",
});
export const ANGGARAN_OBJECTIVE = "Saya boleh menggunakan kumpulan rujukan untuk membuat anggaran bilangan yang munasabah.";
export const ANGGARAN_STEPS = Object.freeze([
  {id:"lihat", title:"Lihat rujukan", text:"Balang kiri ada 10 penutup. Balang kanan ada 20. Penutup bertindih, jadi ada yang terlindung. Bandingkan isi balang.",voice:"Balang kiri ada sepuluh penutup. Balang kanan ada dua puluh. Penutup bertindih, jadi ada yang terlindung. Bandingkan isi balang."},
  {id:"banding", title:"Bandingkan", text:"Lihat balang Suku di tengah. Ada lebih daripada 10, tetapi kurang daripada 20 penutup.",voice:"Lihat balang Suku di tengah. Ada lebih daripada sepuluh, tetapi kurang daripada dua puluh penutup."},
  {id:"anggar", title:"Sebut anggaran", text:"Saya anggar lebih kurang 15 penutup. Saya belum bilang satu demi satu.",voice:"Saya anggar lebih kurang lima belas penutup. Saya belum bilang satu demi satu."},
  {id:"semak", title:"Semak selepas menganggar", text:"Suku tuang penutup ke dulang untuk membilang. Ada 16 penutup. Anggaran 15 hampir tepat.",voice:"Suku tuang penutup ke dulang untuk membilang. Ada enam belas penutup. Anggaran lima belas hampir tepat."},
]);
export const ANGGARAN_PRACTICE = Object.freeze({
  stem:"Bandingkan ruang yang diisi oleh blok. Anggarkan bilangan blok dalam dulang misi.",
  aria:"Dua kumpulan rujukan ditunjukkan. Kumpulan misi lebih banyak daripada kumpulan sepuluh dan lebih sedikit daripada kumpulan dua puluh.",
  object:"blok", anchors:[10,20], actual:16, min:12, max:19,
  checklist:"Bandingkan dengan rujukan dahulu. Sebut sebab anggaran kamu, kemudian tekan Bandingkan dengan kiraan.",
  teacher:"12–19 ialah julat latihan bagi rajah ini, bukan petua matematik umum. Murid yang menjelaskan 11 berdasarkan kedudukan di antara rujukan boleh berbincang; jangan beri markah gagal TP. 16 ialah anggaran munasabah juga, walaupun akhirnya sama dengan bilangan sebenar.",
  reveal:"Selepas dibilang, ada 16 blok. Anggaran boleh berbeza. Yang penting ialah alasan dan sejauh mana anggaran menghampiri bilangan sebenar.",
});
export const ANGGARAN_FINAL = Object.freeze({
  prompt:"Lihat balang Suku di tengah. Pilih anggaran yang paling sesuai.",
  options:Object.freeze([5,15,25]), suggested:15,
  hint:"Bandingkan dengan balang kiri dan kanan. Balang Suku ada lebih daripada 10, tetapi kurang daripada 20.",
  feedback:"Lebih kurang 15 sesuai antara pilihan ini. Jom semak.",
  countPrompt:"Semak dengan membilang",
  reveal:"Suku tuang penutup ke dulang untuk membilang. Ada 16 penutup botol. Anggaran 15 hampir tepat.",
});
export const ANGGARAN_FLASH = Object.freeze([
  {id:"tutup",front:"Balang Suku ada lebih daripada 10 penutup, tetapi kurang daripada 20. Sebut satu anggaran.",back:"Contohnya, lebih kurang 15 penutup. Anggaran lain yang hampir juga boleh diterima jika alasannya munasabah."},
  {id:"rujukan",front:"Dua kumpulan objek tidak sama saiz. Patutkah kita menilai bilangan daripada ruang yang diisi sahaja?",back:"Tidak. Objek besar mengambil lebih banyak ruang. Gunakan rujukan dengan saiz yang sama."},
  {id:"tepat",front:"Aina sebut “lebih kurang 15”. Adam bilang semua dan dapat 16. Mana satu anggaran?",back:"Lebih kurang 15 ialah anggaran. 16 ialah bilangan tepat selepas membilang."},
]);
const q=(id,stem,choices,correct,hint,feedback,visual=null)=>Object.freeze({id,stem,choices:Object.freeze(choices),correct,hint,feedback,visual});
export const ANGGARAN_QUESTIONS=Object.freeze([
  q("lebih","Bandingkan blok dalam kumpulan misi dengan rujukan. Pilih ayat yang munasabah.",
    ["Kurang daripada 10","Lebih daripada 10","Tepat 10"],1,"Dulang mana mengisi lebih banyak ruang?","Blok dalam dulang misi mengisi lebih banyak ruang. Bilangannya lebih daripada 10.",{object:"blok",anchors:[10],actual:17}),
  q("kurang","Bandingkan penutup dalam kumpulan misi dengan rujukan 20.",
    ["Kurang daripada 20","Tepat 20","Lebih daripada 20"],0,"Bandingkan ruang yang diisi oleh penutup sama saiz.","Dulang misi mengisi ruang lebih kecil. Bilangannya kurang daripada 20.",{object:"penutup botol",anchors:[20],actual:13}),
  q("hampir","Kumpulan misi nampak hampir sama banyak dengan rujukan 10 pemadam. Pilih anggaran terbaik.",
    ["Lebih kurang 2","Lebih kurang 30","Lebih kurang 10"],2,"Pilih anggaran yang dekat dengan rujukan.","Lebih kurang 10 munasabah kerana kedua-dua kumpulan hampir sama banyak.",{object:"pemadam",anchors:[10],actual:9}),
  q("antara","Kumpulan misi lebih banyak daripada 10 blok, tetapi kurang daripada 20. Pilih anggaran yang munasabah.",
    ["Lebih kurang 25","Lebih kurang 15","Lebih kurang 5"],1,"Cari nombor yang terletak di antara 10 dengan 20.","15 di antara 10 dengan 20. 15 munasabah antara pilihan ini.",{object:"blok",anchors:[10,20],actual:17}),
  q("tepat","Aina membandingkan dua dulang. Adam membilang satu demi satu. Siapa mendapat bilangan tepat?",
    ["Adam","Aina","Kedua-duanya mesti tepat"],0,"Siapa yang memeriksa setiap objek?","Adam membilang setiap objek. Aina memberi anggaran berdasarkan rujukan."),
  q("sama-saiz","Suku mahu menganggar bilangan penutup kecil. Kumpulan mana paling sesuai dijadikan rujukan?",
    ["Penutup besar yang belum dikira","Bola kecil yang belum dikira","10 penutup kecil sama saiz"],2,"Kita perlu tahu bilangan rujukan. Pilih objek sama saiz.","10 penutup kecil sama saiz ialah rujukan yang diketahui dan adil."),
  q("kurang-baru","Guli dalam kumpulan misi kurang daripada kumpulan rujukan 30. Pilih anggaran munasabah.",
    ["Lebih kurang 25","Lebih kurang 40","Lebih kurang 60"],0,"Anggaran yang melebihi 30 tidak sepadan dengan perbandingan.","25 kurang daripada 30 dan munasabah antara pilihan ini.",{object:"guli",anchors:[30],actual:24}),
  q("antara-baru","Penutup dalam kumpulan misi lebih daripada 20 tetapi kurang daripada 30. Pilih anggaran terbaik.",
    ["Lebih kurang 35","Lebih kurang 15","Lebih kurang 25"],2,"Cari pilihan yang melebihi 20 dan belum sampai 30.","25 berada antara 20 dan 30.",{object:"penutup botol",anchors:[20,30],actual:27}),
  q("alasan","Dulang misi lebih banyak daripada 10 tetapi kurang daripada 20. Apakah alasan untuk memilih lebih kurang 15?",
    ["Dulang misi berwarna kuning","15 berada di antara 10 dengan 20","Semua anggaran mesti nombor genap"],1,"Pilih alasan yang menggunakan kedua-dua kumpulan rujukan.","15 sesuai dengan kedua-dua rujukan. Warna dulang tidak menentukan kuantiti."),
  q("banyak-jawapan","Ada murid menganggar 15 dan ada yang menganggar 17. Bilangan sebenar ialah 16. Apakah yang boleh kita katakan?",
    ["Kedua-duanya hampir dengan 16","Hanya anggaran yang sama dengan 16 diterima","Kedua-duanya terlalu jauh"],0,"Lihat jarak setiap anggaran daripada bilangan sebenar.","15 dan 17 masing-masing berbeza satu daripada 16. Kedua-duanya hampir."),
]);
export function reviewAnggaranPractice(raw) {
  if(typeof raw!=="string" || !/^\s*\d{1,2}\s*$/.test(raw))return "invalid";
  const n=Number(raw);
  if(n===11)return "discuss";
  return n>=ANGGARAN_PRACTICE.min&&n<=ANGGARAN_PRACTICE.max?"reasonable":"retry";
}
export const ANGGARAN_PROMPT = "Matematik Tahun 1 Kenali Anggaran, SP 1.7.1 sahaja. Gunakan adegan cerita Kit Kraf tanpa jumlah tersurat. Untuk Teroka: gunakan tiga balang sama saiz, dengan 10 dan 20 sebagai rujukan serta 16 penutup dalam balang Suku. Tunjukkan gambar dekat objek yang bertindih, bukan objek yang berbaris dan boleh dibilang. Bandingkan ruang yang diisi, dengan label bilangan untuk rujukan sahaja. Guna dulang terbuka hanya ketika membilang untuk semakan. Dedahkan bilangan misi yang tepat selepas semakan sahaja. Pendek dalam Bahasa Melayu Malaysia. Banding kumpulan diketahui sebelum sebut lebih kurang; anggaran bukan tekaan, kira tepat atau bundar. Bezakan sedikit/banyak melalui rujukan; tiada jawapan dalam misi atau petunjuk. Untuk latihan terbuka terima sebab/julat munasabah; MCQ tiga pilihan jauh dan tepat satu menjawab soalan. 5 asas + 5 pilihan, maklum balas lembut, tiada TP/ganjaran. Jangan reka media atau jumlah yang bercanggah. Gunakan jumlah sebenar hanya sebagai semakan selepas cubaan.";
const audioText=text=>text.replace(/\b(?:60|40|35|30|25|20|17|16|15|10|5|2)\b/g,n=>({"2":"dua","5":"lima","10":"sepuluh","15":"lima belas","16":"enam belas","17":"tujuh belas","20":"dua puluh","25":"dua puluh lima","30":"tiga puluh","35":"tiga puluh lima","40":"empat puluh","60":"enam puluh"})[n]);
export const ANGGARAN_VOICE = Object.freeze({provider:"Leda",status:"script_only",clips:{
  greeting:ANGGARAN_STORY.greeting,
  mission:ANGGARAN_STORY.voice,
  "final-ask":audioText(ANGGARAN_FINAL.prompt+" Lebih kurang lima. Lebih kurang lima belas. Lebih kurang dua puluh lima."),
  "final-hint":audioText(ANGGARAN_FINAL.hint),
  "final-feedback":audioText(ANGGARAN_FINAL.feedback),
  "final-count":audioText(ANGGARAN_FINAL.reveal),
  ...Object.fromEntries(ANGGARAN_STEPS.map(x=>[x.id,x.voice])),
  practice:audioText(ANGGARAN_PRACTICE.stem), practiceReveal:audioText(ANGGARAN_PRACTICE.reveal),
  ...Object.fromEntries(ANGGARAN_FLASH.flatMap(x=>[[x.id+"-front",audioText(x.front)],[x.id+"-back",audioText(x.back)]])),
  ...Object.fromEntries(ANGGARAN_QUESTIONS.flatMap(x=>[[x.id+"-ask",audioText(x.stem+" "+x.choices.join(". ")+".")],[x.id+"-hint",audioText(x.hint)],[x.id+"-feedback",audioText(x.feedback)]])),
  reflection:ANGGARAN_OBJECTIVE,
}});
export const ANGGARAN_DRAFT = Object.freeze({metadata:ANGGARAN_META,blocks:[
  {block_type:"STORY_HOOK",content:ANGGARAN_STORY},
  {block_type:"LEARNING_OBJECTIVE",content:{i_can_statement:ANGGARAN_OBJECTIVE,display_stage:"reflection"}},
  {block_type:"CONCEPT_CPA",content:{concrete:"Sediakan dua kumpulan penutup yang diketahui bilangannya. Anggar kumpulan ketiga. Semak dengan membilang akhirnya.",pictorial:"Bandingkan ruang yang diisi apabila saiz objek dan susunannya hampir sama.",abstract:"Sebut lebih kurang, lebih daripada, kurang daripada atau hampir sama."}},
  {block_type:"WORKED_EXAMPLE",content:{steps:ANGGARAN_STEPS}},
  {block_type:"INTERACTIVE_PRACTICE",content:ANGGARAN_PRACTICE},
  {block_type:"KNOWLEDGE_CHECK",content:{questions:ANGGARAN_QUESTIONS,core_count:5,optional_count:5}},
  {block_type:"KEY_TAKEAWAY",content:{flashcards:ANGGARAN_FLASH}},
  {block_type:"MISSION_COMPLETE",content:{reflection:ANGGARAN_OBJECTIVE,xp:0,coins:0}},
],audio:ANGGARAN_VOICE});
