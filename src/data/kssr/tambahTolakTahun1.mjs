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
  Q(stem||a+" + "+b+" ialah berapa?",a+b,[a+b-1,a+b+1],method,a+" tambah "+b+" sama dengan "+(a+b)+".",{mode:"+",values:[a,b],show});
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
    "Tambah sekali untuk setiap kumpulan. Saiz setiap kumpulan mesti sama.",values.join(" + ")+" = "+(unit*n)+".",{mode:"repeat+",values});
};
const successive=(start,unit,n)=> {
  const values=[start,...Array(n).fill(unit)];
  const result=start-unit*n;
  return Q(start+" benda. Ambil "+unit+" setiap kali. Selepas "+n+" kali, berapakah baki?",result,
    [result+unit,result+1],"Buat satu tolakan bagi setiap kali pengambilan.",values.join(" − ")+" = "+result+".",{mode:"repeat−",values});
};
const pick=(stem,answer,choices,hint,feedback)=>Q(stem,answer,choices,hint,feedback);
const chooseOperation = (stem,operation,hint) => pick(stem,operation,operation==="Tambah"?["Tolak","Tiada perubahan"]:["Tambah","Tiada perubahan"],hint,
  operation==="Tambah"?"Dua kumpulan digabungkan. Gunakan tambah.":"Cari baki atau beza. Gunakan tolak.");

const notes=[
{
 id:"kenali-tambah", title:"Kenali Tambah", pages:"56–59", dskp:["2.1.1","2.1.2","2.1.3"], alignment:["2.1.1","2.1.2"],
 place:"Meja buah", mission:"Suku mahu menulis label untuk satu pinggan. Aina bawa tiga strawberi. Adam bawa dua lagi. Bantu Suku cari jumlah strawberi.",
 art:"Aina dan Adam di meja kayu dengan pinggan dan papan label kosong. Jangan papar buah dalam ilustrasi cerita; bilangan buah dilukis berasingan.",
 worked:[
  W("Lihat dua kumpulan","Ini tiga strawberi Aina: satu, dua, tiga. Ini dua strawberi Adam: satu, dua.",V("groups",[3,2],"🍓")),
  W("Satukan di atas pinggan","Gabungkan dua kumpulan. Bilang semua: satu, dua, tiga, empat, lima. Jumlahnya lima strawberi.",V("join",[3,2],"🍓")),
  W("Tulis ayat matematik","Dengar: tiga tambah dua sama dengan lima. Tanda tambah menyatukan kumpulan. Tanda sama dengan menunjukkan nilai kiri dan kanan sama.",V("equation",[3,"+",2,5])),
 ],
 practice:add(2,4,"Dua strawberi di pinggan. Empat lagi dibawa. Berapakah jumlah?",null,V("groups",[2,4],"🍓")),
 cards:[["Apakah nama tanda +?","Tambah."],["Apakah maksud =?","Kiri dan kanan mempunyai nilai yang sama."],["5 = 1 + 4. Betul atau tidak?","Betul. Kedua-dua bahagian bernilai lima."]],
 core:[add(1,2,"Satu strawberi di pinggan. Dua lagi ditambah. Berapakah jumlah?",null,V("groups",[1,2],"🍓")),symbol("Pilih simbol untuk gabungkan dua kumpulan.","+",["−","="],"Di sini tiada benda dikeluarkan.","Simbol + dibaca tambah."),add(4,2,"Empat strawberi Aina digabung dengan dua strawberi Adam. Berapakah jumlah?",null,V("groups",[4,2],"🍓")),symbol("Empat tambah satu mempunyai nilai yang sama dengan lima. Simbol manakah sesuai di tengah?","=",["+","−"],"Bandingkan nilai di kedua-dua belah.","Simbol = bermaksud kedua-dua belah sama nilai."),add(2,5)],
 bonus:[add(5,3),add(0,4),add(6,2),add(3,4),symbol("6 □ 2 + 4. Pilih tanda untuk menunjukkan kedua-duanya sama nilai.","=",["+","−"],"Bilang dua dan empat dahulu.","Enam sama dengan dua tambah empat.")],
 ending:"Terima kasih! Label lima strawberi sudah siap. Aina dan Adam boleh hidangkan pinggan itu.",
 reflection:"Saya boleh gabungkan dua kumpulan dan tulis ayat tambah."
},{
 id:"tambah-cepat", title:"Tambah Cepat", pages:"60–62", dskp:["2.2.1"],alignment:["2.2.1"],
 place:"Laluan basikal",mission:"Adam berhenti di penanda enam pada laluan basikal. Dia mahu bergerak empat langkah lagi. Tunjukkan penanda tempat dia berhenti.",
 art:"Adam dan basikal di tepi laluan taman; garis nombor dan penanda yang dikira hanya muncul di papan belajar.",
 worked:[
  W("Mula pada nombor pertama","Letak penanda pada enam. Enam ialah tempat mula, bukan lompatan pertama.",V("line",[6], "")),
  W("Lompat empat kali","Dari enam, lompat ke tujuh, lapan, sembilan, sepuluh. Empat lompatan membawa kita ke sepuluh.",V("line",[6,7,8,9,10])),
  W("Kenal keluarga jumlah","Lima tambah lima juga sepuluh. Pasangan nombor boleh berbeza walaupun jumlahnya sama.",V("equation",[5,"+",5,10])),
 ],
 practice:add(8,3,"Mula pada lapan. Lompat tiga langkah ke depan. Berhenti di mana?","Jangan kira lapan sebagai lompatan pertama.",V("line",[8,9,10,11])),
 cards:[["Apabila tambah, ke arah mana kita bergerak?","Ke hadapan, menuju nombor lebih besar jika menambah lebih daripada sifar."],["Jika tambah sifar, perlu melompat?","Tidak. Kita kekal di tempat mula."],["7 + 3 dan 6 + 4. Adakah jumlah sama?","Ya, kedua-duanya sepuluh."]],
 core:[add(4,3),add(5,4),add(7,5),add(6,0),add(9,6)],
 bonus:[add(9,9),add(8,8),add(9,7),missing(7,3,"+"),add(8,9)],
 ending:"Tepat! Adam sampai di penanda sepuluh. Dia boleh berhenti di tempat yang betul.",
 reflection:"Saya boleh tambah dalam lingkungan fakta asas dengan melompat atau menggunakan pasangan nombor."
},{
 id:"tambah-mudah", title:"Tambah Mudah", pages:"63–67",dskp:["2.2.2"],alignment:["2.2.1"],
 place:"Kaunter alat tulis",mission:"Aina ada dua puluh empat batang pensel. Adam bawa tiga belas batang. Suku perlukan jumlah untuk label kotak kelas.",
 art:"Aina di kaunter alat tulis dengan label kosong; bungkusan dan batang dikira hanya pada papan nilai tempat.",
 worked:[
  W("Asingkan puluh dan sa","Dua puluh empat ialah dua ikat puluh dan empat batang sa. Tiga belas ialah satu ikat puluh dan tiga batang sa.",V("places",[24,13],"✏️")),
  W("Tambah sa dengan sa","Empat batang dan tiga batang jadi tujuh batang. Tujuh belum cukup untuk satu ikat puluh.",V("join",[4,3],"✏️")),
  W("Tambah puluh dengan puluh","Dua ikat dan satu ikat jadi tiga ikat. Tiga puluh dan tujuh jadi tiga puluh tujuh.",V("column",[24,"+",13,37])),
 ],
 practice:add(21,16,"Dua puluh satu pensel ditambah enam belas pensel. Berapakah jumlah?","Tambah digit sa dahulu. Kemudian tambah puluh.",V("places",[21,16],"✏️")),
 cards:[["Mengapa digit mesti sejajar?","Supaya puluh ditambah dengan puluh dan sa dengan sa."],["Tujuh batang cukup untuk satu ikat puluh?","Belum. Satu ikat perlukan sepuluh batang."],["4 puluh dan 3 sa jadi nombor apa?","Empat puluh tiga."]],
 core:[add(22,15),add(30,7),add(42,20),add(31,26),add(80,9)],
 bonus:[add(41,18),add(50,34),add(27,12),add(63,25),missing(32,16,"+")],
 ending:"Kotak kelas sudah berlabel tiga puluh tujuh. Aina dan Adam boleh hantar pensel ke kelas.",
 reflection:"Saya boleh menambah sa dengan sa dan puluh dengan puluh tanpa kumpul semula."
},{
 id:"tambah-lagi",title:"Tambah Lagi",pages:"68–73",dskp:["2.2.2"],alignment:["2.2.1"],
 place:"Bengkel benih",mission:"Suku ada dua puluh tujuh biji benih. Aina bawa lapan biji lagi. Bantu ikat setiap sepuluh biji ke dalam satu paket dan tulis jumlahnya.",
 art:"Suku dan Aina di bengkel kebun dengan paket kosong; gunakan cip berbentuk benih pada papan untuk tunjuk kumpul semula.",
 worked:[
  W("Bilang bahagian sa","Dua puluh tujuh ada dua puluh dan tujuh sa. Tambah lapan sa. Tujuh tambah lapan jadi lima belas sa.",V("places",[27,8],"🌰")),
  W("Tukar sepuluh sa","Ambil sepuluh daripada lima belas sa. Tukar dengan satu paket puluh. Lima sa masih di luar paket.",V("trade",[15],"🌰")),
  W("Kira semua paket","Dua puluh asal dan satu puluh baharu menjadi tiga puluh. Tambah lima sa. Jumlahnya tiga puluh lima.",V("column",[27,"+",8,35])),
 ],
 practice:add(36,7,"Ada 36 biji benih dan 7 biji lagi. Berapakah jumlah?","Jika sa mencapai sepuluh, tukar sepuluh sa dengan satu puluh.",V("places",[36,7],"🌰")),
 cards:[["10 sa boleh ditukar dengan apa?","Satu puluh."],["13 sa selepas kumpul semula?","Satu puluh dan tiga sa."],["Adakah bilangan benih berubah apabila diikat?","Tidak. Susunannya sahaja berubah."]],
 core:[add(18,5),add(24,8),add(46,9),add(28,17),add(67,16)],
 bonus:[add(47,15),add(29,33),add(38,28),add(52,38),add(76,24)],
 ending:"Label tiga puluh lima sudah dipasang. Ada tiga paket puluh dan lima biji benih di luar paket.",
 reflection:"Saya boleh kumpulkan sepuluh sa menjadi satu puluh ketika menambah."
},{
 id:"kenali-tolak",title:"Kenali Tolak",pages:"74–78",dskp:["2.1.1","2.1.2","2.1.3"],alignment:["2.1.1","2.1.2"],
 place:"Bekal di pondok",mission:"Ada tujuh biskut untuk bekal. Adam mengambil tiga biskut. Bantu Suku tulis berapa biskut yang masih ada.",
 art:"Di pondok, Adam memegang bekas bekal bertutup dan Suku memegang label kosong. Biskut hanya pada rajah berasingan.",
 worked:[
  W("Kuantiti asal","Mula dengan tujuh biskut. Bilang semuanya sebelum ada yang diambil.",V("groups",[7],"🍪")),
  W("Ambil tiga","Pindahkan tiga biskut ke ruang sudah diambil. Bilang yang masih di dalam dulang: satu, dua, tiga, empat.",V("remove",[7,3],"🍪")),
  W("Baca ayat tolak","Tujuh tolak tiga sama dengan empat. Empat ialah baki biskut.",V("equation",[7,"−",3,4])),
  W("Tolak juga boleh mencari beza","Aina ada enam biskut dan Adam ada dua. Padankan dua pasangan. Empat biskut Aina tidak berpasangan. Bezanya empat.",V("compare",[6,2],"🍪")),
 ],
 practice:sub(6,3,"Ada enam biskut. Tiga telah diambil. Berapa yang tinggal?",null,V("start",[6,3],"🍪")),
 cards:[["Apakah nama simbol −?","Tolak."],["Apakah maksud baki?","Bilangan yang masih tinggal."],["Bagaimana cari beza dua kumpulan?","Padankan satu dengan satu. Bilang yang tidak berpasangan."]],
 core:[sub(5,2,"Ada lima biskut. Dua diambil. Berapakah baki?",null,V("start",[5,2],"🍪")),symbol("Pilih simbol untuk ayat matematik apabila biskut dikeluarkan.","−",["+","="],"Ada benda diambil daripada kumpulan awal.","Tanda − dibaca tolak."),sub(8,3),sub(4,4,"Empat biskut diberi kepada rakan. Berapa yang tinggal?"),sub(9,6,"Aina ada sembilan pelekat dan Adam ada enam. Aina ada berapa lebih?","Padankan satu pelekat Aina dengan satu pelekat Adam.")],
 bonus:[sub(10,3),sub(8,2),sub(6,0),sub(7,4),sub(9,5)],
 ending:"Baki empat biskut sudah dilabel. Suku tahu berapa bekal yang tinggal di pondok.",
 reflection:"Saya boleh menggunakan tolak untuk mencari baki atau beza dalam situasi mudah."
},{
 id:"tolak-cepat",title:"Tolak Cepat",pages:"80–81",dskp:["2.3.1"],alignment:["2.2.2"],
 place:"Jambatan nombor",mission:"Suku berada di penanda tiga belas. Dia perlu berundur lima langkah untuk sampai ke tanda tempat berkumpul.",
 art:"Jambatan kecil, Suku dan penanda arah undur; nombor pada garis interaktif sahaja.",
 worked:[
  W("Cari tempat mula","Letakkan penanda pada tiga belas. Itulah nombor asal.",V("line",[13])),
  W("Undur lima langkah","Undur ke dua belas, sebelas, sepuluh, sembilan, lapan. Selepas lima lompatan kita sampai di lapan.",V("line",[13,12,11,10,9,8])),
  W("Semak dengan tambah","Lapan tambah lima jadi tiga belas. Jadi tiga belas tolak lima memang lapan.",V("equation",[8,"+",5,13])),
 ],
 practice:sub(12,4,"Dari dua belas, undur empat langkah. Berhenti di mana?","Jangan kira dua belas sebagai satu lompatan.",V("line",[12,11,10,9,8])),
 cards:[["Operasi tolak bergerak ke arah mana pada garis nombor?","Ke belakang, jika menolak lebih daripada sifar."],["10 − 0?","Sepuluh. Tiada perubahan."],["Bagaimana semak 14 − 6 = 8?","Tambah kembali: 8 + 6 = 14."]],
 core:[sub(11,3),sub(9,4),sub(14,7),sub(16,8),sub(15,6)],
 bonus:[sub(17,9),sub(18,9),sub(13,6),sub(12,7),missing(14,5,"−")],
 ending:"Suku tiba di penanda lapan, tempat semua rakan sedang menunggu.",
 reflection:"Saya boleh menolak fakta asas dengan mengundur dan menyemak menggunakan tambah."
},{
 id:"tolak-mudah",title:"Tolak Mudah",pages:"82–87",dskp:["2.3.2"],alignment:["2.2.2"],
 place:"Stor sekolah",mission:"Stor ada empat puluh enam batang pensel. Aina perlu hantar dua puluh tiga batang ke kelas sebelah. Berapakah baki di stor?",
 art:"Rak stor dan label baki; pensel sebenar dikira pada papan puluh dan sa.",
 worked:[
  W("Bentukkan jumlah asal","Empat puluh enam ialah empat ikat puluh dan enam batang sa.",V("places",[46,23],"✏️")),
  W("Tolak pada bahagian sa","Keluarkan tiga daripada enam batang. Baki tiga batang. Tidak perlu buka satu ikat.",V("remove",[6,3],"✏️")),
  W("Tolak pada bahagian puluh","Keluarkan dua daripada empat ikat. Tinggal dua ikat. Dua puluh dan tiga jadi dua puluh tiga.",V("column",[46,"−",23,23])),
 ],
 practice:sub(57,24,"Ada 57 pensel. 24 dibawa ke kelas. Berapakah baki?","Tolak empat sa daripada tujuh sa; tolak dua puluh daripada lima puluh.",V("places",[57,24],"✏️")),
 cards:[["Dalam 54 − 12, digit manakah ditolak daripada 4 sa?","Dua sa."],["Perlu buka ikat jika sa asal cukup?","Tidak."],["3 puluh dan 6 sa jadi nombor apa?","Tiga puluh enam."]],
 core:[sub(34,12),sub(69,45),sub(76,20),sub(85,31),sub(47,5)],
 bonus:[sub(67,36),sub(99,48),sub(55,22),sub(82,40),missing(76,23,"−")],
 ending:"Aina sudah hantar pensel. Kotak di stor kini berlabel baki dua puluh tiga.",
 reflection:"Saya boleh menolak sa daripada sa dan puluh daripada puluh tanpa kumpul semula."
},{
 id:"tolak-lagi",title:"Tolak Lagi",pages:"88–92",dskp:["2.3.2"],alignment:["2.2.2"],
 place:"Kotak reben",mission:"Suku ada empat puluh dua jalur reben. Aina perlukan tujuh jalur. Dua jalur longgar tidak mencukupi. Bantu buka satu ikat.",
 art:"Suku di meja kraf dengan ikat reben; bilangan dan perubahan ikat ditunjuk pada papan sahaja.",
 worked:[
  W("Semak sa yang ada","Empat puluh dua ialah empat ikat puluh dan dua jalur sa. Tujuh jalur tidak boleh diambil daripada dua jalur longgar sahaja.",V("places",[42,7],"🎀")),
  W("Buka satu ikat","Buka satu daripada empat ikat. Tinggal tiga ikat. Sepuluh jalur yang dibuka dan dua jalur longgar jadi dua belas sa.",V("regroup",[42],"🎀")),
  W("Tolak dan kira baki","Dua belas tolak tujuh jadi lima. Tiga ikat puluh dan lima jalur sa jadi tiga puluh lima.",V("column",[42,"−",7,35])),
 ],
 practice:sub(53,8,"Ada 53 reben. Aina ambil 8. Berapakah baki?","Buka satu ikat puluh dahulu. Tiga sa menjadi tiga belas sa.",V("places",[53,8],"🎀")),
 cards:[["Satu puluh bersamaan berapa sa?","Sepuluh sa."],["40 boleh ditulis sebagai 3 puluh dan berapa sa?","Sepuluh sa."],["Selepas buka satu ikat, jumlah asal berubah?","Tidak. Nilai asal sama, susunannya sahaja berubah."]],
 core:[sub(21,6),sub(30,4),sub(52,17),sub(73,28),sub(81,36)],
 bonus:[sub(60,25),sub(91,54),sub(70,29),sub(82,19),sub(100,46)],
 ending:"Aina dapat tujuh jalur untuk hiasan. Suku tampal label tiga puluh lima pada kotak baki.",
 reflection:"Saya boleh membuka satu puluh menjadi sepuluh sa sebelum menolak."
},
