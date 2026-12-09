// The closing text is also the exact script for the stored Leda clip.
const entry=(mission,speech,skill)=>Object.freeze({mission,speech,skill});
export const NUMBER_MISSION_SUCCESS=Object.freeze({
 compare:entry("Dua bakul buah","Syabas! Kamu padankan rambutan Aina dan Adam. Aina masih ada tiga rambutan tanpa pasangan. Jadi Aina ada lebih banyak rambutan.","Saya boleh tentukan kumpulan yang lebih banyak, lebih sedikit atau sama banyak."),
 zero:entry("Bakul epal Adam","Syabas! Kamu sudah periksa bakul Adam. Tiada epal di dalamnya. Bilangannya sifar.","Saya boleh kenal angka 0 dan tahu bahawa sifar bermaksud tiada objek."),
 ten:entry("Kira guli Aina dan Adam","Syabas! Terima kasih kerana bantu Aina dan Adam kira guli. Nombor yang disebut terakhir ialah jumlah guli.","Saya boleh membilang dan menyebut nombor 1 hingga 10."),
 write:entry("Jejak angka di papan tanda","Syabas! Papan tanda Suku sudah berlabel. Kini laluan lebih mudah diikuti.","Saya boleh menulis nombor 0 hingga 10 dalam angka dan perkataan."),
 twenty:entry("Susun guli dalam bekas","Syabas! Kamu membantu Suku menyusun guli. Apabila bekas pertama penuh, kamu sambung membilang di bekas kedua.","Saya boleh membilang dan menyebut nombor 11 hingga 20."),
 writeTwenty:entry("Bengkel Label Suku Penyu","Syabas, pembuat label! Terima kasih kerana bantu Suku tulis label untuk bengkel.","Saya boleh menulis nombor 11 hingga 20 dalam angka dan perkataan."),
 hundred:entry("Bekalan benih untuk kebun","Syabas! Suku tahu jumlah benih sekarang. Kamu bilang kumpulan sepuluh dahulu, kemudian benih di luar bekas.","Saya boleh membilang nombor 21 hingga 100 dalam kumpulan sepuluh dan satu-satu."),
 place:entry("Papan label kebun","Syabas! Label kebun sudah siap. Kamu bantu Suku cari digit puluh dan digit sa.","Saya boleh sebut tempat digit dan nilainya."),
 more:entry("Dua bakul benih","Syabas! Terima kasih kerana bantu Suku bandingkan benih. Bakul yang masih ada benih tanpa pasangan ialah bakul yang lebih banyak.","Saya boleh bandingkan dua nombor dan nyatakan yang lebih besar atau lebih kecil."),
 order:entry("Papan tanda laluan kebun","Syabas! Papan tanda sudah tersusun. Kini Suku tahu jalan ke batas baharu.","Saya boleh menyusun nombor dari kecil ke besar atau dari besar ke kecil."),
 pattern:entry("Jejak pola di kebun","Syabas! Kamu jumpa aturan pada tanda dan sambung jejak yang betul. Suku boleh teruskan perjalanan.","Saya boleh kenal dan sambung pola nombor."),
 estimate:entry("Kit kraf Suku","Syabas! Terima kasih kerana bantu Suku anggar bekalan kraf. Kamu semak anggaran dengan membilang.","Saya boleh membuat anggaran berpandukan contoh dan menyemaknya dengan membilang."),
 round:entry("Dua stesen Haris","Syabas! Kamu bantu Haris cari stesen yang lebih dekat. Kereta di nombor dua puluh tujuh lebih dekat dengan stesen tiga puluh.","Saya boleh membundarkan nombor kepada puluh terdekat."),
 combine:entry("Dua bekas bekal Suku","Syabas! Bekal Suku sudah tersusun. Kamu bahagikan bekal ke dalam dua bekas tanpa mengubah jumlahnya.","Saya boleh menunjukkan cara berbeza untuk membentuk jumlah yang sama."),
 solve:entry("Pameran koleksi Suku","Syabas! Label pameran sudah siap. Pengunjung boleh tahu bilangan setiap koleksi.","Saya boleh menggunakan nombor untuk menyelesaikan masalah harian.")
});
export const MISSION_SUCCESS_CLIP="mission-success";

export function savedMissionSuccessUrl(mission, clips){
  const copy=NUMBER_MISSION_SUCCESS[mission];
  const clip=clips?.[MISSION_SUCCESS_CLIP];
  if(!copy||!clip||String(clip.voice).toLowerCase()!=="leda"||clip.script!==copy.speech)return "";
  try {
    const url=new URL(clip.url);
    return url.protocol==="https:"&&["media.base44.com","app.base44.com"].includes(url.hostname)&&!url.username&&!url.password?url.href:"";
  } catch { return ""; }
}
