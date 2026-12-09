// The closing text is also the exact script for the stored Leda clip.
const entry=(mission,speech,skill,recap)=>Object.freeze({mission,speech,skill,recap});
export const NUMBER_MISSION_SUCCESS=Object.freeze({
 compare:entry("Dua bakul buah","Bagus, kamu padankan rambutan di atas meja. Tiga rambutan Aina tiada pasangan. Terima kasih kerana bantu Suku bandingkan buah! Jumpa lagi di misi seterusnya.","Saya boleh tentukan kumpulan yang lebih banyak, lebih sedikit atau sama banyak.","Apabila buah dipadankan satu dengan satu dan tiada baki, kedua-dua kumpulan sama banyak."),
 zero:entry("Bakul epal Adam","Syabas, kamu nampak bakul Adam kosong. Tiada epal, jadi bilangannya sifar. Terima kasih kerana bantu Suku semak bakul! Jumpa lagi di misi seterusnya.","Saya boleh kenal angka 0 dan tahu bahawa sifar bermaksud tiada objek.","Jika tiada objek untuk dikira, bilangannya sifar. Kita tulis 0."),
 ten:entry("Kira guli Aina dan Adam","Bagus, kamu kira guli satu demi satu. Nombor terakhir yang disebut ialah jumlah guli. Terima kasih kerana bantu Suku membilang! Jumpa lagi di misi seterusnya.","Saya boleh membilang dan menyebut nombor 1 hingga 10.","Setiap guli dikira sekali. Nombor terakhir yang disebut ialah jumlahnya."),
 write:entry("Jejak angka di papan tanda","Syabas, kamu berlatih menulis angka dan nama nombor. Papan tanda sudah tertulis enam. Terima kasih kerana bantu Suku menulis label! Jumpa lagi di misi seterusnya.","Saya boleh menulis nombor 0 hingga 10 dalam angka dan perkataan.","Angka 6 dan perkataan enam menunjukkan nombor yang sama."),
 twenty:entry("Susun guli dalam bekas","Bagus, kamu sambung kira selepas sepuluh. Dalam dua bekas ini ada tiga belas guli. Terima kasih kerana bantu Suku susun guli! Jumpa lagi di misi seterusnya.","Saya boleh membilang dan menyebut nombor 11 hingga 20.","10 guli dan 3 lagi membentuk 13, iaitu tiga belas."),
 writeTwenty:entry("Bengkel Label Suku Penyu","Syabas, kamu tulis angka di atas dan nama nombor di bawah. Lihat label tiga belas yang sudah siap. Terima kasih kerana bantu Suku! Jumpa lagi di misi seterusnya.","Saya boleh menulis nombor 11 hingga 20 dalam angka dan perkataan.","Pada label, 13 ditulis di atas dan tiga belas di bawah. Kedua-duanya menunjukkan nombor yang sama."),
 hundred:entry("Bekalan benih untuk kebun","Bagus, kamu kira dulang sepuluh-sepuluh, kemudian benih satu-satu. Bekalan ini ada tiga puluh enam benih. Terima kasih kerana bantu Suku! Jumpa lagi di misi seterusnya.","Saya boleh membilang nombor 21 hingga 100 dalam kumpulan sepuluh dan satu-satu.","Satu dulang penuh ada 10 benih. 3 dulang penuh dan 6 benih di luar berjumlah 36."),
 place:entry("Papan label kebun","Syabas! Kamu dah bezakan tempat puluh dan sa. Terima kasih kerana bantu Suku siapkan label. Jumpa lagi di misi seterusnya!","Saya boleh sebut tempat digit dan nilainya.","Digit 4 di tempat puluh bernilai 40. Digit 6 di tempat sa bernilai 6."),
 more:entry("Dua bakul benih","Bagus, kamu banding dengan memadan benih. Bakul B ada dua benih berbaki, jadi bilangannya lebih banyak. Terima kasih kerana bantu Suku! Jumpa lagi di misi seterusnya.","Saya boleh bandingkan dua nombor dan nyatakan yang lebih besar atau lebih kecil.","Jika satu kumpulan ada benih berbaki selepas dipadankan, kumpulan itu lebih banyak."),
 order:entry("Papan tanda laluan kebun","Syabas, kamu susun nombor mengikut tertib. Papan tiga puluh berada antara dua puluh sembilan dan tiga puluh satu. Terima kasih kerana bantu Suku! Jumpa lagi di misi seterusnya.","Saya boleh menyusun nombor dari kecil ke besar atau dari besar ke kecil.","Dalam susunan menaik, 30 terletak selepas 29 dan sebelum 31."),
 pattern:entry("Label batas kebun","Bagus, kamu perhatikan nombor yang naik dua setiap kali. Kamu melengkapkan label batas dengan nombor dua puluh lapan. Terima kasih kerana bantu Suku! Jumpa lagi di misi seterusnya.","Saya boleh kenal dan sambung pola nombor.","Apabila pola naik dua-dua, nombor selepas 26 ialah 28."),
 estimate:entry("Kit kraf Suku","Syabas! Anggaran lima belas hampir dengan enam belas. Lihat, penutup dari balang Suku sudah masuk ke dulang kit kraf. Terima kasih kerana bantu Suku! Jumpa lagi di misi seterusnya.","Saya boleh membuat anggaran berpandukan contoh dan menyemaknya dengan membilang.","Anggaran ialah bilangan lebih kurang. Kita boleh semak dengan membilang."),
 round:entry("Dua stesen Haris","Bagus, kamu bandingkan jarak. Dua puluh tujuh lebih dekat dengan tiga puluh. Terima kasih kerana bantu Haris pilih stesen! Jumpa lagi di misi seterusnya.","Saya boleh membundarkan nombor kepada puluh terdekat.","27 lebih dekat dengan 30 berbanding 20. Jadi, puluh terdekatnya ialah 30."),
 combine:entry("Dua bekas bekal Suku","Syabas, kamu cuba susunan berbeza. Dua snek dan empat snek masih membentuk jumlah enam. Terima kasih kerana bantu Suku susun bekal! Jumpa lagi di misi seterusnya.","Saya boleh menunjukkan cara berbeza untuk membentuk jumlah yang sama.","2 dan 4 membentuk 6. 3 dan 3 juga membentuk 6."),
 solve:entry("Pameran koleksi Suku","Bagus, kamu kira dua dulang dan empat benih lagi. Label untuk pameran menunjukkan dua puluh empat. Terima kasih kerana bantu Suku! Jumpa lagi di misi seterusnya.","Saya boleh menggunakan nombor untuk menyelesaikan masalah harian.","Dua dulang sepuluh dan empat benih lagi membentuk 24, nombor pada label pameran.")
});
export const MISSION_SUCCESS_CLIP="mission-success";

const STUDYQUEST_APP_ID="6a3f271e41dc4ee0d0d5abdf";

export function publicMissionAudioUrl(value, appId){
  try {
    const url=new URL(value);
    if(url.protocol!=="https:"||url.port||url.username||url.password)return "";
    const filePath="/files/public/"+appId+"/";
    const apiPath="/api/apps/"+appId+"/files/mp/public/"+appId+"/";
    if(url.hostname==="media.base44.com"&&url.pathname.startsWith(filePath)&&url.pathname!==filePath)return url.href;
    if(["base44.app","app.base44.com"].includes(url.hostname)&&
      [apiPath,filePath].some(path=>url.pathname.startsWith(path)&&url.pathname!==path))return url.href;
  } catch { /* Ignore invalid asset URLs. */ }
  return "";
}

export function savedMissionSuccessUrl(mission, clips, appId=STUDYQUEST_APP_ID){
  const copy=NUMBER_MISSION_SUCCESS[mission];
  const clip=clips?.[MISSION_SUCCESS_CLIP];
  if(!copy||!clip||String(clip.voice).toLowerCase()!=="leda"||clip.script!==copy.speech)return "";
  return publicMissionAudioUrl(clip.url, appId);
}
