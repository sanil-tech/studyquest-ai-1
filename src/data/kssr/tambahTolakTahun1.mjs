// StudyQuest AI 1. Original content; textbook is a progression reference, not a question bank.
export const ADD_SUB_SOURCES = Object.freeze({
  textbook: "https://fliphtml5.com/bijakmath/D1-BT-MT-JLD-1---MATEMATIK/BUKU_TEXT_MATEMATIK_TAHUN_1_SK_(JILID_1)/",
  dskp: "https://asiemodel.net/wp-content/uploads/2022/08/34-DSKP-KSSR-Semakan-Matematik-Tahun-1.pdf#page=50",
  alignment: "https://asiemodel.net/wp-content/uploads/2025/02/DOKUMEN-PENJAJARAN_KSSR-MATEMATIK-TAHAP-1_EDISI-3.pdf#page=10",
});
export const ADD_SUB_STOPS = ["Misi", "Teroka", "Cuba", "Ingat", "Pengukuhan"];
const W=(title,say,visual)=>({title,say,visual});
const V=(kind,values,icon="")=>({kind,values,icon});
const Q=(stem, answer, distractors, hint, feedback, proof=null) => ({
  stem, answer:String(answer), choices:[String(answer),...distractors.map(String)], hint, feedback, proof,
});
const symbol=(stem,answer,others,hint,feedback)=>Q(stem,answer,others,hint,feedback);
const add=(a,b,stem,method="Gabungkan kedua-dua kumpulan. Bilang semua.",show=null)=>
  Q(stem||a+" + "+b+" ialah berapa?",a+b,a+b===100?[99,98]:[a+b-1,a+b+1],method,a+" tambah "+b+" sama dengan "+(a+b)+".",{mode:"+",values:[a,b],show});
const sub=(a,b,stem,method="Mulakan dengan jumlah asal. Keluarkan yang diambil dan bilang baki.",show=null)=>
  Q(stem||a+" − "+b+" ialah berapa?",a-b,a===b?[1,2]:[a-b-1,a-b+1],method,a+" tolak "+b+" sama dengan "+(a-b)+".",{mode:"−",values:[a,b],show});
const missing=(a,b,op,stem=null,mode="term")=>{
  const answer=mode==="start" ? a : b;
  const result=op==="+"?a+b:a-b;
  return Q(stem||(mode==="start"?"□":a)+" "+op+" "+(mode==="start"?b:"□")+" = "+result,
    answer,[answer-1,answer+1],"Gunakan kumpulan atau garis nombor. Cari nombor yang menjadikan kedua-dua sisi sama.",
    a+" "+(op==="+"?"tambah":"tolak")+" "+b+" sama dengan "+result+".",{mode:op,values:[a,b],blank:mode});
};
const repeated=(unit,n)=> {
  const values=Array(n).fill(unit);
  return Q(n+" kumpulan. Setiap kumpulan ada "+unit+" benda. Berapakah jumlah?",unit*n,[unit*(n-1),unit*(n+1)],
    "Tambah isi satu kumpulan pada satu masa.",values.join(" + ")+" = "+(unit*n)+".",{mode:"repeat+",values});
};
const successive=(start,unit,n)=> {
  const values=[start,...Array(n).fill(unit)];
  const result=start-unit*n;
  return Q(start+" benda. Ambil "+unit+" setiap kali. Selepas "+n+" kali, berapakah baki?",result,
    [result+unit,result+1],"Ambil "+unit+" setiap kali. Berhenti selepas "+n+" kali.",values.join(" − ")+" = "+result+".",{mode:"repeat−",values});
};
const pick=(stem,answer,choices,hint,feedback)=>Q(stem,answer,choices,hint,feedback);
const chooseOperation = (stem,operation,hint) => pick(stem,operation,operation==="Tambah"?["Tolak","Tiada perubahan"]:["Tambah","Tiada perubahan"],hint,
  operation==="Tambah"?"Dua kumpulan digabungkan. Gunakan tambah.":"Cari baki atau beza. Gunakan tolak.");

const notes=[
{
 id:"kenali-tambah", title:"Kenali Tambah", pages:"56–59", dskp:["2.1.1","2.1.2","2.1.3"], alignment:["2.1.1","2.1.2"],
 place:"Meja buah", mission:"Tetamu mahu semua strawberi dalam satu pinggan. Aina bawa tiga dan Adam bawa dua. Bantu mereka satukan strawberi dan cari nombor untuk kad Suku.",
 art:"Pembuka: tiga strawberi di pinggan berlabel 3 dan dua di dulang berlabel 2; kad Suku kosong. Penutup: lima strawberi di satu pinggan dan kad berangka 5.",
 worked:[
  W("Bilang dua kumpulan","Bilang strawberi Aina: satu, dua, tiga. Sekarang bilang strawberi Adam: satu, dua.",V("groups",[3,2],"🍓")),
  W("Satukan strawberi","Alihkan strawberi Adam ke pinggan Aina. Bilang semuanya: satu, dua, tiga, empat, lima.",V("join",[3,2],"🍓")),
  W("Baca ayat matematik","Baca, ‘Tiga tambah dua sama dengan lima.’ Tanda tambah memberitahu kita untuk satukan dua kumpulan. Tanda sama dengan menunjukkan kedua-dua bahagian bernilai lima.",V("equation",[3,"+",2,5])),
 ],
 practice:add(2,4,"Dua strawberi di pinggan. Empat lagi dibawa. Berapakah jumlah?",null,V("groups",[2,4],"🍓")),
 cards:[["Apakah nama tanda +?","Tambah."],["Apakah maksud =?","Kiri dan kanan mempunyai nilai yang sama."],["5 = 1 + 4. Betul atau tidak?","Betul. Kedua-dua bahagian bernilai lima."]],
 core:[add(1,2,"Satu strawberi di pinggan. Dua lagi ditambah. Berapakah jumlah?",null,V("groups",[1,2],"🍓")),symbol("Pilih simbol untuk gabungkan dua kumpulan.","+",["−","="],"Di sini tiada benda dikeluarkan.","Simbol + dibaca tambah."),add(4,2,"Empat strawberi Aina digabung dengan dua strawberi Adam. Berapakah jumlah?",null,V("groups",[4,2],"🍓")),symbol("Empat tambah satu mempunyai nilai yang sama dengan lima. Simbol manakah sesuai di tengah?","=",["+","−"],"Bandingkan nilai di kedua-dua belah.","Simbol = bermaksud kedua-dua belah sama nilai."),add(2,5)],
 bonus:[add(5,3),add(0,4),add(6,2),add(3,4),symbol("6 □ 2 + 4. Pilih tanda untuk menunjukkan kedua-duanya sama nilai.","=",["+","−"],"Bilang dua dan empat dahulu.","Enam sama dengan dua tambah empat.")],
 ending:"Aina dan Adam sudah satukan strawberi. Aina tulis 5 pada kad Suku. Adam hidangkan satu pinggan berisi lima strawberi kepada tetamu.",
 reflection:"Saya boleh gabungkan dua kumpulan dan tulis ayat tambah."
},{
 id:"tambah-cepat", title:"Tambah Cepat", pages:"60–62", dskp:["2.2.1"],alignment:["2.2.1"],
 place:"Laluan basikal",mission:"Adam berhenti di penanda enam pada laluan basikal. Dia mahu bergerak empat langkah lagi. Tunjukkan penanda tempat dia berhenti.",
 art:"Pembuka: Adam dan basikal di sisi penanda 6; nombor akhir tidak dipapar. Penutup: basikal di tepi bangku, Aina menunggu dan penanda 10 jelas.",
 worked:[
  W("Cari nombor mula","Cari nombor 6. Ini tempat kita mula. Kita belum melompat.",V("line",[6], "")),
  W("Maju empat lompatan","Maju satu ruang setiap kali: 7, 8, 9, 10. Kira empat lompatan, bukan nombor tempat mula.",V("line",[6,7,8,9,10])),
  W("Cari satu lagi cara","Baca, ‘Lima tambah lima sama dengan sepuluh.’ Tadi enam tambah empat juga sepuluh. Nombornya lain, tetapi jumlahnya sama.",V("equation",[5,"+",5,10])),
 ],
 practice:add(8,3,"Mula pada lapan. Lompat tiga langkah ke hadapan. Berhenti di nombor mana?","Jangan kira lapan sebagai lompatan pertama.",V("line",[8,9,10,11])),
 cards:[["Apabila tambah, ke arah mana kita bergerak?","Maju ke nombor lebih besar. Jika tambah sifar, kekal di tempat mula."],["Jika tambah sifar, perlu melompat?","Tidak. Kita kekal di tempat mula."],["7 + 3 dan 6 + 4. Adakah jumlah sama?","Ya, kedua-duanya sepuluh."]],
 core:[add(4,3),add(5,4),add(7,5),add(6,0),add(9,6)],
 bonus:[add(9,9),add(8,8),add(9,7),missing(7,3,"+"),add(8,9)],
 ending:"Tepat! Adam sampai di penanda sepuluh. Dia boleh berhenti di tempat yang betul.",
 reflection:"Saya boleh tambah dengan melompat ke hadapan."
},{
 id:"tambah-mudah", title:"Tambah Mudah", pages:"63–67",dskp:["2.2.2"],alignment:["2.2.2"],
 place:"Kaunter alat tulis",mission:"Aina ada dua puluh empat batang pensel. Adam bawa tiga belas batang. Suku perlukan jumlah untuk label kotak kelas.",
 art:"Pembuka: dua pek bertanda 10 dan empat pensel longgar untuk Aina; satu pek bertanda 10 dan tiga batang longgar untuk Adam. Label kotak kosong. Penutup: kotak pensel berlabel 37.",
 worked:[
  W("Lihat ikat dan batang longgar","Bilang sepuluh pensel. Lihat pensel itu diikat. Selepas itu, ikut cara Suku membilang pensel Aina dan Adam.",V("places",[24,13],"✏️")),
  W("Gabungkan pensel longgar","Satukan empat dan tiga pensel longgar. Bilang semuanya. Ada tujuh batang. Ini ruang sa.",V("join",[4,3],"✏️")),
  W("Gabungkan ikat puluh","Satukan dua ikat dengan satu ikat. Ada tiga ikat, iaitu tiga puluh. Dengan tujuh pensel longgar, jumlahnya tiga puluh tujuh.",V("column",[24,"+",13,37])),
 ],
 practice:add(21,16,"Aina ada 21 pensel. Adam bawa 16 lagi. Berapa jumlah pensel?","Bilang semua pensel longgar dahulu.",V("places",[21,16],"✏️")),
 cards:[["Yang mana kita satukan dahulu: batang longgar atau ikat?","Batang longgar dahulu. Kemudian satukan ikat."],["Tujuh batang cukup untuk satu ikat puluh?","Belum. Satu ikat perlukan sepuluh batang."],["Empat ikat pensel dan tiga batang longgar. Berapa batang semuanya?","Empat puluh tiga."]],
 core:[add(22,15),add(30,7),add(42,20),add(31,26),add(80,9)],
 bonus:[add(41,18),add(50,34),add(27,12),add(63,25),missing(32,16,"+")],
 ending:"Kotak kelas sudah berlabel tiga puluh tujuh. Aina dan Adam boleh hantar pensel ke kelas.",
 reflection:"Saya boleh tambah batang longgar dengan batang longgar, dan ikat dengan ikat."
},{
 id:"tambah-lagi",title:"Tambah Lagi",pages:"68–73",dskp:["2.2.2"],alignment:["2.2.2"],
 place:"Bengkel benih",mission:"Suku ada dua puluh tujuh biji benih. Aina bawa lapan biji lagi. Bantu ikat setiap sepuluh biji ke dalam satu paket dan tulis jumlahnya.",
 art:"Pembuka: dua paket bertanda 10 serta tujuh benih di dulang Suku; lapan benih di dulang Aina. Penutup: tiga paket bertanda 10, lima benih longgar dan kotak berlabel 35.",
 worked:[
  W("Lihat benih longgar","Suku ada dua paket penuh dan tujuh biji longgar. Aina bawa lapan biji lagi. Gabungkan yang longgar: tujuh tambah lapan ialah lima belas.",V("places",[27,8],"🌰")),
  W("Isi satu paket","Asingkan sepuluh daripada lima belas biji. Masukkan sepuluh biji itu ke dalam satu paket. Masih ada lima biji di luar.",V("trade",[15],"🌰")),
  W("Bilang hasilnya","Dua paket tadi dan satu paket baharu jadi tiga paket. Tiga paket bermaksud tiga puluh. Dengan lima biji longgar, jumlahnya tiga puluh lima.",V("column",[27,"+",8,35])),
 ],
 practice:add(36,7,"Ada 36 biji benih dan 7 biji lagi. Berapakah jumlah?","Bilang benih di luar paket. Jika ada cukup sepuluh, isi satu paket.",V("places",[36,7],"🌰")),
 cards:[["Sepuluh biji benih boleh mengisi berapa paket penuh?","Satu puluh."],["Ada 13 biji benih. Selepas isi satu paket, berapa biji di luar?","Tiga biji di luar. Sepuluh biji ada dalam paket."],["Adakah bilangan benih berubah apabila diikat?","Tidak. Susunannya sahaja berubah."]],
 core:[add(18,5),add(24,8),add(46,9),add(28,17),add(67,16)],
 bonus:[add(47,15),add(29,33),add(38,28),add(52,38),add(76,24)],
 ending:"Label tiga puluh lima sudah dipasang. Ada tiga paket puluh dan lima biji benih di luar paket.",
 reflection:"Saya boleh masukkan sepuluh biji benih ke dalam satu paket."
},{
 id:"kenali-tolak",title:"Kenali Tolak",pages:"74–78",dskp:["2.1.1","2.1.2","2.1.3"],alignment:["2.1.1","2.1.2"],
 place:"Bekal di pondok",mission:"Ada tujuh biskut untuk bekal. Adam mengambil tiga biskut. Bantu Suku tulis berapa biskut yang masih ada.",
 art:"Pembuka: tujuh biskut kelihatan; bekas Adam kosong sebelum diambil. Penutup: empat biskut di bekas Suku dengan kad baki 4.",
 worked:[
  W("Bilang biskut sebelum diambil","Bilang tujuh biskut di atas dulang. Belum ada yang diambil.",V("groups",[7],"🍪")),
  W("Ambil tiga biskut","Alihkan tiga biskut ke bekas Adam. Bilang biskut yang masih di dalam dulang: satu, dua, tiga, empat.",V("remove",[7,3],"🍪")),
  W("Baca ayat tolak","Baca, ‘Tujuh tolak tiga sama dengan empat.’ Empat biskut masih ada di dulang. Itulah baki.",V("equation",[7,"−",3,4])),
  W("Padankan untuk cari beza","Aina ada enam biskut dan Adam ada dua. Pasangkan satu biskut Aina dengan satu biskut Adam. Empat biskut Aina tiada pasangan. Jadi, bezanya empat.",V("compare",[6,2],"🍪")),
 ],
 practice:sub(6,3,"Ada enam biskut. Tiga telah diambil. Berapa yang tinggal?",null,V("start",[6,3],"🍪")),
 cards:[["Apakah nama simbol −?","Tolak."],["Apakah maksud baki?","Bilangan yang masih tinggal."],["Bagaimana cari beza dua kumpulan?","Padankan satu dengan satu. Bilang yang tidak berpasangan."]],
 core:[sub(5,2,"Ada lima biskut. Dua diambil. Berapakah baki?",null,V("start",[5,2],"🍪")),symbol("Pilih simbol untuk ayat matematik apabila biskut dikeluarkan.","−",["+","="],"Ada benda diambil daripada kumpulan awal.","Tanda − dibaca tolak."),sub(8,3),sub(4,4,"Suku ada 4 biskut. Dia beri semua 4 biskut kepada Adam. Berapa biskut Suku yang tinggal?"),sub(9,6,"Aina ada 9 pelekat. Adam ada 6 pelekat. Berapa lebihnya pelekat Aina?","Padankan satu pelekat Aina dengan satu pelekat Adam.")],
 bonus:[sub(10,3),sub(8,2),sub(6,0),sub(7,4),sub(9,5)],
 ending:"Baki empat biskut sudah dilabel. Suku tahu berapa bekal yang tinggal di pondok.",
 reflection:"Saya boleh bilang yang tinggal selepas sebahagian diambil."
},{
 id:"tolak-cepat",title:"Tolak Cepat",pages:"80–81",dskp:["2.3.1"],alignment:["2.3.1"],
 place:"Jambatan nombor",mission:"Suku berada di penanda tiga belas. Dia perlu berundur lima langkah untuk sampai ke tanda tempat berkumpul.",
 art:"Pembuka: Suku di jambatan dengan penanda 13; nombor akhir tidak dipapar. Penutup: rakan-rakan menunggu di sisi penanda 8.",
 worked:[
  W("Cari nombor mula","Cari nombor 13. Letak penanda di situ. Kita belum mengundur.",V("line",[13])),
  W("Undur lima lompatan","Undur satu ruang setiap kali: 12, 11, 10, 9, 8. Berhenti selepas lima lompatan.",V("line",[13,12,11,10,9,8])),
  W("Semak dengan tambah","Mula di 8 dan tambah lima. Kita sampai semula di 13. Jadi, 13 tolak 5 ialah 8.",V("equation",[8,"+",5,13])),
 ],
 practice:sub(12,4,"Mula pada dua belas. Undur empat langkah. Berhenti di nombor mana?","Jangan kira dua belas sebagai satu lompatan.",V("line",[12,11,10,9,8])),
 cards:[["Operasi tolak bergerak ke arah mana pada garis nombor?","Undur ke nombor lebih kecil. Jika tolak sifar, kekal di tempat mula."],["10 − 0?","Sepuluh. Tiada perubahan."],["Bagaimana semak 14 − 6 = 8?","Tambah kembali: 8 + 6 = 14."]],
 core:[sub(11,3),sub(9,4),sub(14,7),sub(16,8),sub(15,6)],
 bonus:[sub(17,9),sub(18,9),sub(13,6),sub(12,7),missing(14,5,"−")],
 ending:"Suku tiba di penanda lapan, tempat semua rakan sedang menunggu.",
 reflection:"Saya boleh tolak dengan mengundur pada garis nombor."
},{
 id:"tolak-mudah",title:"Tolak Mudah",pages:"82–87",dskp:["2.3.2"],alignment:["2.3.2"],
 place:"Stor sekolah",mission:"Stor ada empat puluh enam batang pensel. Aina perlu hantar dua puluh tiga batang ke kelas sebelah. Berapakah baki di stor?",
 art:"Pembuka: empat pek bertanda 10 dan enam pensel longgar; label baki kosong. Penutup: dua pek bertanda 10 dan tiga batang di rak; kotak baki berlabel 23.",
 worked:[
  W("Lihat ikat dan batang longgar","Ada empat puluh enam batang pensel: empat ikat sepuluh dan enam batang longgar. Untuk dihantar, Aina perlukan dua ikat dan tiga pensel longgar.",V("places",[46,23],"✏️")),
  W("Ambil pensel longgar","Ambil tiga daripada enam pensel longgar. Tinggal tiga. Enam cukup untuk diambil tiga, jadi kita tidak perlu membuka ikat.",V("remove",[6,3],"✏️")),
  W("Ambil ikat puluh","Ambil dua daripada empat ikat. Tinggal dua ikat. Dua ikat bernilai dua puluh. Dengan tiga pensel longgar, baki ialah dua puluh tiga.",V("column",[46,"−",23,23])),
 ],
 practice:sub(57,24,"Ada 57 pensel. 24 dibawa ke kelas. Berapakah baki?","Ambil empat pensel longgar dahulu.",V("places",[57,24],"✏️")),
 cards:[["Dalam 54 tolak 12, berapa pensel longgar yang kita ambil?","Dua sa."],["Cukup pensel longgar untuk diambil. Perlu buka ikat?","Tidak."],["Tiga ikat pensel dan enam batang longgar. Berapa batang semuanya?","Tiga puluh enam."]],
 core:[sub(34,12),sub(69,45),sub(76,20),sub(85,31),sub(47,5)],
 bonus:[sub(67,36),sub(99,48),sub(55,22),sub(82,40),missing(76,23,"−")],
 ending:"Aina sudah hantar pensel. Kotak di stor kini berlabel baki dua puluh tiga.",
 reflection:"Saya boleh ambil batang longgar dan ikat secara berasingan."
},{
 id:"tolak-lagi",title:"Tolak Lagi",pages:"88–92",dskp:["2.3.2"],alignment:["2.3.2"],
 place:"Kotak reben",mission:"Suku ada empat puluh dua jalur reben. Aina perlukan tujuh jalur. Dua jalur longgar tidak mencukupi. Bantu buka satu ikat.",
 art:"Pembuka: empat ikat reben bertanda 10 dan dua jalur longgar. Penutup: tujuh jalur di hadapan Aina; kotak baki Suku berlabel 35.",
 worked:[
  W("Semak jalur longgar","Suku ada empat puluh dua jalur reben: empat ikat sepuluh dan dua jalur longgar. Aina perlukan tujuh jalur. Dua jalur longgar belum cukup.",V("places",[42,7],"🎀")),
  W("Buka satu ikat","Buka satu daripada empat ikat. Tiga ikat masih tertutup. Sepuluh jalur daripada ikat tadi bersama dua jalur longgar menjadi dua belas.",V("regroup",[42],"🎀")),
  W("Ambil tujuh jalur","Ambil tujuh daripada dua belas jalur. Tinggal lima. Dengan tiga ikat puluh, baki ialah tiga puluh lima.",V("column",[42,"−",7,35])),
 ],
 practice:sub(53,8,"Ada 53 jalur reben. Aina ambil 8 jalur. Berapakah baki?","Jalur longgar tidak cukup. Lihat satu ikat yang boleh dibuka.",V("places",[53,8],"🎀")),
 cards:[["Satu puluh bersamaan berapa sa?","Sepuluh sa."],["Empat ikat reben. Jika satu ikat dibuka, berapa jalur longgar?","Sepuluh sa."],["Selepas buka satu ikat, jumlah asal berubah?","Tidak. Nilai asal sama, susunannya sahaja berubah."]],
 core:[sub(21,6),sub(30,4),sub(52,17),sub(73,28),sub(81,36)],
 bonus:[sub(60,25),sub(91,54),sub(70,29),sub(82,19),sub(100,46)],
 ending:"Aina dapat tujuh jalur untuk hiasan. Suku tampal label tiga puluh lima pada kotak baki.",
 reflection:"Saya boleh buka 1 ikat reben untuk mendapat 10 jalur longgar."
},
{
 id:"cerita-tambah-tolak",title:"Cerita Tambah dan Tolak",pages:"93–96",dskp:["2.4.1"],alignment:["2.2.2","2.3.2"],
 place:"Pentas boneka",mission:"Aina mahu buat dua cerita untuk pentas boneka. Satu cerita watak datang, satu lagi watak pergi. Bantu Suku pilih cerita yang sepadan dengan gambar.",
 art:"Pembuka: Aina menunjukkan boneka arnab dan beruang di pentas. Penutup: beruang di pentas, arnab keluar, Suku bertepuk tangan.",
 worked:[
  W("Lihat boneka datang","Tiga boneka ada di pentas. Dua lagi datang. Bilang semua boneka. Ada lima, jadi kita gunakan tambah.",V("join",[3,2],"🧸")),
  W("Lihat boneka keluar","Lima boneka ada di pentas. Dua keluar. Bilang yang masih di pentas. Tinggal tiga, jadi kita gunakan tolak.",V("remove",[5,2],"🧸")),
  W("Ceritakan dengan mulut","Lihat 5 tolak 2. Ceritakan kepada Suku: siapa ada lima, kemudian siapa atau apa yang pergi? Akhiri dengan soalan ‘Berapa yang tinggal?’",V("equation",[5,"−",2,3])),
 ],
 practice:pick("Manakah cerita untuk 4 + 3?", "Empat boneka di pentas. Tiga lagi datang.", ["Empat boneka di pentas. Tiga keluar.","Tiga boneka di pentas. Empat keluar."],"Tanda tambah bermakna dua kumpulan menjadi satu.","Empat yang asal dan tiga yang datang bergabung."),
 cards:[["Apa yang perlu ada dalam cerita?","Siapa atau apa, bilangan mula dan apa yang berlaku."],["Apabila watak keluar, apa yang boleh kita tanya?","Berapa yang masih tinggal?"],["Perkataan 'beri' mesti bermaksud tolak?","Tidak. Jika kita yang menerima, bilangan kita bertambah."]],
 core:[
  chooseOperation("Aina ada enam boneka. Adam beri dua lagi kepada Aina. Pilih tambah atau tolak untuk mencari jumlah Aina.","Tambah","Aina menerima dua lagi."),
  chooseOperation("Adam ada tujuh boneka. Adam beri tiga kepada Aina. Pilih tambah atau tolak untuk mencari baki Adam.","Tolak","Tiga berpindah keluar daripada kumpulan Adam."),
  pick("Pilih cerita yang sepadan dengan 8 − 3.","Lapan bendera dipasang. Tiga diturunkan.",["Lapan bendera dipasang. Tiga lagi dipasang.","Ada tiga bendera. Lapan lagi dipasang."],"Cari cerita yang bermula dengan lapan dan berkurang tiga.","Tiga bendera tidak lagi berada pada tiang."),
  pick("Ada 2 boneka merah dan 5 boneka biru. Pilih ayat matematik untuk jumlahnya.", "2 + 5 = 7",["5 − 2 = 3","2 + 5 = 5"],"Gabungkan dua kumpulan.","Dua ditambah lima menjadi tujuh."),
  pick("Ada 6 boneka. Dua boneka dibawa keluar. Pilih soalan yang sesuai.", "Berapa boneka tinggal?",["Berapa warna langsir?","Berapa boneka datang?"],"Cerita menyatakan ada boneka keluar.","Kita bertanya tentang baki.")
 ],
 bonus:[
  chooseOperation("Aina ada 12 pelekat. Dia menerima 4 lagi. Untuk mencari jumlah Aina, tambah atau tolak?","Tambah","Lihat apa yang berlaku kepada pelekat Aina."),
  chooseOperation("Aina ada 14 pelekat dan Mira ada 9. Untuk mencari beza, tambah atau tolak?","Tolak","Cari lebihan selepas dipadankan."),
  pick("Pilih cerita yang sepadan dengan 10 − 4.","Ada sepuluh. Empat dikeluarkan.",["Ada empat. Sepuluh ditambah.","Ada sepuluh. Empat ditambah."],"Ayat bermula dengan sepuluh.","Bilangan asal sepuluh, kemudian berkurang empat."),
  add(12,5,"Ada 12 topi di kiri pentas. Ada 5 topi di kanan. Berapa jumlah topi?"),
  sub(19,6,"Ada 19 tiket. Enam diberikan kepada rakan. Berapakah baki tiket?")
 ],
 extension:"Pilih 6 + 2 atau 9 − 4. Cipta satu cerita dan ceritakan kepada guru atau penjaga.",
 teacherExtension:"Semak sama ada nombor, tindakan dan soalan dalam cerita murid sepadan.",
 ending:"Dua adegan pentas sudah siap: boneka datang untuk cerita tambah dan boneka keluar untuk cerita tolak.",
 reflection:"Saya boleh bina cerita yang sepadan dengan ayat matematik."
},{
 id:"selesaikan",title:"Selesaikan",pages:"97–107",dskp:["2.4.2"],alignment:["2.2.2","2.3.2"],
 place:"Meja sumbangan",mission:"Suku sedang mengemas kotak buku. Ada dua puluh lima buku. Sembilan dihantar ke kelas. Bantu semak baki supaya catatan stor betul.",
 art:"Pembuka: buku rekod menunjukkan jumlah asal 25 dan Aina memegang dulang berlabel 9 berisi sembilan buku. Ruang baki kosong. Penutup: buku rekod bertulis 16; satu paket bertanda 10 dan enam buku masih di meja.",
 worked:[
  W("Cari yang ditanya","Mula-mula ada dua puluh lima buku. Sembilan dihantar. Soalan meminta bilangan yang masih ada.",V("equation-prompt",[25,"−",9])),
  W("Undur dalam dua bahagian","Mula di 25. Undur lima langkah hingga 20. Daripada sembilan langkah, kita masih perlu undur empat. Undur empat lagi hingga 16.",V("line",[25,20,16])),
  W("Semak jawapan","Tambah enam belas buku yang tinggal dengan sembilan buku yang dihantar. Kita dapat dua puluh lima, sama seperti bilangan asal.",V("equation",[16,"+",9,25])),
 ],
 practice:sub(33,6,"Ada 33 buku. 6 dihantar. Berapakah baki buku?","Bayangkan buku yang dihantar keluar. Soalan meminta buku yang masih ada."),
 cards:[["Apa yang kita lihat dahulu?","Baca cerita. Cari nombor yang diberi dan perkara yang ditanya."],["Jika dua kumpulan digabungkan?","Cari jumlah dengan tambah."],["Cara semak jawapan baki?","Tambah kembali baki dengan bilangan yang diambil."],["Perkataan lebih banyak selalu memerlukan tambah?","Tidak. Jika soalan tanya berapa lebih, cari beza dengan tolak."]],
 core:[
  add(18,14,"Dua rak ada 18 dan 14 buku. Berapakah jumlah buku?"),
  sub(40,14,"40 buku diterima. 14 telah dihantar. Berapakah baki?"),
  sub(27,19,"Kelas A ada 27 buku dan kelas B ada 19 buku. Berapakah beza bilangan buku?","Bandingkan dua kumpulan, jangan gabungkan."),
  missing(21,8,"+","Ada 21 buku. Selepas beberapa ditambah, ada 29 buku. Berapa buku ditambah?"),
  pick("Baki ialah 18 selepas 7 dihantar. Pilih cara menyemak jumlah asal 25.", "18 + 7 = 25",["18 − 7 = 11","25 + 7 = 32"],"Gabungkan baki dan apa yang dihantar.","Semakan betul: 18 + 7 = 25.")
 ],
 bonus:[
  add(42,18,"Gudang ada 42 buku cerita dan 18 buku lukisan. Berapakah jumlah?"),
  sub(60,23,"60 buku disusun. 23 dipindahkan. Berapakah baki?"),
  sub(52,38,"Aina mengira 52 pelekat. Adam mengira 38. Berapakah beza?"),
  missing(33,9,"−","Mula dengan 33 kotak. Sekarang tinggal 24. Berapa kotak sudah dialih?"),
  missing(34,8,"−","Setelah 8 buku dihantar, tinggal 26. Berapakah bilangan asal?","start"),
 ],
 ending:"Suku semak catatan: enam belas buku masih di meja. Jumlah asal dapat disemak semula.",
 reflection:"Saya boleh faham cerita, pilih cara, kira dan semak jawapan."
},{
 id:"tambah-berulang",title:"Tambah Berulang",pages:"108–110",dskp:["2.5.1"],alignment:["2.4.1"],
 place:"Meja pek hadiah",mission:"Aina mahu sediakan tiga pek hadiah. Setiap pek diisi dua pelekat. Bantu Suku cari jumlah pelekat.",
 art:"Pembuka: tiga pek hadiah kosong dan helaian pelekat, tanpa menunjukkan jumlah pelekat yang diperlukan. Penutup: tiga pek, masing-masing mengandungi dua pelekat bintang.",
 worked:[
  W("Lihat isi setiap pek","Bilang pelekat dalam setiap pek. Ada dua dalam pek pertama, dua dalam pek kedua dan dua dalam pek ketiga.",V("groups",[2,2,2],"🌟")),
  W("Tambah satu pek setiap kali","Keluarkan dua pelekat dari pek pertama. Keluarkan dua lagi dari pek kedua. Kini ada empat. Keluarkan dua dari pek ketiga. Semuanya enam.",V("line",[0,2,4,6])),
  W("Baca ayat tambah berulang","Baca, ‘Dua tambah dua tambah dua sama dengan enam.’ Kita sebut dua sebanyak tiga kali kerana ada tiga pek.",V("repeat",["+",2,2,2])),
 ],
 practice:repeated(5,2),
 cards:[["Ada tiga pek dengan isi yang sama. Berapa kali kita tambah isi satu pek?","Tiga kali."],["Bolehkah kita tulis nombor yang sama jika isi setiap pek berbeza?","Tidak. Nombor yang ditambah berulang mesti sama."],["2 + 2 + 2 menunjukkan apa?","Tiga kumpulan, setiap satu ada dua."]],
 core:[repeated(2,4),repeated(5,3),repeated(10,2),repeated(2,5),pick("Pilih ayat matematik untuk empat kumpulan, setiap kumpulan ada lima.", "5 + 5 + 5 + 5 = 20",["4 + 4 + 4 + 4 + 4 = 20","5 + 5 + 5 = 15"],"Tulis lima sekali untuk setiap kumpulan.","Empat sebutan lima, satu bagi setiap kumpulan.")],
 bonus:[repeated(5,4),repeated(10,4),repeated(2,6),repeated(4,3),repeated(4,5)],
 teacherExtension:"Empat-empat muncul dalam DSKP asal dan buku teks. Dalam pratonton ini ia pengayaan pilihan, bukan syarat mengikut Penjajaran Edisi 3.",
 ending:"Enam pelekat sudah siap dibahagikan ke dalam tiga pek, dua pelekat bagi setiap pek.",
 reflection:"Saya boleh tambah isi pek yang sama banyak."
},{
 id:"tolak-berturut",title:"Tolak Berturut-turut",pages:"111–113",dskp:["2.6.1"],alignment:["2.5.1"],
 place:"Meja hidang",mission:"Suku ada enam kek cawan. Dia mahu isi tiga piring dengan dua kek cawan setiap piring. Bantu isi piring dan pastikan tiada kek cawan tertinggal.",
 art:"Pembuka: enam kek cawan pada satu dulang. Penutup: tiga piring yang masing-masing berisi dua kek, dengan dulang asal kosong.",
 worked:[
  W("Ambil dua kek cawan","Mula dengan enam kek cawan. Alihkan dua ke piring pertama. Bilang yang masih di atas dulang. Ada empat.",V("remove",[6,2],"🧁")),
  W("Isi piring seterusnya","Alihkan dua lagi ke piring kedua. Tinggal dua di atas dulang. Alihkan dua terakhir ke piring ketiga. Dulang kini kosong.",V("line",[6,4,2,0])),
  W("Baca ayat tolak berturut-turut","Baca, ‘Enam tolak dua, tolak dua, tolak dua, sama dengan sifar.’ Tiga kali kita ambil, dua kek cawan setiap kali.",V("repeat",["−",6,2,2,2])),
 ],
 practice:{...successive(20,5,2),stem:"Ada 20 kek cawan. Ambil 5 setiap kali. Selepas 2 kali, berapakah baki?"},
 cards:[["Dalam contoh kek tadi, apa yang sama setiap kali?","Bilangan kek yang diambil setiap kali."],["10 − 5 − 5 ada berapa kali pengambilan?","Dua kali."],["Perlu berhenti jika baki kurang daripada saiz kumpulan?","Ya. Dari baki itu kita tidak boleh ambil satu kumpulan penuh lagi."]],
 core:[successive(8,2,3),successive(20,5,3),successive(30,10,2),successive(12,2,4),pick("Ada 15 kek cawan. Ambil 5 setiap kali hingga habis. Pilih ayat matematik.", "15 − 5 − 5 − 5 = 0",["15 − 5 − 5 = 5","15 + 5 + 5 = 25"],"Berhenti apabila tiada yang tinggal.","Tiga kali ambil lima dan baki menjadi sifar.")],
 bonus:[successive(25,5,4),successive(50,10,5),successive(14,2,5),successive(16,4,3),successive(20,4,5)],
 teacherExtension:"Empat-empat ialah pengayaan daripada DSKP asal dan buku teks. Aktiviti alternatif: beri dua kek cawan bagi setiap piring dengan objek sebenar.",
 ending:"Tiga piring telah diisi. Setiap piring ada dua kek cawan dan tiada kek cawan tertinggal di dulang.",
 reflection:"Saya boleh ambil bilangan yang sama setiap kali dan bilang yang tinggal."
}];

export const ADD_SUB_CHAPTER = Object.freeze(notes.map(note => ({
  ...note,
  // Rotate choices independently of correct values; the preview never relies on position for scoring.
  core: note.core.map((q,i)=>rotate(q,i+(notes.indexOf(note)%3))),
  bonus: note.bonus.map((q,i)=>rotate(q,i+1+(notes.indexOf(note)%3))),
  practice:rotate(note.practice,1),
})));
function rotate(q,i) {
  const at=i%q.choices.length;
  return {...q,hint:q.hint || (q.proof?.mode==="−"?"Keluarkan bilangan yang diambil; kira baki.":"Gabungkan kumpulan dan bilang semua."),
    choices:[...q.choices.slice(at),...q.choices.slice(0,at)]};
}
export const ADD_SUB_PROJECTS = [
  {after:"tambah-cepat",pages:"62",name:"Peta Jumlah",task:"Dengan penutup botol, bina sekurang-kurangnya tiga pasangan yang jumlahnya 12. Lukis pasangan yang berbeza."},
  {after:"kenali-tolak",pages:"79",name:"Kotak Baki",task:"Masukkan 8 pensel ke dalam bekas. Pilih satu bilangan untuk diambil. Lukis apa yang diambil dan apa yang masih ada."},
  {after:"tolak-berturut",pages:"114",name:"Cerdas Ria",task:"Bermain berpasangan. Pilih kad maju atau undur dan gunakan garis nombor. Terangkan cara, bukan siapa paling cepat."},
];
