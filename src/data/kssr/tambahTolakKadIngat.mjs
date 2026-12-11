/* One idea per card; a cue is intentionally not a worked answer. */
const V=(kind,values,icon)=>({kind,values,icon});
const C=(id,cue,front,back,visual,given)=>({id,cue,front,back,visual,...(given?{given}:{})});
const E=(a,op,b,r)=>V("equation",[a,op,b,r]);
const L=(...n)=>V("line",n);
const R=(kind,...values)=>V(kind,values,"🎀");
const rebenAsal=R("ribbon-given",42,7);
export const ADD_SUB_MEMORY_CARDS={
  "kenali-tambah":[
    C("tambah","＋","Apakah nama tanda ini?","Tanda tambah. Satukan dua kumpulan untuk mencari jumlah.",V("join",[2,3],"🍓")),
    C("sama","＝","Apakah maksud tanda ini?","Nilai di sebelah kiri sama dengan nilai di sebelah kanan.",V("balance",[2,3,5],"🍓")),
    C("sambung","🍓 + 🍓","Ada 3 strawberi. Tambah 2 lagi. Bagaimana sambung bilang?","Mula daripada 3. Sebut 4 dan 5. Semuanya 5 strawberi.",V("join",[3,2],"🍓")),
    C("kedua-sisi","5 = 1 + 4","Adakah kedua-dua belah sama nilai?","Ya. 1 tambah 4 ialah 5. Kedua-dua belah bernilai 5.",V("balance-reverse",[1,4,5],"🍓")),
    C("sifar","4 + 0","Aina ada 4 strawberi. Dia tidak tambah apa-apa. Berapa strawberi sekarang?","Masih 4. Tambah sifar bermaksud tiada yang ditambah.",E(4,"+",0,4)),
  ],
  "tambah-cepat":[
    C("mula","6 + 4","Nombor manakah tempat mula dalam contoh ini?","Mula di 6. Jangan bilang tempat mula sebagai lompatan.",L(6)),
    C("arah","＋","Pada garis nombor, ke arah mana kita lompat apabila menambah?","Maju ke nombor yang lebih besar.",L(6,7,8)),
    C("langkah","6 + 4","Berapa kali kita perlu melompat dari 6?","Empat kali: 7, 8, 9, 10.",L(6,7,8,9,10)),
    C("tiada-lompatan","6 + 0","Perlu lompat jika tambah sifar?","Tidak. Kekal di 6.",E(6,"+",0,6)),
    C("pasangan","7 + 3  ·  6 + 4","Adakah dua pasangan ini beri jumlah yang sama?","Ya. Kedua-duanya berjumlah 10.",V("balance-pairs",[7,3,6,4])),
  ],
  "tambah-mudah":[
    C("ikat","✏️","Berapa batang pensel dalam satu ikat puluh?","Sepuluh batang. Satu ikat puluh bernilai 10.",V("places",[10],"✏️")),
    C("baca","2 ikat · 4 batang longgar","Aina ada dua ikat pensel dan empat batang longgar. Berapa batang semuanya?","24 batang. Bilang 10, 20, kemudian 21, 22, 23, 24.",V("places",[24],"✏️")),
    C("sa","✏️","Adam ada 1 ikat dan 3 pensel longgar. Pensel yang mana masuk ruang Sa?","Tiga pensel yang longgar masuk di rumah Sa. Satu ikat masuk di rumah Puluh.",V("places",[13],"✏️")),
    C("gabung-sa","4 + 3","Aina ada 4 pensel longgar. Adam ada 3 pensel longgar. Berapa batang apabila disatukan?","Tujuh batang. Belum cukup untuk membentuk satu ikat.",V("join",[4,3],"✏️")),
    C("gabung-ikat","2 ikat + 1 ikat","Aina ada 2 ikat pensel. Adam ada 1 ikat. Berapa ikat apabila disatukan?","Tiga ikat. Semuanya 30 batang dalam ikat.",V("places",[30],"✏️")),
    C("jumlah","30 + 7","Ada 3 ikat pensel dan 7 batang longgar. Berapa batang pensel semuanya?","37 batang pensel: 30 dalam ikat dan 7 batang longgar.",V("places",[37],"✏️")),
  ],
  "tambah-lagi":[
    C("penuh","🌰","Berapa biji benih mengisi satu paket puluh?","Sepuluh biji mengisi satu paket puluh.",V("places",[10],"🌰")),
    C("lebih-sepuluh","15 biji","Isi satu paket dengan 10 biji. Berapa biji di luar?","Lima biji di luar. Sepuluh biji yang lain ada dalam paket.",V("trade",[15],"🌰")),
    C("kekal","🌰","Adakah jumlah benih berubah apabila 10 biji dimasukkan ke dalam paket?","Tidak. Bilangan benih sama. Kita hanya ubah cara menyusunnya.",V("trade",[10],"🌰")),
    C("paket-baharu","2 paket + 1 paket","Ada dua paket penuh. Kita isi satu paket baharu. Berapa paket penuh sekarang?","Tiga paket, iaitu 30 biji benih di dalam paket.",V("places",[30],"🌰")),
    C("jumlah","27 + 8","Suku ada 27 biji benih. Aina beri 8 lagi. Berapa semuanya?","35 biji: tiga paket dan lima biji di luar.",V("places",[35],"🌰")),
  ],
  "kenali-tolak":[
    C("tolak","−","Apakah nama tanda ini?","Tanda tolak. Dalam contoh bekal, ada biskut yang diambil.",V("remove",[7,3],"🍪")),
    C("mula","7 − 3","Adam ambil 3 biskut. Lihat 7 − 3. Berapa biskut yang ada sebelum dia ambil?","Ada tujuh biskut sebelum diambil.",V("start",[7],"🍪")),
    C("baki","🍪","Ada 7 biskut. Adam ambil 3. Yang manakah kita panggil baki?","Baki ialah biskut yang masih tinggal. Di sini bakinya 4 biskut.",V("remove",[7,3],"🍪")),
    C("beza","6 dan 2","Aina ada 6 biskut. Adam ada 2. Bagaimana cari beza antara dua kumpulan ini?","Padankan satu dengan satu. Empat biskut tidak berpasangan, jadi bezanya empat.",V("compare",[6,2],"🍪")),
    C("sifar","5 − 0","Berapa biskut tinggal jika tiada yang diambil?","Lima biskut masih ada. Tolak sifar tidak mengubah bilangan.",E(5,"−",0,5)),
  ],
  "tolak-cepat":[
    C("mula","13 − 5","Di nombor manakah kita mula?","Mula di 13. Belum ada lompatan di tempat mula.",L(13)),
    C("arah","−","Pada garis nombor, ke arah mana penanda bergerak apabila menolak?","Undur ke nombor yang lebih kecil.",L(13,12,11)),
    C("lompatan","13 − 5","Di manakah kita berhenti selepas 5 lompatan ke belakang?","Di 8. Singgah di 12, 11, 10, 9 dan 8.",L(13,12,11,10,9,8)),
    C("sifar","10 − 0","Jika tolak sifar, penanda berhenti di mana?","Kekal di 10. Tiada lompatan.",E(10,"−",0,10)),
    C("semak","13 − 5 = 8","Bagaimana semak dengan tambah?","Tambah 8 dan 5. Jika dapat 13, jawapan itu betul.",E(8,"+",5,13)),
  ],
  "tolak-mudah":[
    C("sa","46 − 23","Stor ada 46 pensel: 4 ikat dan 6 longgar. Aina perlu 23 pensel: 2 ikat dan 3 longgar. Pensel mana diambil dahulu?","Ambil tiga daripada enam pensel longgar. Tinggal tiga batang longgar.",V("remove",[6,3],"✏️")),
    C("cukup","✏️","Ada 6 pensel longgar. Aina mahu ambil 3. Perlukah dia buka satu ikat?","Tidak. Ambil terus daripada pensel longgar.",V("remove",[6,3],"✏️")),
    C("ikat","4 ikat − 2 ikat","Stor ada 4 ikat pensel. Aina ambil 2 ikat. Berapa ikat yang tinggal?","Tinggal dua ikat, bersamaan 20 batang pensel.",V("places",[20],"✏️")),
    C("baki","20 + 3","Dua ikat dan tiga pensel longgar masih ada. Berapa baki?","Bakinya 23 batang.",V("places",[23],"✏️")),
  ],
  "tolak-lagi":[
    C("cukup","42 − 7","Suku ada 42 jalur reben: 4 ikat dan 2 jalur longgar. Aina perlukan 7 jalur untuk hiasan kelas. Adakah 2 jalur longgar cukup?","Tidak. Empat ikat masih tertutup. Suku perlu buka satu ikat dahulu.",rebenAsal,rebenAsal),
    C("buka","Buka satu ikat","Suku ada 4 ikat dan 2 jalur longgar. Dia buka 1 ikat. Berapa jalur longgar ada sekarang?","Satu ikat berisi 10 jalur. Campur dengan 2 jalur yang memang sudah longgar: 10 + 2 = 12 jalur longgar.",R("ribbon-exchange",42),rebenAsal),
    C("kekal","Buka bukan buang","Suku sudah buka satu ikat, tetapi belum beri reben kepada Aina. Adakah jumlah 42 jalur itu berubah?","Tidak. Masih 42 jalur: 3 ikat mengandungi 30 jalur, dan 12 jalur kini longgar.",R("ribbon-exchange",42)),
    C("ambil","12 − 7","Selepas buka satu ikat, Suku ada 12 jalur longgar. Dia beri 7 kepada Aina. Berapa jalur longgar tinggal?","Tinggal 5 jalur longgar. Tiga ikat masih tertutup.",R("ribbon-remove",42,7)),
    C("gabung","3 ikat · 5 jalur","Selepas beri 7 jalur kepada Aina, Suku masih ada 3 ikat dan 5 jalur longgar. Berapa jumlah baki reben?","Tiga ikat ada 30 jalur. Tambah 5 jalur longgar: 30 + 5 = 35 jalur.",V("places",[35],"🎀")),
  ],
  "cerita-tambah-tolak":[
    C("datang","🧸","Ada 3 boneka di pentas. Dua datang. Tambah atau tolak?","Tambah. Gabungkan boneka yang sudah ada dengan boneka yang datang.",V("join",[3,2],"🧸")),
    C("pergi","🧸","Ada 5 boneka. Dua keluar dari pentas. Tambah atau tolak?","Tolak. Kira boneka yang masih ada di pentas.",V("remove",[5,2],"🧸")),
    C("penerima","Aina menerima","Aina ada 3 boneka. Adam beri 2 kepadanya. Bilangan siapa bertambah?","Aina. Dia yang menerima dua boneka lagi.",V("join",[3,2],"🧸")),
    C("pemberi","Adam memberi","Adam ada 5 boneka. Dia beri 2 kepada Aina. Bilangan siapa berkurang?","Adam. Dua boneka keluar daripada kumpulannya.",V("remove",[5,2],"🧸")),
    C("cerita-sendiri","5 − 2","Cuba sebut cerita sendiri untuk 5 tolak 2.","Contoh: Ada 5 boneka. Dua keluar. Berapa yang tinggal?",V("remove",[5,2],"🧸")),
  ],
  "selesaikan":[
    C("faham","📚","Ada 25 buku. Sembilan dihantar. Apakah yang soalan mahu kita cari?","Cari buku yang masih ada, bukan bilangan buku yang dihantar.",V("equation-prompt",[25,"−",9])),
    C("pilih","25 dan 9","Ada 25 buku di stor. Sembilan dihantar keluar. Tambah atau tolak untuk cari baki?","Tolak 9 daripada 25.",V("equation-prompt",[25,"−",9])),
    C("kira","25 − 9","Untuk 25 tolak 9, undur 5 langkah dari 25 ke 20. Berapa langkah lagi untuk cukup 9?","Undur 4 lagi. Lima dan empat ialah sembilan lompatan. Kita sampai di 16.",L(25,20,16)),
    C("semak","16 dan 9","Stor ada 25 buku. Aina hantar 9. Bagaimana guna tambah untuk semak baki 16?","Tambah 16 buku yang tinggal dan 9 buku yang dihantar. Kita dapat semula 25.",E(16,"+",9,25)),
  ],
  "tambah-berulang":[
    C("setiap-pek","Pelekat bintang","Lihat tiga pek ini. Berapa pelekat bintang dalam setiap pek?","Dua pelekat dalam setiap pek. Ketiga-tiga pek sama banyak.",V("groups",[2,2,2],"⭐"),V("memory-count",[2,2,2],"⭐")),
    C("lompatan","2 · 4 · ?","Setiap pek berisi 2 pelekat. Bilang ikut dua: 2, 4, kemudian berapa?","Enam. Setiap pek menambah dua lagi pelekat.",L(0,2,4,6)),
    C("tulis","3 pek · 2 setiap pek","Bagaimana tulis ayat tambah bagi ketiga-tiga pek?","2 tambah 2 tambah 2 sama dengan 6. Tulis 2 sekali bagi setiap pek.",V("repeat",["+",2,2,2])),
    C("sama","⭐","Bolehkah kita tulis nombor yang sama jika isi pek tidak sama?","Tidak. Lihat bilangan pelekat di setiap pek dahulu.",V("groups",[2,3],"⭐")),
  ],
  "tolak-berturut":[
    C("mula","🧁","Bilang kek cawan di atas dulang. Berapa semuanya sebelum Suku ambil?","Ada enam kek cawan di atas dulang.",V("start",[6],"🧁"),V("memory-count",[6],"🧁")),
    C("pertama","6 − 2","Selepas ambil dua untuk piring pertama, berapa di atas dulang?","Tinggal empat kek cawan di atas dulang.",V("remove",[6,2],"🧁")),
    C("sama","🧁","Suku isi tiga piring. Setiap kali dia ambil bilangan yang sama. Berapa kek cawan di setiap piring?","Suku ambil dua kek cawan bagi setiap piring.",V("groups",[2,2,2],"🧁"),V("memory-count",[2,2,2],"🧁")),
    C("langkah","6 → 4 → 2 → ?","Tinggal 2 kek cawan di dulang. Suku ambil kedua-duanya. Berapa yang tinggal?","Sifar. Dulang sudah kosong.",L(6,4,2,0)),
    C("kiraan","6 − 2 − 2 − 2","Suku ambil 2 kek cawan setiap giliran. Lihat ayat tolak. Berapa kali dia mengambil kek?","Tiga kali. Setiap kali, Suku mengambil dua kek.",V("repeat",["−",6,2,2,2])),
  ],
};
