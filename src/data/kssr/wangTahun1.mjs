// Draf guru: foto mata wang menggunakan sumber Bank Negara Malaysia.
const q=(ask,show,choices,answer,hint,why)=>({ask,show,choices,answer,hint,why});
const frame=(say,...groups)=>({say,groups});
const labelled=(say,labels,...groups)=>({say,groups,labels});
const catat=(ask,field,choices,answer,hint,why,entries={})=>({
 ...q(ask,[],choices,answer,hint,why), ledger:{field,entries}
});
export const WANG_STOPS=["Misi","Teroka","Cuba","Ingat","Pengukuhan"];
export const WANG_SOURCES=[
 ["Dokumen Penjajaran KSSR Edisi 3 · Wang Tahun 1","https://ecentral.my/wp-content/uploads/2024/09/DOKUMEN-PENJAJARAN_KSSR-MATEMATIK-TAHAP-1_EDISI-3-compressed.pdf#page=13"],
 ["Bank Negara Malaysia · Duit syiling semasa","https://www.bnm.gov.my/en/our-roles/banknotes-coins/current-coin-series-2012-present/"],
 ["Bank Negara Malaysia · Wang kertas semasa","https://www.bnm.gov.my/our-roles/banknotes-coins/current-banknote-series-2012-present/"]
];
const S=(...v)=>v.map(n=>n+" sen");
const R=(...v)=>v.map(n=>"RM"+n);
const total=(items,unit)=>items.reduce((sum,x)=>sum+Number(x.replace(/RM| sen/g,"")),0)+(unit==="sen"?" sen":"");
const count=(items,unit,opts)=>{const value=total(items,unit);const answer=unit==="sen"?value:"RM"+value;return q("Berapa nilai wang ini?",[items],opts,answer,"Baca nilai setiap keping. Kemudian, tambah.",items.join(" + ")+" = "+answer+".");};
const trade=(from,y,z,unit)=>{
 const left=total(from,unit)===total(y,unit), right=total(from,unit)===total(z,unit);
 if(left===right) throw new Error("Tukaran perlukan satu kumpulan sama nilai.");
 return {...q("Kumpulan manakah sama nilai dengan Wang asal?",[from,y,z],["Kumpulan A","Kumpulan B"],left?"Kumpulan A":"Kumpulan B",
  "Kira Wang asal. Bandingkan jumlahnya dengan Kumpulan A dan Kumpulan B.",
  "Jumlah "+(left?"Kumpulan A":"Kumpulan B")+" sama dengan Wang asal."), type:"wang-exchange",labels:["Wang asal","Kumpulan A","Kumpulan B"]};
};
const op=(ask,items,opts,answer,hint,why)=>q(ask,[items],opts,answer,hint,why);
const grouped=(ask,groups,labels,opts,answer,hint,why)=>({...q(ask,groups,opts,answer,hint,why),labels});
export const WANG_MISSIONS=[
{
 id:"kenali-wang",title:"Kenali Wang",sp:"3.1.1",scene:"Asingkan wang",item:"Kedai buku",openingArt:"school-bookshop",closingArt:"school-bookshop-sorted",
 story:"Aina hendak membeli buku dan pensel. Di kaunter, duit syiling dan wang kertas bercampur.",
 challenge:"Jom bantu mak cik! Yang mana duit syiling? Yang mana wang kertas?",
 result:"Aina dan mak cik sudah mengasingkan wang. Duit syiling di satu tempat. Wang kertas di tempat lain.",
 skill:"Kamu boleh bezakan duit syiling dan wang kertas. Baca sen pada syiling dan tanda RM pada wang kertas ini.",
 open:[...S(5,10,20,50),...R(1,5,10)],end:S(5,10,20,50),endExtra:R(1,5,10),
 teach:[
 frame("Ini duit syiling. Lihat nombornya: lima, sepuluh, dua puluh dan lima puluh sen.",S(5,10,20,50)),
 frame("Ini wang kertas. RM dibaca ringgit. Ini satu, lima dan sepuluh ringgit.",R(1,5,10)),
 frame("Kedua-duanya ada nombor 5. Satu ialah lima sen. Satu lagi ialah lima ringgit. Lihat tanda RM atau perkataan sen.",S(5),R(5))],
 practice:q("Sentuh nilai duit syiling ini.",[S(20)],["20 sen","RM10","10 sen"],"20 sen","Cari nombor 20 dan perkataan sen.","Ini duit syiling dua puluh sen."),
 cards:[
 ["Bagaimana rupa duit syiling?","Duit syiling kita bulat. Baca nombor dan perkataan sen.",S(5,10,20,50)],
 ["Sebut nilai dua syiling ini.","Lima sen dan sepuluh sen.",S(5,10),{promptGroups:[S(5,10)]}],
 ["Sebut nilai dua syiling ini.","Dua puluh sen dan lima puluh sen.",S(20,50),{promptGroups:[S(20,50)]}],
 ["Bagaimana rupa wang kertas?","Wang kertas berbentuk segi empat tepat. Cari tanda RM dan nombor.",R(1,5,10)],
 ["Sebut nilai wang kertas ini.","Satu ringgit, lima ringgit dan sepuluh ringgit.",R(1,5,10),{promptGroups:[R(1,5,10)]}],
 ["Adakah kedua-duanya sama nilai?","Tidak. Ini lima sen, tetapi yang satu lagi lima ringgit.",[...S(5),...R(5)],{promptGroups:[S(5),R(5)],groups:[S(5),R(5)]}]
 ],
 core:[
 q("Apakah nilai wang ini?",[S(5)],["5 sen","50 sen","RM5"],"5 sen","Baca nombor 5 dan perkataan sen.","Ini 5 sen."),
 q("Apakah nilai wang ini?",[R(1)],["RM5","RM1","5 sen"],"RM1","RM dibaca ringgit. Cari nombor 1.","Ini satu ringgit."),
 q("Ini duit syiling atau wang kertas?",[S(50)],["Wang kertas","Duit syiling"],"Duit syiling","Cari perkataan SEN pada duit.","Ini duit syiling 50 sen."),
 q("Apakah nilai wang ini?",[R(10)],["10 sen","RM1","RM10"],"RM10","Baca tanda RM dan nombor 10.","Ini sepuluh ringgit."),
 q("Mana satu wang kertas?",[S(10),R(5)],["A","B"],"B","Cari wang yang ada tanda RM.","Wang B ialah wang kertas RM5.")],
 bonus:[
 q("Apakah nilai wang ini?",[S(10)],["RM10","10 sen","20 sen"],"10 sen","Baca nombor dan lihat tanda RM atau perkataan sen.","Ini sepuluh sen."),
 q("Mana satu duit syiling?",[R(1),S(5)],["A","B"],"B","Cari wang bulat yang ada perkataan sen.","Wang B ialah duit syiling 5 sen."),
 q("Mana satu bernilai RM5?",[S(5),R(5),R(10)],["A","B","C"],"B","Cari tanda RM bersama nombor 5.","Wang B ialah RM5."),
 q("Apakah maksud RM?",[R(10)],["Sen","Ringgit"],"Ringgit","Cari tanda RM pada wang kertas.","RM dibaca ringgit."),
 q("Adakah 5 sen sama nilai dengan RM5?",[S(5),R(5)],["Ya","Tidak"],"Tidak","Bandingkan perkataan sen dengan tanda RM.","Lima sen dan lima ringgit berlainan nilai.")]
},{
 id:"nilai-wang",title:"Nilai Wang",sp:"3.1.2",scene:"Sediakan wang yang cukup",item:"Pemadam dan buku nota",
 story:"Aina hendak membeli pemadam berharga 40 sen. Adam pula mahu membeli buku nota berharga RM6. Mereka perlu sediakan wang yang cukup.",
 challenge:"Bantu Aina kumpulkan 40 sen. Kemudian, bantu Adam kumpulkan RM6.",
 result:"Aina menunjukkan dua syiling 20 sen. Adam menunjukkan sekeping RM5 dan sekeping RM1. Wang mereka cukup untuk membayar.",
 skill:"Kamu boleh menunjukkan nilai dengan beberapa keping wang. Kira sen dan ringgit secara berasingan.",
 open:[...S(10,20,20,50),...R(1,5,10)],end:S(20,20),endExtra:R(5,1),
 teach:[
 frame("Mulakan dengan satu syiling dua puluh sen.",S(20)),
 frame("Tambah satu lagi syiling dua puluh sen. Jumlahnya empat puluh sen.",S(20,20)),
 frame("Sekarang kira ringgit. Lima ringgit dan satu ringgit menjadi enam ringgit.",R(5,1)),
 {...frame("Dua syiling lima puluh sen berjumlah seratus sen. Seratus sen sama nilai dengan satu ringgit.",S(50,50),R(1)),equal:true}],
 practice:count(S(20,20),"sen",["30 sen","40 sen","50 sen"]),
 cards:[["Berapakah jumlah dua syiling ini?","20 sen dan 20 sen ialah 40 sen.",S(20,20),{promptGroups:[S(20,20)]}],["Berapakah jumlah dua keping wang ini?","RM5 dan RM1 ialah RM6.",R(5,1),{promptGroups:[R(5,1)]}],["Berapakah jumlah dua syiling 50 sen?","Jumlahnya 100 sen. Seratus sen sama nilai dengan satu ringgit.",[...S(50,50),...R(1)],{promptGroups:[S(50,50)],equal:[S(50,50),R(1)]}],["Kira sen bersama ringgit?","Dalam misi ini, kira kumpulan sen dan kumpulan ringgit secara berasingan.",[...S(20),...R(1)]]],
 core:[count(S(10,5),"sen",["10 sen","15 sen","20 sen"]),count(S(20,10),"sen",["20 sen","40 sen","30 sen"]),count(R(1,1),"RM",["RM2","RM1","RM5"]),count(R(5,1,1),"RM",["RM6","RM8","RM7"]),count(S(50,50),"sen",["50 sen","100 sen","10 sen"])],
 bonus:[count(S(50,20),"sen",["70 sen","60 sen","80 sen"]),count(S(20,20,10),"sen",["30 sen","40 sen","50 sen"]),count(R(5,5),"RM",["RM5","RM10","RM1"]),count(R(1,1,1,1),"RM",["RM5","RM3","RM4"]),q("100 sen sama nilai dengan wang yang mana?",[S(50,50)],["RM10","RM5","RM1"],"RM1","Lima puluh sen dan lima puluh sen ialah seratus sen.","100 sen sama nilai dengan RM1.")]
},{
 id:"tukar-wang",title:"Tukar Wang",sp:"3.1.3",scene:"Kaunter tukar wang",item:"Dulang tukaran",
 story:"Adam ada satu syiling 20 sen. Dia mahu menukarnya dengan beberapa syiling kecil. Adam tidak mahu nilai wangnya berubah.",
 challenge:"Syiling manakah yang boleh Adam pilih supaya jumlahnya masih 20 sen?",
 result:"Adam dapat dua syiling 10 sen untuk satu syiling 20 sen. Bilangan keping berubah, tetapi nilainya sama.",
 skill:"Kamu boleh menukar wang tanpa mengubah jumlah nilainya.",
 open:S(20),end:S(10,10),
 teach:[frame("Adam bermula dengan satu syiling dua puluh sen.",S(20)),labelled("Dua syiling sepuluh sen juga berjumlah dua puluh sen.",["Sebelum","Selepas"],S(20),S(10,10)),labelled("Sekeping sepuluh ringgit boleh ditukar dengan dua keping lima ringgit.",["Sebelum","Selepas"],R(10),R(5,5)),
 labelled("Dua syiling lima puluh sen dan lima syiling dua puluh sen sama-sama berjumlah seratus sen.",["Sebelum","Selepas"],S(50,50),S(20,20,20,20,20))],
 practice:trade(S(20),S(5,10),S(10,10),"sen"),
 cards:[["Berapa keping 10 sen sama nilai dengan satu syiling 20 sen?","Dua keping. Satu syiling 20 sen sama nilai dengan dua syiling 10 sen.",[...S(20),...S(10,10)],{promptGroups:[S(20)],equal:[S(20),S(10,10)]}],["Berapa keping RM5 sama nilai dengan sekeping RM10?","Dua keping. Sekeping RM10 sama nilai dengan dua keping RM5.",[...R(10),...R(5,5)],{promptGroups:[R(10)],equal:[R(10),R(5,5)]}],["Berapa keping 5 sen sama nilai dengan satu syiling 10 sen?","Dua keping. Bilangan keping berubah, tetapi nilainya sama.",S(10,5,5),{promptGroups:[S(10)],equal:[S(10),S(5,5)]}],["Wang kertas manakah sama nilai dengan dua syiling 50 sen?","Sekeping RM1. Syiling boleh ditukar dengan wang kertas jika jumlah nilainya sama.",[...S(50,50),...R(1)],{promptGroups:[S(50,50)],equal:[S(50,50),R(1)]}]],
 core:[trade(S(10),S(5,5),S(5,10),"sen"),trade(S(50),S(20,20),S(20,20,10),"sen"),trade(R(5),R(1,1,1,1,1),R(1,1,1),"RM"),trade(R(10),R(5,1,1),R(5,5),"RM"),trade(S(20,20),S(20,10,10),S(20,20,10),"sen")],
 bonus:[trade(S(20),S(10,5,5),S(5,5,5),"sen"),trade(S(50,20),S(50,10),S(50,10,10),"sen"),trade(R(5,1,1),R(5,1),R(1,1,1,1,1,1,1),"RM"),trade(S(50,50),S(50,20,20,10),S(50,20,10),"sen"),trade(R(10),R(5,1,1,1,1,1),R(5,1,1,1,1),"RM")]
},{
 id:"dapat-dan-catat-wang",title:"Dapat Wang dan Catat Wang",sp:"3.2.1",scene:"Buku catatan Aina",item:"Buku catatan dan tabung",
 story:"Aina dapat RM5 sebagai hadiah. Dia guna RM1 untuk membeli penanda buku. Sekarang dia mahu tahu berapa yang boleh disimpan.",
 challenge:"Bantu Aina catat wang yang dia dapat dan wang yang dia belanja. Berapa wang yang tinggal?",
 result:"Aina catat RM5 masuk dan RM1 dibelanjakan. Kini dia tahu baki RM4 boleh disimpan.",
 skill:"Kamu boleh catat wang yang diterima, wang yang dibelanjakan dan baki.",
 open:R(5),end:R(1,1,1,1),
 teach:[
 frame("Aina dapat lima ringgit sebagai hadiah. Wang saku dan duit raya juga wang yang kita dapat.",R(5)),
 {...labelled("Aina terima lima ringgit. Catat lima ringgit di ruang Dapat.",["Hadiah"],R(5)),ledger:{entries:{dapat:"RM5"},field:"dapat"}},
 {...labelled("Aina bayar satu ringgit untuk penanda buku. Catat satu ringgit di ruang Belanja.",["Harga penanda buku"],R(1)),ledger:{entries:{dapat:"RM5",belanja:"RM1"},field:"belanja"}},
 {...labelled("Lima ringgit tolak satu ringgit ialah empat ringgit. Aina boleh simpan empat ringgit.",["Wang yang tinggal"],R(1,1,1,1)),ledger:{entries:{dapat:"RM5",belanja:"RM1",simpan:"RM4"},field:"simpan"}},
 frame("Jika wang tak cukup, beli barang yang diperlukan dahulu. Wang yang tinggal boleh disimpan.",R(1))
 ],
 practice:op("Aina membeli penanda buku RM1. Dia perlu catat RM1 di ruangan mana?",R(1),["Dapat","Belanja"],"Belanja","Apabila membeli, wang keluar.","RM1 ialah wang yang dibelanjakan."),
 cards:[["Aina terima hadiah RM5. Di ruang mana dia catat wang itu?","Catat RM5 di ruang Dapat. Wang itu masuk.",R(5),{ledgerFront:{},ledgerBack:{field:"dapat",entries:{dapat:"RM5"}}}],["Aina bayar RM1 untuk penanda buku. Di ruang mana dia catat bayaran itu?","Catat RM1 di ruang Belanja. Wang itu keluar.",R(1),{ledgerFront:{entries:{dapat:"RM5"}},ledgerBack:{field:"belanja",entries:{dapat:"RM5",belanja:"RM1"}}}],["Aina dapat RM5 dan belanja RM1. Berapa baki yang boleh Aina simpan?","RM5 tolak RM1 jadi RM4. RM4 ialah baki, iaitu wang yang tinggal. Aina simpan semua baki. Catat RM4 di ruang Simpan.",R(1,1,1,1),{ledgerFront:{entries:{dapat:"RM5",belanja:"RM1"}},ledgerBack:{field:"simpan",entries:{dapat:"RM5",belanja:"RM1",simpan:"RM4"}}}],["Dari mana Aina dapat wang?","Aina dapat wang daripada hadiah. Wang saku dan duit raya juga contoh wang yang kita dapat.",R(5)],["Apa dibeli dahulu?","Utamakan barang yang diperlukan. Simpan wang yang masih ada.",R(1)]],
 core:[
 op("Ibu beri Adam RM1. Catat di ruang mana?",R(1),["Belanja","Dapat"],"Dapat","Adam menerima wang.","Catat RM1 di ruang Dapat."),
 op("Adam bayar 50 sen untuk membeli pensel. Di ruang mana dia patut catat bayaran itu?",S(50),["Dapat","Belanja","Simpan"],"Belanja","Adam membayar kepada kedai.","50 sen dicatat sebagai belanja."),
 grouped("Aina terima 50 sen. Dia belanja 20 sen. Berapa baki?",[S(50),S(20)],["Dapat","Belanja"],["20 sen","30 sen","70 sen"],"30 sen","Wang digunakan, jadi tolak.", "50 sen − 20 sen = 30 sen."),
 op("Mula-mula buku catatan kosong. Adam terima RM5 dan tidak membeli apa-apa. Berapa yang boleh disimpan?",R(5),["RM5","RM1","RM0"],"RM5","Tiada wang dibelanjakan.","Adam boleh simpan semua RM5."),
 grouped("Aina dapat RM5 dan belanja RM1. Berapa baki?",[R(5),R(1)],["Dapat","Belanja"],["RM6","RM5","RM4"],"RM4","Tolak RM1 daripada RM5.","RM5 − RM1 = RM4.")],
 bonus:[
 op("Adam mendapat 20 sen sebagai hadiah. Wang itu datang daripada apa?",S(20),["Belanja","Hadiah"],"Hadiah","Lihat sebab Adam mendapat wang.","Hadiah ialah sumber wang Adam."),
 grouped("Ada 50 sen dalam tabung. Aina simpan lagi 10 sen. Berapa sekarang?",[S(50),S(10)],["Dalam tabung","Tambah simpanan"],["40 sen","60 sen","50 sen"],"60 sen","Wang simpanan bertambah.","50 sen + 10 sen = 60 sen."),
 grouped("Aina ada 20 sen. Dia guna 10 sen. Berapa baki?",[S(20),S(10)],["Wang yang ada","Belanja"],["30 sen","20 sen","10 sen"],"10 sen","Tolak wang yang digunakan.","20 sen − 10 sen = 10 sen."),
 grouped("Aina catat RM5 di ruang Dapat dan RM2 di ruang Belanja. Berapa baki?",[R(5),R(1,1)],["Dapat","Belanja"],["RM3","RM7","RM2"],"RM3","Tolak dua ringgit.","RM5 − RM2 = RM3."),
 q("Mana satu cara menyimpan wang untuk kemudian?",[S(20)],["Catat dan masukkan ke dalam tabung","Belanjakan semua wang"],"Catat dan masukkan ke dalam tabung","Cari cara yang meninggalkan wang untuk digunakan kelak.","Menyimpan membantu kamu menyediakan wang untuk kemudian.") ]
},{
 id:"selesaikan",title:"Selesaikan",sp:"3.2.1",scene:"Beli di kedai buku",item:"Pensel dan pemadam",
 story:"Adam hendak membeli pensel 50 sen dan pemadam 20 sen. Dia ada 80 sen. Cukupkah wang Adam untuk membeli kedua-duanya?",
 challenge:"Kira harga pensel dan pemadam. Selepas Adam bayar, berapa wang yang tinggal?",
 result:"Harga kedua-dua barang ialah 70 sen. Daripada 80 sen, Adam masih ada 10 sen.",
 skill:"Kamu boleh tambah harga barang dan tolak wang yang dibayar untuk mencari baki.",
 open:S(50,20,10),end:S(10),
 teach:[labelled("Pensel berharga lima puluh sen. Pemadam berharga dua puluh sen.",["Harga pensel","Harga pemadam"],S(50),S(20)),frame("Tambah kedua-dua harga. Lima puluh sen tambah dua puluh sen ialah tujuh puluh sen.",S(50,20)),labelled("Adam ada lapan puluh sen. Dia bayar tujuh puluh sen. Bakinya sepuluh sen.",["Wang yang ada","Wang dibayar","Baki"],S(50,20,10),S(50,20),S(10))],
 practice:grouped("Pensel 50 sen dan pemadam 20 sen. Berapa jumlah harga?",[S(50),S(20)],["Harga pensel","Harga pemadam"],["30 sen","60 sen","70 sen"],"70 sen","Tambah harga pensel dan pemadam.","50 sen + 20 sen = 70 sen."),
 cards:[["Pensel 50 sen, pemadam 20 sen. Berapa jumlah harganya?","70 sen. Tambah 50 sen dan 20 sen.",S(50,20),{promptGroups:[S(50),S(20)],groups:[S(50),S(20)],labels:["Harga pensel","Harga pemadam"]}],["Adam ada 80 sen. Dia bayar 70 sen. Berapa bakinya?","10 sen. Tolak 70 sen daripada 80 sen.",S(10),{promptGroups:[S(50,20,10),S(50,20)],promptLabels:["Wang Adam","Wang dibayar"]}],["Untuk mencari baki selepas membayar, tambah atau tolak?","Tolak wang yang dibayar daripada wang yang ada.",[...R(5),...R(1)]],["Bila wang kita cukup?","Wang cukup jika nilainya sama atau lebih daripada jumlah harga.",S(50,20,10)]],
 core:[
 grouped("Adam ada 50 sen. Dia bayar 10 sen. Berapa baki?",[S(50),S(10)],["Wang yang ada","Wang dibayar"],["40 sen","60 sen","10 sen"],"40 sen","Wang dikeluarkan. Gunakan tolak.","50 sen − 10 sen = 40 sen."),
 grouped("Pensel 20 sen. Pemadam 10 sen. Berapa jumlah harga?",[S(20),S(10)],["Harga pensel","Harga pemadam"],["10 sen","20 sen","30 sen"],"30 sen","Tambahkan harga kedua-dua barang.","20 sen + 10 sen = 30 sen."),
 grouped("Aina ada RM5. Dia dapat RM1 lagi. Berapakah jumlahnya?",[R(5),R(1)],["Wang yang ada","Wang tambahan"],["RM4","RM6","RM5"],"RM6","Wang Aina bertambah.","RM5 + RM1 = RM6."),
 grouped("Aina bayar RM1 daripada RM5. Berapa baki?",[R(5),R(1)],["Wang yang ada","Wang dibayar"],["RM4","RM5","RM6"],"RM4","Tolak wang yang dibayar.","RM5 − RM1 = RM4."),
 grouped("Adam ada 80 sen. Dia bayar 70 sen. Berapa baki?",[S(50,20,10),S(50,20)],["Wang yang ada","Wang dibayar"],["70 sen","20 sen","10 sen"],"10 sen","Bayaran 70 sen ialah 50 sen dan 20 sen.","80 sen − 70 sen = 10 sen.")],
 bonus:[
 grouped("Gunting RM5. Gam RM5. Berapa jumlah harga?",[R(5),R(5)],["Harga gunting","Harga gam"],["RM10","RM5","RM1"],"RM10","Tambah harga gunting dan gam.","RM5 + RM5 = RM10."),
 grouped("Adam ada RM10. Dia membeli fail RM5. Berapa baki?",[R(10),R(5)],["Wang yang ada","Harga fail"],["RM10","RM1","RM5"],"RM5","Tolak harga fail.","RM10 − RM5 = RM5."),
 grouped("Pembaris 20 sen. Pensel 50 sen. Aina ada 60 sen. Adakah wangnya cukup?",[S(50,10),S(20,50)],["Wang yang ada","Harga barang"],["Cukup","Tidak cukup"],"Tidak cukup","Bandingkan 60 sen dengan jumlah harga.","Jumlah harga ialah 70 sen. Aina hanya ada 60 sen."),
 grouped("Adam beli pemadam 20 sen dan pembaris 20 sen. Dia ada 50 sen. Berapa baki?",[S(50),S(20,20)],["Wang yang ada","Harga barang"],["30 sen","10 sen","20 sen"],"10 sen","Tambah kedua-dua harga dahulu, kemudian tolak daripada 50 sen.","20 sen + 20 sen = 40 sen. 50 sen − 40 sen = 10 sen."),
 grouped("Aina membeli buku RM5 dan pemadam RM1. Dia ada RM10. Berapa baki?",[R(10),R(5,1)],["Wang yang ada","Harga barang"],["RM4","RM5","RM6"],"RM4","Tambah harga kedua-duanya dahulu. Kemudian tolak daripada RM10.","RM5 + RM1 = RM6. RM10 − RM6 = RM4.")]
}];

// Short, guided attempts before the separate five-question Pengukuhan.
export const WANG_CUBA=Object.fromEntries(WANG_MISSIONS.map(m=>[m.id,[
 ...(m.id==="dapat-dan-catat-wang"?[]:[m.practice]),
 ...({
 "kenali-wang":[
 q("Sentuh nilai wang kertas ini.",[R(5)],["5 sen","RM5","RM1"],"RM5","Lihat tanda RM dan nombor 5.","Ini wang kertas lima ringgit."),
 q("Yang mana satu wang kertas?",[S(10),R(10)],["A","B"],"B","Cari wang berbentuk segi empat tepat dan ada tanda RM.","Wang B ialah wang kertas RM10. Wang A ialah duit syiling 10 sen.")],
 "nilai-wang":[
 count(R(5,1),"RM",["RM5","RM6","RM10"]),
 count(S(50,50),"sen",["50 sen","100 sen","10 sen"])],
 "tukar-wang":[
 trade(R(10),R(5,1),R(5,5),"RM"),
 {...trade(S(50,50),S(20,20,20,20,20),S(20,20,20,20),"sen"),ask:"Kumpulan syiling dua puluh sen yang manakah sama nilai dengan Wang asal?"}],
 "dapat-dan-catat-wang":[
 q("Ibu beri Aina RM1 untuk belanja di sekolah. Ini wang apa?",[R(1)],["Duit raya","Wang saku"],"Wang saku","Ibu beri wang itu untuk kegunaan di sekolah.","Wang untuk belanja di sekolah ialah wang saku."),
 catat("Aina dapat hadiah RM5. Sentuh nilai untuk ruang Dapat.","dapat",["RM1","RM5"],"RM5","Hadiah ialah wang yang Aina dapat.","Catat RM5 di ruang Dapat."),
 catat("Aina bayar RM1. Sentuh nilai untuk ruang Belanja.","belanja",["RM5","RM1"],"RM1","Aina bayar satu ringgit.","Catat RM1 di ruang Belanja.",{dapat:"RM5"}),
 catat("Aina dapat RM5 dan belanja RM1. Berapa yang boleh disimpan?","simpan",["RM3","RM4","RM5"],"RM4","Tolak satu ringgit daripada lima ringgit.","Catat RM4 di ruang Simpan.",{dapat:"RM5",belanja:"RM1"}),
 q("Wang Aina cukup untuk beli satu barang sahaja. Dia perlukan pensel untuk menulis. Dia juga mahu pelekat. Yang mana patut Aina beli dahulu?",[R(1)],["Pensel","Pelekat"],"Pensel","Pilih barang yang Aina perlukan untuk belajar.","Aina perlukan pensel untuk menulis. Pelekat boleh dibeli kemudian.")],
 "selesaikan":[
 {...q("Adam ada 80 sen. Dia bayar 70 sen. Berapa wang yang tinggal?",[S(50,20,10),S(50,20)],["10 sen","70 sen","80 sen"],"10 sen","Lihat syiling yang masih dalam dompet. Itulah baki Adam.","Syiling 10 sen masih dalam dompet. Itulah baki Adam."),labels:["Wang yang ada","Wang dibayar"]},
 {...q("Buku RM5 dan pemadam RM1. Adam ada RM5. Cukupkah wang Adam?",[R(5),R(5,1)],["Cukup","Tidak cukup"],"Tidak cukup","Kira harga dahulu, kemudian bandingkan dengan RM5.","Harga semuanya RM6. Adam hanya ada RM5."),labels:["Wang yang ada","Harga barang"]}]
 })[m.id]
]]));
