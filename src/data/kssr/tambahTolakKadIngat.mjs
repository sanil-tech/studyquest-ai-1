/* One idea per card; a cue is intentionally not a worked answer. */
const V=(kind,values,icon)=>({kind,values,icon});
const C=(id,cue,front,back,visual)=>({id,cue,front,back,visual});
const E=(a,op,b,r)=>V("equation",[a,op,b,r]);
const L=(...n)=>V("line",n);
export const ADD_SUB_MEMORY_CARDS={
  "kenali-tambah":[
    C("tambah","＋","Apakah nama tanda ini?","Tanda tambah. Satukan dua kumpulan untuk mencari jumlah.",V("join",[2,3],"🍓")),
    C("sama","＝","Apakah maksud tanda ini?","Nilai di sebelah kiri sama dengan nilai di sebelah kanan.",V("balance",[2,3,5],"🍓")),
    C("sambung","🍓 + 🍓","Ada 3 strawberi. Tambah 2 lagi. Bagaimana sambung bilang?","Mula daripada 3. Sebut 4 dan 5. Semuanya 5 strawberi.",V("join",[3,2],"🍓")),
    C("kedua-sisi","5 = 1 + 4","Adakah kedua-dua belah sama nilai?","Ya. 1 tambah 4 ialah 5. Kedua-dua belah bernilai 5.",V("balance-reverse",[1,4,5],"🍓")),
    C("sifar","4 + 0","Jika tiada strawberi ditambah, berapa yang ada?","Masih 4. Tambah sifar bermaksud tiada yang ditambah.",E(4,"+",0,4)),
  ],
  "tambah-cepat":[
    C("mula","6 + 4","Nombor manakah tempat mula dalam contoh ini?","Mula di 6. Jangan bilang tempat mula sebagai lompatan.",L(6)),
    C("arah","＋","Untuk tambah, ke arah mana kita lompat?","Maju ke nombor yang lebih besar.",L(6,7,8)),
    C("langkah","6 + 4","Berapa kali kita perlu melompat dari 6?","Empat kali: 7, 8, 9, 10.",L(6,7,8,9,10)),
    C("tiada-lompatan","6 + 0","Perlu lompat jika tambah sifar?","Tidak. Kekal di 6.",E(6,"+",0,6)),
    C("pasangan","7 + 3  ·  6 + 4","Adakah dua pasangan ini beri jumlah yang sama?","Ya. Kedua-duanya berjumlah 10.",V("balance-pairs",[7,3,6,4])),
  ],
  "tambah-mudah":[
    C("ikat","✏️","Berapa batang pensel dalam satu ikat puluh?","Sepuluh batang. Satu ikat puluh bernilai 10.",V("places",[10],"✏️")),
    C("baca","24","Dua ikat dan empat batang longgar ialah berapa batang?","24 batang. Bilang 10, 20, kemudian 21, 22, 23, 24.",V("places",[24],"✏️")),
    C("sa","✏️","Pada kad pensel, apakah yang masuk ruang Sa?","Pensel yang longgar. Bilang satu demi satu.",V("places",[13],"✏️")),
    C("gabung-sa","4 + 3","Pensel yang longgar disatukan. Ada berapa batang longgar?","Tujuh batang. Belum cukup untuk membentuk satu ikat.",V("join",[4,3],"✏️")),
    C("gabung-ikat","2 ikat + 1 ikat","Berapa ikat? Berapa batang dalam ikat itu?","Tiga ikat. Semuanya 30 batang dalam ikat.",V("places",[30],"✏️")),
    C("jumlah","30 + 7","Berapa semuanya apabila ikat dan yang longgar dikira?","37 batang pensel: 30 dalam ikat dan 7 batang longgar.",V("places",[37],"✏️")),
  ],
  "tambah-lagi":[
    C("penuh","🌰","Berapa biji benih mengisi satu paket puluh?","Sepuluh biji mengisi satu paket puluh.",V("places",[10],"🌰")),
    C("lebih-sepuluh","15 biji","Isi satu paket dengan 10 biji. Berapa biji di luar?","Lima biji di luar. Sepuluh lagi ada dalam paket.",V("trade",[15],"🌰")),
    C("kekal","🌰","Adakah jumlah benih berubah apabila 10 biji dimasukkan ke dalam paket?","Tidak. Bilangan benih sama. Kita hanya ubah cara menyusunnya.",V("trade",[10],"🌰")),
    C("paket-baharu","2 paket + 1 paket","Ada dua paket penuh. Kita isi satu paket baharu. Berapa paket penuh sekarang?","Tiga paket, iaitu 30 biji benih di dalam paket.",V("places",[30],"🌰")),
    C("jumlah","27 + 8","Jika 27 benih ditambah 8, berapa jumlah selepas mengisi paket baharu?","35 biji: tiga paket dan lima biji di luar.",V("places",[35],"🌰")),
  ],
  "kenali-tolak":[
    C("tolak","−","Apakah nama tanda ini?","Tanda tolak. Dalam contoh bekal, ada biskut yang diambil.",V("remove",[7,3],"🍪")),
    C("mula","7 − 3","Berapa biskut sebelum Adam mengambilnya?","Ada tujuh biskut sebelum diambil.",V("start",[7],"🍪")),
    C("baki","🍪","Apakah maksud baki?","Baki ialah yang masih tinggal. Selepas 3 diambil, masih ada 4 daripada 7 biskut.",V("remove",[7,3],"🍪")),
    C("beza","6 dan 2","Bagaimana cari beza dua kumpulan biskut?","Padankan satu dengan satu. Empat biskut tidak berpasangan, jadi bezanya empat.",V("compare",[6,2],"🍪")),
    C("sifar","5 − 0","Berapa biskut tinggal jika tiada yang diambil?","Lima biskut masih ada. Tolak sifar tidak mengubah bilangan.",E(5,"−",0,5)),
  ],
  "tolak-cepat":[
    C("mula","13 − 5","Di nombor manakah kita mula?","Mula di 13. Belum ada lompatan di tempat mula.",L(13)),
    C("arah","−","Ke arah mana penanda bergerak untuk menolak?","Undur ke nombor yang lebih kecil.",L(13,12,11)),
    C("lompatan","13 − 5","Di manakah kita berhenti selepas 5 lompatan ke belakang?","Di 8. Singgah di 12, 11, 10, 9 dan 8.",L(13,12,11,10,9,8)),
    C("sifar","10 − 0","Jika tolak sifar, penanda berhenti di mana?","Kekal di 10. Tiada lompatan.",E(10,"−",0,10)),
    C("semak","13 − 5 = 8","Bagaimana semak dengan tambah?","Tambah 8 dan 5. Jika dapat 13, jawapan itu betul.",E(8,"+",5,13)),
  ],
  "tolak-mudah":[
    C("sa","46 − 23","Apa yang diambil dahulu daripada 46 batang pensel?","Ambil tiga daripada enam pensel longgar. Tinggal tiga batang longgar.",V("remove",[6,3],"✏️")),
    C("cukup","✏️","Enam batang longgar cukup untuk ambil tiga. Perlu buka ikat?","Tidak. Ambil terus daripada pensel longgar.",V("remove",[6,3],"✏️")),
    C("ikat","4 ikat − 2 ikat","Berapa ikat yang tinggal selepas dua ikat diambil?","Tinggal dua ikat, bersamaan 20 batang pensel.",V("places",[20],"✏️")),
    C("baki","20 + 3","Dua ikat dan tiga pensel longgar masih ada. Berapa baki?","Bakinya 23 batang.",V("places",[23],"✏️")),
  ],
  "tolak-lagi":[
    C("cukup","2 jalur · perlu 7","Ada dua jalur longgar. Cukup untuk ambil tujuh?","Tidak. Buka satu ikat dahulu.",V("regroup",[42],"🎀")),
    C("buka","🎀","Berapa jalur reben keluar apabila satu ikat dibuka?","Sepuluh jalur. Campur dua yang sudah longgar untuk mendapat 12.",V("regroup",[42],"🎀")),
    C("kekal","42","Adakah jumlahnya berubah selepas satu ikat dibuka?","Tidak. Masih 42 jalur: tiga ikat dan dua belas jalur longgar.",V("regroup",[42],"🎀")),
    C("ambil","12 − 7","Dua belas jalur longgar. Ambil tujuh. Berapa jalur longgar tinggal?","Lima jalur longgar.",V("remove",[12,7],"🎀")),
    C("gabung","3 ikat · 5 jalur","Berapa jalur reben masih ada?","Baki 35 jalur reben: 30 dalam ikat dan 5 di luar.",V("places",[35],"🎀")),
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
    C("pilih","25 dan 9","Buku dihantar keluar. Pilih tambah atau tolak untuk mencari baki.","Tolak 9 daripada 25.",V("equation-prompt",[25,"−",9])),
    C("kira","25 − 9","Undur 5 dahulu untuk sampai di 20. Berapa langkah lagi?","Undur 4 lagi. Lima dan empat ialah sembilan lompatan. Kita sampai di 16.",L(25,20,16)),
    C("semak","16 dan 9","Bagaimana kita tahu 16 ialah baki yang betul?","Tambah 16 buku yang tinggal dan 9 buku yang dihantar. Kita dapat semula 25.",E(16,"+",9,25)),
  ],
  "tambah-berulang":[
    C("setiap-pek","⭐","Dalam contoh tadi, berapa pelekat di dalam setiap pek?","Dua pelekat di setiap pek. Isi setiap pek sama banyak.",V("groups",[2,2,2],"🌟")),
    C("lompatan","2 · 4 · ?","Bilang sambil tuang satu pek demi satu. Apa selepas 2 dan 4?","Enam. Setiap pek menambah dua lagi pelekat.",L(0,2,4,6)),
    C("tulis","3 pek · 2 setiap pek","Bagaimana tulis ayat tambah bagi ketiga-tiga pek?","2 tambah 2 tambah 2 sama dengan 6. Tulis 2 sekali bagi setiap pek.",V("repeat",["+",2,2,2])),
    C("sama","⭐","Bolehkah kita tulis nombor yang sama jika isi pek tidak sama?","Tidak. Lihat bilangan pelekat di setiap pek dahulu.",V("groups",[2,3],"🌟")),
  ],
  "tolak-berturut":[
    C("mula","🧁","Berapakah bilangan kek cawan sebelum diambil?","Ada enam kek cawan di atas dulang.",V("start",[6],"🧁")),
    C("pertama","6 − 2","Selepas ambil dua untuk piring pertama, berapa di atas dulang?","Tinggal empat kek cawan di atas dulang.",V("remove",[6,2],"🧁")),
    C("sama","🧁","Apakah yang sama setiap kali Suku mengisi piring?","Suku ambil dua kek cawan bagi setiap piring.",V("groups",[2,2,2],"🧁")),
    C("langkah","6 → 4 → 2 → ?","Berapa yang tinggal selepas dua kek terakhir diambil?","Sifar. Dulang sudah kosong.",L(6,4,2,0)),
    C("kiraan","6 − 2 − 2 − 2","Berapa kali Suku mengambil kek?","Tiga kali. Setiap kali, Suku mengambil dua kek.",V("repeat",["−",6,2,2,2])),
  ],
};
