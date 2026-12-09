// The closing text is also the exact script for the stored Leda clip.
const entry=(mission,speech,skill)=>Object.freeze({mission,speech,skill});
export const NUMBER_MISSION_SUCCESS=Object.freeze({
 compare:entry("Dua bakul buah","Bagus, kamu padankan rambutan satu demi satu. Tiga rambutan Aina tiada pasangan. Terima kasih kerana bantu Suku bandingkan buah! Jumpa lagi di misi seterusnya.","Saya boleh tentukan kumpulan yang lebih banyak, lebih sedikit atau sama banyak."),
 zero:entry("Bakul epal Adam","Syabas, kamu nampak bakul Adam kosong. Tiada epal, jadi bilangannya sifar. Terima kasih kerana bantu Suku semak bakul! Jumpa lagi di misi seterusnya.","Saya boleh kenal angka 0 dan tahu bahawa sifar bermaksud tiada objek."),
 ten:entry("Kira guli Aina dan Adam","Bagus, kamu kira guli satu demi satu. Nombor terakhir yang disebut ialah jumlah guli. Terima kasih kerana bantu Suku membilang! Jumpa lagi di misi seterusnya.","Saya boleh membilang dan menyebut nombor 1 hingga 10."),
 write:entry("Jejak angka di papan tanda","Syabas, kamu berlatih menulis angka dan nama nombor. Papan tanda sudah tertulis enam. Terima kasih kerana bantu Suku menulis label! Jumpa lagi di misi seterusnya.","Saya boleh menulis nombor 0 hingga 10 dalam angka dan perkataan."),
 twenty:entry("Susun guli dalam bekas","Bagus, kamu sambung kira selepas sepuluh. Dalam dua bekas ini ada tiga belas guli. Terima kasih kerana bantu Suku susun guli! Jumpa lagi di misi seterusnya.","Saya boleh membilang dan menyebut nombor 11 hingga 20."),
 writeTwenty:entry("Bengkel Label Suku Penyu","Syabas, kamu tulis angka di atas dan nama nombor di bawah. Lihat label tiga belas yang sudah siap. Terima kasih kerana bantu Suku! Jumpa lagi di misi seterusnya.","Saya boleh menulis nombor 11 hingga 20 dalam angka dan perkataan."),
 hundred:entry("Bekalan benih untuk kebun","Bagus, kamu kira dulang sepuluh-sepuluh, kemudian benih satu-satu. Bekalan ini ada tiga puluh enam benih. Terima kasih kerana bantu Suku! Jumpa lagi di misi seterusnya.","Saya boleh membilang nombor 21 hingga 100 dalam kumpulan sepuluh dan satu-satu."),
 place:entry("Papan label kebun","Syabas! Kamu dah bezakan tempat puluh dan sa. Terima kasih kerana bantu Suku siapkan label. Jumpa lagi di misi seterusnya!","Saya boleh sebut tempat digit dan nilainya."),
 more:entry("Dua bakul benih","Bagus, kamu banding dengan memadan benih. Bakul B ada dua benih berbaki, jadi bilangannya lebih banyak. Terima kasih kerana bantu Suku! Jumpa lagi di misi seterusnya.","Saya boleh bandingkan dua nombor dan nyatakan yang lebih besar atau lebih kecil."),
 order:entry("Papan tanda laluan kebun","Syabas, kamu susun nombor mengikut tertib. Papan tiga puluh berada antara dua puluh sembilan dan tiga puluh satu. Terima kasih kerana bantu Suku! Jumpa lagi di misi seterusnya.","Saya boleh menyusun nombor dari kecil ke besar atau dari besar ke kecil."),
 pattern:entry("Jejak pola di kebun","Bagus, kamu perhatikan nombor yang naik dua setiap kali. Papan dua puluh lapan melengkapkan pola. Terima kasih kerana bantu Suku! Jumpa lagi di misi seterusnya.","Saya boleh kenal dan sambung pola nombor."),
 estimate:entry("Kit kraf Suku","Syabas, kamu guna contoh untuk menganggar, kemudian kira untuk semak. Anggaran lima belas hampir dengan enam belas. Terima kasih kerana bantu Suku! Jumpa lagi di misi seterusnya.","Saya boleh membuat anggaran berpandukan contoh dan menyemaknya dengan membilang."),
 round:entry("Dua stesen Haris","Bagus, kamu bandingkan jarak. Dua puluh tujuh lebih dekat dengan tiga puluh. Terima kasih kerana bantu Haris pilih stesen! Jumpa lagi di misi seterusnya.","Saya boleh membundarkan nombor kepada puluh terdekat."),
 combine:entry("Dua bekas bekal Suku","Syabas, kamu cuba susunan berbeza. Dua snek dan empat snek masih membentuk jumlah enam. Terima kasih kerana bantu Suku susun bekal! Jumpa lagi di misi seterusnya.","Saya boleh menunjukkan cara berbeza untuk membentuk jumlah yang sama."),
 solve:entry("Pameran koleksi Suku","Bagus, kamu kira dua dulang dan empat benih lagi. Label untuk pameran menunjukkan dua puluh empat. Terima kasih kerana bantu Suku! Jumpa lagi di misi seterusnya.","Saya boleh menggunakan nombor untuk menyelesaikan masalah harian.")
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
