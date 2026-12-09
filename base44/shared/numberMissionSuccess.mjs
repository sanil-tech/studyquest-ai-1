// The closing text is also the exact script for the stored Leda clip.
const entry=(mission,speech,skill)=>Object.freeze({mission,speech,skill});
export const NUMBER_MISSION_SUCCESS=Object.freeze({
 compare:entry("Dua bakul buah","Lihat rambutan di atas meja. Tiga rambutan Aina tiada pasangan. Jadi, Aina ada lebih banyak rambutan.","Saya boleh tentukan kumpulan yang lebih banyak, lebih sedikit atau sama banyak."),
 zero:entry("Bakul epal Adam","Lihat bakul Adam di serambi. Tiada epal di dalamnya. Bilangannya sifar.","Saya boleh kenal angka 0 dan tahu bahawa sifar bermaksud tiada objek."),
 ten:entry("Kira guli Aina dan Adam","Lihat guli Aina dan Adam. Nombor terakhir yang kita sebut ialah tujuh. Ada tujuh biji guli.","Saya boleh membilang dan menyebut nombor 1 hingga 10."),
 write:entry("Jejak angka di papan tanda","Papan tanda sudah siap. Lihat angka enam dan nama nombornya: enam.","Saya boleh menulis nombor 0 hingga 10 dalam angka dan perkataan."),
 twenty:entry("Susun guli dalam bekas","Bekas pertama ada sepuluh guli. Bekas kedua ada tiga lagi. Semuanya tiga belas.","Saya boleh membilang dan menyebut nombor 11 hingga 20."),
 writeTwenty:entry("Bengkel Label Suku Penyu","Label bekas sudah siap. Lihat angka tiga belas di atas dan perkataan tiga belas di bawah.","Saya boleh menulis nombor 11 hingga 20 dalam angka dan perkataan."),
 hundred:entry("Bekalan benih untuk kebun","Tiga dulang penuh ada tiga puluh benih. Ada enam lagi di luar. Semuanya tiga puluh enam.","Saya boleh membilang nombor 21 hingga 100 dalam kumpulan sepuluh dan satu-satu."),
 place:entry("Papan label kebun","Label menunjukkan empat puluh enam. Digit empat di tempat puluh bernilai empat puluh. Digit enam di tempat sa bernilai enam.","Saya boleh sebut tempat digit dan nilainya."),
 more:entry("Dua bakul benih","Lihat benih yang sudah dipadankan. Dua benih Bakul B tiada pasangan. Jadi, Bakul B ada lebih banyak benih.","Saya boleh bandingkan dua nombor dan nyatakan yang lebih besar atau lebih kecil."),
 order:entry("Papan tanda laluan kebun","Papan tiga puluh sudah dipasang. Lihat susunannya: dua puluh sembilan, tiga puluh, tiga puluh satu.","Saya boleh menyusun nombor dari kecil ke besar atau dari besar ke kecil."),
 pattern:entry("Jejak pola di kebun","Lihat papan di laluan ke pondok. Nombornya naik dua setiap kali. Papan yang hilang ialah dua puluh lapan.","Saya boleh kenal dan sambung pola nombor."),
 estimate:entry("Kit kraf Suku","Kita anggar lebih kurang lima belas penutup. Selepas membilang, kita dapati ada enam belas. Anggaran tadi hampir.","Saya boleh membuat anggaran berpandukan contoh dan menyemaknya dengan membilang."),
 round:entry("Dua stesen Haris","Dari dua puluh tujuh ke stesen dua puluh, tujuh langkah. Ke stesen tiga puluh, hanya tiga langkah. Jadi, kita bundarkan kepada tiga puluh.","Saya boleh membundarkan nombor kepada puluh terdekat."),
 combine:entry("Dua bekas bekal Suku","Bekal Suku sudah tersusun. Dua snek di kiri dan empat di kanan. Semuanya enam.","Saya boleh menunjukkan cara berbeza untuk membentuk jumlah yang sama."),
 solve:entry("Pameran koleksi Suku","Dua dulang penuh ada dua puluh benih. Ada empat lagi di luar. Label koleksi ialah dua puluh empat.","Saya boleh menggunakan nombor untuk menyelesaikan masalah harian.")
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
