import { NUMBER_NAMES } from "../../base44/shared/kenaliTwentyLearning.mjs";
export const stages=["Sapaan","Misi","Teroka","Cuba","Ingat","Pengukuhan","Misi Berjaya"];
export const word=n=>n===10?"sepuluh":NUMBER_NAMES[n-11];
export function place(n){
 if(!Number.isInteger(n)||n<10||n>20)throw new RangeError("10–20 sahaja");
 return {tens:Math.floor(n/10),ones:n%10};
}
export const realSteps=[
 "Ambil sebelas batang aiskrim atau penutup botol.",
 "Susun sepuluh benda rapat-rapat dalam satu kumpulan.",
 "Letakkan satu lagi di sebelah kumpulan."
];
export const scripts={
 start:"Hai, saya Suku Penyu. Jom sambung pengembaraan guli kita!",
 mission:"Ingat kumpulan sepuluh guli kita? Eh, ada guli lagi di bekas sebelah! Boleh bantu saya kira semuanya?",
 group:"Lihat bingkai penuh ini. Sepuluh guli dalam satu kumpulan ialah satu puluh.",
 tap11:"Kita cuba dengan sebiji dahulu. Ketik guli di luar kumpulan.",
 tap13:"Sekarang, jom kira guli dalam bekas Suku tadi. Ketik guli di luar kumpulan satu demi satu.",
 sum11:"Satu puluh dan satu sa. Semuanya sebelas.",
 sum13:"Satu puluh dan tiga sa. Semuanya tiga belas.",
 add20:"Ada satu puluh dan sembilan sa. Ketik guli yang baharu untuk melengkapkan kiraan.",
 gather:"Lihat sepuluh guli lepas ini. Ketik bingkai untuk kumpulkan kesemuanya.",
 travel:"Kita pindahkan kesemua sepuluh guli ini ke rumah Puluh.",
 tens20:"Lihat rumah Puluh. Sekarang ada dua kumpulan sepuluh. Itu dua puluh.",
 zero20:"Lihat rumah Sa. Tiada guli yang tinggal di luar kumpulan. Itu sifar sa. Jumlahnya tetap dua puluh.",
 catalog:"Ketik satu nombor. Lihat kumpulan sepuluh dan guli lepas.",
 build:"Jom bina empat belas. Ketik guli lepas satu demi satu. Berhenti bila jumlahnya empat belas.",
 buildCheck:"Kamu sudah sedia? Ketik Semak jumlah.",
 buildRetry:"Kita sudah ada satu puluh. Kira guli di luar kumpulan semula.",
 buildRight:"Wah, betul! Satu puluh dan empat sa ialah empat belas.",
 explain:"Bagaimana kamu tahu jumlahnya empat belas? Tunjuk kumpulan dan guli lepas. Sebut jawapan kamu.",
 recall:"Bilang objek ini. Tulis angka dan nama nombor di kertas. Apabila sudah cuba, buka kad untuk semak.",
 recallCheck:"Lihat contoh. Semak angka dahulu, kemudian perkataan.",
 finish:"Syabas! Kamu sudah membilang dan menyebut nombor sebelas hingga dua puluh."
};
export const quiz=[
 {id:"sticks",n:16,object:"batang",ask:"Berapa batang aiskrim semuanya?",options:[15,16,17],answer:1,why:"Satu kumpulan sepuluh dan enam batang lepas ialah enam belas.",hint:"Mula daripada sepuluh. Bilang batang yang di luar kumpulan."},
 {id:"picture",n:18,ask:"Dengar nombor: lapan belas. Gambar manakah menunjukkan nombor itu?",options:[18,17,19],answer:0,picture:true,why:"Lapan belas ada satu puluh dan lapan sa.",hint:"Lihat setiap bingkai. Bilang guli yang berada di luar kumpulan."},
 {id:"twenty",n:20,object:"batang",ask:"Berapa batang aiskrim semuanya?",options:[19,18,20],answer:2,why:"Dua kumpulan sepuluh dan tiada batang lepas ialah dua puluh.",hint:"Lihat kedua-dua kumpulan. Ada berapa batang dalam setiap kumpulan?"},
 {id:"symbol",n:15,ask:"Pilih angka bagi nombor lima belas.",options:[15,14,16],answer:0,why:"Lima belas ditulis 15.",hint:"Fikirkan satu puluh dan lima sa."},
 {id:"marbles",n:12,object:"guli",ask:"Berapa biji guli semuanya?",options:[11,13,12],answer:2,why:"Satu puluh dan dua sa ialah dua belas.",hint:"Mula daripada sepuluh. Bilang guli di luar bingkai penuh."}
];
export const optionLabel=i=>["Pilihan pertama","Pilihan kedua","Pilihan ketiga"][i];
export const right=q=>"Betul! "+q.why;
export const retry=q=>"Cuba lagi. "+q.hint;
