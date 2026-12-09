// Deliberate gaps identified in the pupil review. Existing script keys stay immutable.
import {numberWord} from "./numberBatchReview.mjs";

export const NUMBER_NARRATION_REPAIRS = Object.freeze({
 write:{
   ...Object.fromEntries([
    "Mula pada titik jingga. Ikut anak panah hingga bulatan lonjong tertutup.",
    "Mula di atas. Tarik garis lurus ke bawah.",
    "Lengkung dari atas, turun ke kiri, kemudian tarik garis ke kanan.",
    "Buat dua lengkung ke kanan, satu di atas dan satu di bawah.",
    "Tarik garis serong ke kiri dan garis pendek ke kanan. Kemudian tarik garis lurus ke bawah.",
    "Tarik garis atas ke kiri. Turun sedikit, kemudian lengkung ke kanan dan ke bawah.",
    "Lengkung dari atas ke bawah. Teruskan hingga gelung bawah tertutup.",
    "Tarik garis atas ke kanan. Kemudian turun serong ke kiri.",
    "Ikut anak panah untuk membentuk dua gelung, satu di atas dan satu di bawah.",
    "Buat gelung di bahagian atas. Kemudian lengkungkan ekornya ke bawah.",
    "Tulis satu dahulu. Kemudian tulis sifar di sebelah kanannya.",
   ].map((line,n)=>["teroka-contoh-"+n,"Angka "+numberWord(n)+". "+line])),
 },
 estimate:{
   "practice-invalid":"Tulis satu nombor bulat.",
   "practice-retry":"Cuba lagi. Pilih nombor antara dua puluh dengan tiga puluh.",
   "practice-reasonable":"Anggaran ini munasabah. Cuba sebut sebabnya.",
 },
 combine:{
   "teroka-kira-arahan":"Mula dari bekas kiri. Ketik dan bilang setiap snek. Kemudian bilang snek di bekas kanan.",
   "teroka-alih-arahan":"Alih satu snek dari bekas kanan ke bekas kiri.",
   "teroka-alih-siap":"Satu snek sudah berpindah. Mari bilang semula, mula dari bekas kiri.",
   "teroka-kosong-arahan":"Bekas kiri kosong. Bilangannya sifar. Ketik dan bilang snek di bekas kanan.",
   ...Object.fromEntries(Array.from({length:6},(_,i)=>["teroka-sebut-"+(i+1),numberWord(i+1)+"."])),
   "teroka-jumlah-2-4":"Dua dan empat membentuk enam.",
   "teroka-jumlah-3-3":"Tiga dan tiga membentuk enam. Tiada snek ditambah atau dibuang.",
   "teroka-jumlah-0-6":"Sifar dan enam membentuk enam.",
   "teroka-jumlah-5-5":"Lima dan lima membentuk sepuluh.",
   ...Object.fromEntries(Array.from({length:7},(_,i)=>["cuba-bahagian-"+i,numberWord(i)+" di kiri, "+numberWord(6-i)+" di kanan. Semuanya enam."])),
 },
 place:{
   "cuba-label-32-siap":"Betul! Tiga di tempat puluh. Dua di tempat sa.",
   "cuba-nilai-32-soalan":"Berapakah nilai digit tiga dalam tiga puluh dua? Pilihan jawapan: tiga, tiga puluh, dua.",
   "cuba-nilai-32-petunjuk":"Lihat digit yang bergaris. Adakah tempatnya mewakili kumpulan sepuluh atau satu-satu?",
   "cuba-nilai-32-jawapan":"Digit tiga di tempat puluh bernilai tiga puluh.",
   "ingat-46-puluh-tempat-soalan":"Lihat digit yang bergaris. Apakah tempat bagi digit empat dalam empat puluh enam? Fikir dahulu, kemudian selak kad.",
   "ingat-46-puluh-tempat-jawapan":"Digit empat di tempat puluh bernilai empat puluh.",
   "ingat-32-sa-nilai-soalan":"Berapakah nilai digit dua dalam tiga puluh dua?",
   "ingat-32-sa-nilai-jawapan":"Digit dua di tempat sa bernilai dua.",
   "ingat-60-sa-nilai-soalan":"Berapakah nilai digit sifar dalam enam puluh?",
   "ingat-60-sa-nilai-jawapan":"Digit sifar di tempat sa bernilai sifar.",
   "ingat-100-ratus-tempat-soalan":"Apakah tempat bagi digit satu dalam seratus?",
   "ingat-100-ratus-tempat-jawapan":"Digit satu di tempat ratus bernilai seratus.",
 },
 pattern:{
   "misi-akhir":"Isi nombor pada label yang kosong. Pilihan satu: dua puluh tujuh. Pilihan dua: dua puluh sembilan. Pilihan tiga: dua puluh lapan.",
   "misi-akhir-petunjuk":"Cuba lagi. Dari dua puluh dua ke dua puluh empat, naik dua. Ikut langkah yang sama.",
 },
 round:{
   "cuba-petunjuk":"Kira jarak dari tujuh puluh enam ke tujuh puluh dan ke lapan puluh.",
   "cuba-jawapan":"Betul! Tujuh puluh enam lebih dekat dengan lapan puluh.",
   "misi-akhir-petunjuk":"Cuba lagi. Kira langkah dari dua puluh tujuh ke setiap stesen.",
 },
 compare:{
   "cuba-petunjuk":"Cuba padankan dua kumpulan itu satu dengan satu.",
   "cuba-jawapan":"Betul! Kumpulan tujuh ada tiga buah berbaki. Jadi kumpulan empat lebih sedikit.",
 },
 order:{
   "ingat":"Nombor manakah yang betul-betul sebelum tiga puluh?",
   "ingat-jawapan":"Dua puluh sembilan betul-betul sebelum tiga puluh. Lihat papan di sebelah kiri tiga puluh.",
 },
 hundred:{
   "cuba-42":"Bilang dulang penuh, kemudian bilang benih di luar. Pilih angka. Pilihan jawapan: dua puluh empat, empat puluh, empat puluh dua.",
   "cuba-42-petunjuk":"Kira empat dulang sepuluh-sepuluh. Kemudian kira benih di luar.",
   "cuba-42-jawapan":"Betul! Angka empat puluh dua disebut empat puluh dua.",
   "ingat-hadapan":"Bilang dulang penuh, kemudian benih di luar. Ketik untuk menanda jika perlu.",
   "ingat-28":"Dua puluh lapan. Dua dulang sepuluh dan lapan benih di luar.",
   "ingat-53":"Lima puluh tiga. Lima dulang sepuluh dan tiga benih di luar.",
   "ingat-80":"Lapan puluh. Lapan dulang sepuluh. Tiada benih di luar.",
   "ingat-100":"Seratus. Sepuluh dulang sepuluh. Tiada benih di luar.",
 },
});
