// Authoring packet for the six successor missions. Existing instructions, answers,
// scripts and artwork remain in the authoring catalogue; this file records semantic intent.
const pairs={
 "kenali-panjang":["Banding dari pangkal yang sama; jika titik mula berbeza, hujung yang jauh belum tentu menunjukkan objek lebih panjang.","Hujung paling jauh bermaksud paling panjang walaupun pangkal tidak sebaris.","Pondok dan papan tanda","Pilih reben untuk papan tanda","Rapatkan dua hujung kiri, kemudian banding hujung kanan; banding tinggi dari tanah dan jarak dari satu asal.","Pilih reben biru dan jelaskan mengapa hujungnya sampai lebih jauh.","Dua reben longgar","Reben biru terpasang"],
 "ukur-panjang":["Klip sama saiz memberi ukuran setara; mula di hujung, rapat dan jangan tindih.","Lebih banyak klip kecil sentiasa bermaksud lebih panjang.","Pondok dan dua blok jambatan","Pilih jalur yang merentangi jambatan","Letak klip seunit, banding ukuran selepas kedua-dua jalur siap.","Lima klip mengatasi empat kerana semua klip sama saiz.","Dua jalur di sisi blok","Jalur biru merentangi blok"],
 "kenali-jisim":["Banding jisim dengan penimbang. Piring turun memegang yang lebih berat; aras sama menunjukkan jisim sama.","Objek besar semestinya lebih berat.","Pondok dan bakul buah","Cari buah yang ringan untuk dibawa","Periksa piring kosong, letakkan betik dan mangga, lihat piring yang turun.","Pilih mangga berdasarkan kedudukan piring, bukan saiz.","Bakul kosong","Mangga di bakul, betik masih di meja"],
 "kenali-cecair":["Paras boleh dibanding apabila bentuk dan saiz bekas sama; gunakan tanda kosong, suku, setengah dan penuh.","Bekas yang lebih tinggi semestinya mengandungi lebih air.","Pondok rehat dan empat jag seiras","Cari jag kosong, kemudian isi setengah","Periksa paras, pilih Jag A, pilih tanda setengah dan banding dengan Jag C.","Jag A dan Jag C sama paras dalam jag seiras.","Jag A kosong","Jag A setengah, jag lain tidak berubah"],
 "sukat-cecair":["Bekas berbeza bentuk tidak boleh dibanding melalui paras; isi cawan yang sama hingga tanda yang sama setiap kali.","Bekas tinggi ada lebih banyak air, atau bilangan cawan berbeza saiz setara.","Pondok dan pokok","Pilih bekas yang mempunyai lebih banyak air","Isi dan tuang satu cawan pada satu masa hingga bekas kosong, lalu banding catatan.","Bekas B 6 cawan, berbanding Bekas A 4 cawan yang sama.","Dua bekas berisi; pokok belum disiram","Bekas dan cawan kosong; pokok sudah disiram"],
 "selesaikan-sukatan":["Makna bilangan bergantung pada unit sejenis, dan jawapan mesti memenuhi tujuan setiap ukuran.","Yang paling besar sentiasa pilihan yang betul.","Pondok dengan tiang, beg dan jag","Siapkan pondok dengan tali yang muat, beg ringan dan jag yang cukup","Ukur jarak, timbang beg, padankan isi padu air dengan keperluan pokok.","Tali A 5 klip, Beg D 3 kiub, Jag B 4 cawan; keputusan dipaparkan semula.","Tali, beg dan jag belum dipilih","Tali biru terpasang, beg hijau terpilih, pokok disiram"],
};
const local="/studyquest-draft/sukatan/", media="https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/";
const assets={
 "kenali-panjang":[media+"d4dccc42aa561908cc6041eaa641ee7b_generated_08c40c6e.jpg",media+"2bfcec3a6b439d81411b20cacbbe8ae3_generated_4b83df61.jpg"],
 "ukur-panjang":[media+"d71182fd82b1f37edc42abbeaacd0785_generated_f2afbf6a.jpg",media+"472b03b35be7412be828eea309802fa2_generated_bdf7443d.jpg"],
 "kenali-jisim":[media+"acdeade70b8e4b8f57257e52e6750737_generated_c9724509.jpg",media+"090842a996bf36453f547e6073509617_generated_b1b7471b.jpg"],
 ...Object.fromEntries(Object.entries({"kenali-cecair":"air-di-pondok-rehat","sukat-cecair":"air-untuk-pokok","selesaikan-sukatan":"siapkan-pondok"}).map(([id,name])=>[id,[local+name+"-misi.webp",local+name+"-misi-berjaya.webp"]]))
};
const split=x=>x.split(" ").map(kind=>({kind}));
const bank={
 "kenali-panjang":split("greatest least greatest equal-length least greatest least same-start greatest height-vocab"),
 "ukur-panjang":split("single-count greatest close-placement greatest equal-length greatest length-different-unit close-gap delta match-span"),
 "kenali-jisim":[...split("lighter-pan same-mass heavier-pan low-pan mass-tool"),{kind:"heavier-pan",genericStone:true},...split("right-lighter empty-level mass-not-size lighter-pan")],
 "kenali-cecair":split("none quarter full half equal-volume least different-vessels water-added water-present greatest"),
 "sukat-cecair":[...split("single-count greatest volume-tool full equal-volume delta volume-different-unit least-letter pour-more"),{kind:"volume-exact",amount:5}],
 "selesaikan-sukatan":[...split("fit least remaining sum least delta equal-record total-volume-match"),{kind:"length-different-unit",remedy:true},{kind:"tools-match"}],
};
const text=(initial,during,end)=>({initial,during,end});
export const kenaliJisimCurrentCards=Object.freeze({
 "teroka-0":text("Betik dan mangga di meja pondok.","Tanya buah mana lebih ringan; saiz sahaja tidak mencukupi.","Kenalkan penimbang tanpa memilih buah."),
 "teroka-1":text("Dua piring kosong sama tinggi.","Letakkan betik di kiri dan mangga di kanan.","Kedua-dua buah berada pada penimbang; perhatikan kedudukan piring tanpa menyebut jawapan."),
 "teroka-2":text("Betik dan mangga sudah ditimbang.","Bandingkan piring turun dan naik; jelaskan maksud berat dan ringan.","Murid simpan jawapan pilihan buah hingga Cuba."),
 "teroka-3":text("Kotak merah dan hijau diletak satu pada setiap piring.","Sentuh Semak kedudukan piring selepas memerhati.","Selepas semakan, dua piring sama tinggi menunjukkan dua kotak sama berat."),
 "cuba-0":text("Dua piring kosong; betik dan mangga belum diletak.","Letakkan betik kemudian mangga; selepas satu buah diletak, jangan ulang pilihannya pada langkah penempatan berikutnya.","Selepas pilihan betul sahaja, nyatakan mangga lebih ringan."),
 "cuba-1":text("Dua piring kosong; kotak merah dan hijau belum diletak.","Letakkan kotak merah kemudian hijau; kotak merah kekal pada piring tetapi tidak ditawar semula.","Piring sama tinggi, dua kotak sama berat."),
});
const explore={
 "kenali-panjang":[["Pangkal tidak sebaris","Sentuh Rapatkan reben","Kedua-dua pangkal pada garisan yang sama"],["Pangkal sebaris","Lihat hujung kanan","Hujung reben biru sampai lebih jauh"],["Pokok di aras tanah yang sama","Lihat puncak kedua-dua pokok","Kelapa lebih tinggi"],["Pondok sebagai titik asal","Banding dua laluan","Bakul A lebih dekat"]],
 "ukur-panjang":[["Jalur kosong","Susun klip sama saiz dari kiri","Empat klip menutup jalur"],["Dua jalur","Banding selepas klip disusun","4 klip dan 5 klip"],["Tiga kaedah tubuh","Teroka jejak jengkal, langkah dan depa","Tiga rentang dikenal pasti"],["Meja yang sama","Banding saiz jengkal","5 kecil × 20 dan 4 besar × 25 meliputi panjang yang sama"]],
 "kenali-jisim":[0,1,2,3].map(i=>Object.values(kenaliJisimCurrentCards["teroka-"+i])),
 "kenali-cecair":[["Empat bekas seiras","Baca paras setiap bekas","Paras kosong, suku, setengah dan penuh dikenal pasti"],["Jag B ialah satu daripada empat aras","Perhatikan satu bahagian","Jag B berisi suku"],["Jag C ialah dua daripada empat aras","Perhatikan dua bahagian","Jag C berisi setengah"],["Jag D pada tanda penuh","Banding empat jag seiras","Jag D paling banyak dan Jag B paling sedikit antara jag berisi"]],
 "sukat-cecair":[["Bekas A dan jag terima kosong","Isi satu cawan dan tuang","Satu daripada empat cawan direkod"],["Bekas B dan jag terima kosong","Isi cawan sama hingga tanda sama","Satu daripada enam cawan direkod"],["Dua bekas disukat","Banding 4 dengan 6 cawan","Bekas B lebih banyak"],["Tiga kumpulan susu","Banding 3, 4, 2 cawan","Coklat paling banyak, susu segar paling sedikit"]],
 "selesaikan-sukatan":[["Dua tiang dan tiga tali","Banding ukuran jarak dengan tali","Tali B sepadan contoh enam klip"],["Dua beg","Banding kiraan kiub sama jisim","Beg A lebih ringan untuk contoh ini"],["Tiga jag","Banding cawan dengan keperluan","Jag C tepat tiga cawan dalam contoh"],["Enam cawan","Ambil dua","Baki empat cawan"]],
};
const practice={
 "kenali-panjang":[["Reben belum sebaris","Sentuh dua hujung kiri, kemudian jawab","Hanya banding selepas pangkal dijajarkan"],["Pilih dengan satu asal pondok","Banding laluan, bukan kedudukan gambar","Bakul A lebih jauh"]],
 "ukur-panjang":[["Tiada klip","Letak klip 1–4 mengikut turutan","Jalur kuning ditutup tepat empat klip"],["Kedua-dua jalur kosong","Tambah unit satu demi satu; sahkan setiap hujung","4 klip dan 6 klip; jalur hijau lebih panjang"]],
 "kenali-jisim":[0,1].map(i=>Object.values(kenaliJisimCurrentCards["cuba-"+i])),
 "kenali-cecair":[["Jag A kosong","Sentuh Jag A, kemudian tanda setengah","Jag A mencapai tanda setengah"],["Bekas pada paras lain","Pilih bekas pada paras diminta","Botol C memenuhi paras diminta"]],
 "sukat-cecair":[["Bekas A berisi, jag terima kosong","Tuang 4 cawan, sahkan kosong","Bekas A kosong selepas cawan keempat"],["Rekod dua jag belum ditunjukkan","Sukat jag merah dan jag kuning sebelum banding","Jag merah 5, jag kuning 3; merah lebih banyak"]],
 "selesaikan-sukatan":[["Belum ukur dua tiang","Ukur; rekod 5 klip; pilih tali","Tali A muat"],["Rekod dua beg belum ditunjukkan","Timbang beg C dan D dahulu","Beg D lebih ringan"],["Tiga jag","Padankan dengan empat cawan tepat","Jag B mencukupi"]],
};
const state=(initial,during,end,extra={})=>({
 initial,during,end,action:during,reveal:"Paparkan maklum balas hanya selepas tindakan yang disahkan; Teroka menjelaskan tanpa membuka respons pengukuhan.",
 wrong:"Langkah atau pilihan salah tidak menambah, tidak mendedah jawapan dan memberi petunjuk.",reset:"Ulang kembali ke keadaan mula kad.",...extra});
export function bab6GroupSpec(draft){
 const id=draft.id, m=pairs[id];if(!m)return null;
 const [why,misconception,setting,motive,pupilAction,success,before,after]=m;
 const [opening,ending]=assets[id], op=id+":opening";
 const cards={sapaan:state("Misi belum bermula","Teruskan Misi","Misi dibuka"),misi:state(before,pupilAction,"Tugas difahami; keputusan belum ditunjukkan")};
 for(const [i,entry] of explore[id].entries())cards["teroka-"+i]=state(...entry);
 for(const [i,entry] of practice[id].entries())cards["cuba-"+i]=state(...entry);
 draft.ingat.forEach((c,i)=>{cards["ingat-"+i]=state(c.front,"Buka kad Ingat",c.back,{reveal:"Belakang kad tersembunyi hingga murid membuka kad."});});
 [...draft.core,...draft.bonus].forEach((q,i)=>{
  cards[(i<5?"teras-":"bonus-")+(i%5+1)]=state("Rajah soalan ditunjukkan tanpa menanda jawapan",q.ask,"Tunjuk penerangan selepas betul",{rule:bank[id][i]});
 });
 cards["misi-berjaya"]=state("Semua Pengukuhan selesai",success,after,{reveal:"Paparkan pasangan penutup hanya selepas misi selesai."});
 return {scope:"po-preview-successor",skill:draft.objective,why,misconception,setting,motive,pupilAction,success,camera:"Kekalkan watak, lokasi, komposisi meja/pondok dan prop dalam kedua-dua gambar. Rajah pengajaran berasingan.",rendererVersion:"sukatan-v1",
  curriculum:{reference:"Buku Teks Matematik Tahun 1 SK KSSR Jilid 2; DSKP hlm. "+draft.reference.dskpPage,pages:draft.reference.textbookPages,sp:draft.sp,status:"verified"},
  art:{opening:{assetId:op,url:opening,reference:"pasangan-draf-sedia-ada",state:before},ending:{assetId:id+":ending",url:ending,reference:op,state:after}},
  props:{openingScene:setting,closingScene:setting},
  renderCases:["story-pair","diagram-counts","wrong-retry","reset","no-early-reveal","quiz-and-bonus","asset-fallback"],cards};
}
