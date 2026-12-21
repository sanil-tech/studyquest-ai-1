export const hundredDraftStages=Object.freeze(["Sapaan","Misi","Teroka","Cuba","Ingat","Pengukuhan","Misi Berjaya"]);
export const hundredDraftPhases=Object.freeze([["21–50",21,50],["51–100",51,100]]);
export const reverseTens=Object.freeze([100,90,80,70,60,50,40,30,20,10]);
export const hundredVoiceDraft=Object.freeze({
 concrete:"Kalau ada penutup botol, cuba susun lima di atas dan lima di bawah. Kalau tiada, jom cuba dengan Suku.",
 choose:"Bilang dulang penuh dan benih di luar. Pilih angka bagi jumlahnya.",
 correct:"Wah, betul! Jumlahnya",
 retry:"Belum tepat. Bilang semua dulang penuh dahulu. Kemudian bilang benih di luar.",
 recall:"Bilang dahulu. Sebut jumlahnya sebelum semak.",
 writeWrong:"Cuba semula. Bilang sepuluh-sepuluh, kemudian satu-satu.",
 writeCorrect:"Bagus! Kamu tulis lima puluh empat.",
 coreDone:"Syabas! Lima latihan utama selesai. Kamu boleh tamat atau cuba soalan bonus.",
 finish:"Syabas! Kamu dah bantu Suku bilang dan labelkan benih. Sepuluh dulang penuh ada seratus benih.",
 countLoose:"Ketik benih di luar dulang. Bilang satu-satu.",
 sapaan:"Hai! Hari ini kita kenali nombor dua puluh satu hingga seratus.",
 misi:"Tadi kita buat label bekas guli. Sekarang, Suku perlu labelkan bekalan benih di kebun pula. Boleh bantu Suku bilang benih?",
 bridge20:"Lihat dua dulang penuh. Setiap dulang ada sepuluh benih. Bilang dengan Suku: sepuluh, dua puluh.",
 bridge21:"Sekarang ada sebiji benih di luar dulang. Dua puluh, dua puluh satu. Ada dua puluh dan satu sa.",
 count24:"Bilang dulang penuh dahulu. Selepas itu, bilang benih di luar satu-satu.",
 count79:"Sekarang kita bilang tujuh dulang penuh. Selepas tujuh puluh, bilang sembilan benih di luar satu-satu.",
 before99:"Lihat sembilan dulang penuh dan sembilan benih di luar. Semuanya sembilan puluh sembilan.",
 beforeMove:"Letak satu benih lagi. Sembilan puluh sembilan, seratus! Sekarang ada sepuluh benih di luar. Jom isi dulang kosong.",
 move:"Lihat. Sepuluh benih bergerak bersama ke dalam satu dulang kosong.",
 after100:"Kini ada sepuluh dulang penuh. Tiada benih di luar. Jumlahnya masih seratus.",
 ratusReady:"Ingat? Sepuluh benih satu-satu jadi satu puluh. Sekarang, lihat sepuluh dulang penuh. Apa jadi kalau kita kumpulkan semuanya?",
 ratusMove:"Lihat semua sepuluh dulang bergerak bersama ke Rumah Ratus.",
 ratusDone:"Ini satu kumpulan seratus. Tiada dulang berbaki di Rumah Puluh dan tiada benih berbaki di Rumah Sa. Satu ratus, sifar puluh, sifar sa. Jumlah benih masih seratus.",
 reverse:"Bilang ke belakang sepuluh-sepuluh. Ketik anak panah ke kiri dan sebut nombor yang muncul.",
 write:"Bilang dulang penuh dan benih di luar. Tulis jumlah dalam angka pada label.",
});
export function regroupFrame(phase){
 return phase==="done"?{trays:10,loose:0,total:100}:phase==="start"?{trays:9,loose:9,total:99}:{trays:9,loose:10,total:100};
}
export function ratusGroupingFrame(phase){
 return phase==="done"?{ratus:1,puluh:0,sa:0,total:100}:{ratus:0,puluh:10,sa:0,total:100};
}
export function alternateOptions(q,i){
 const numbers=q.options;
 const order=Object.freeze([[2,0,1],[1,0,2],[2,1,0],[0,2,1],[2,0,1],[2,1,0],[1,2,0],[0,2,1],[1,0,2],[2,1,0]])[i];
 return {...q,options:order.map(j=>numbers[j]),correctIndex:order.indexOf(q.correctIndex)};
}
