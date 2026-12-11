/** Short feedback for finishing the main mission, not an assessment of mastery. */
const ending={
  "kenali-tambah":["Kamu bantu Aina dan Adam hidang 5 strawberi dalam satu pinggan.","Satukan dua kumpulan, kemudian bilang semuanya."],
  "tambah-cepat":["Kamu bantu Adam sampai ke penanda 10.","Untuk tambah, lompat ke hadapan pada garis nombor."],
  "tambah-mudah":["Kamu jumpa jumlah 37 batang pensel untuk dilabel pada kotak.","Tambah pensel longgar bersama pensel longgar. Tambah ikat bersama ikat."],
  "tambah-lagi":["Kamu bantu Suku mengira 35 biji benih.","Tukar 10 biji benih longgar menjadi 1 paket penuh."],
  "kenali-tolak":["Kamu jumpa baki 4 biskut selepas Adam mengambil 3.","Selepas sebahagian diambil, bilang apa yang masih tinggal."],
  "tolak-cepat":["Kamu bantu Suku sampai ke penanda 8.","Untuk tolak, undur pada garis nombor."],
  "tolak-mudah":["Kamu jumpa baki 23 pensel di stor.","Tolak pensel longgar di rumah Sa. Tolak ikat pensel di rumah Puluh."],
  "tolak-lagi":["Kamu bantu Aina dapatkan 7 jalur reben.","Buka 1 ikat reben untuk mendapat 10 jalur longgar."],
  "cerita-tambah-tolak":["Kamu bantu Suku pilih cara mengira dalam cerita boneka.","Jika boneka datang, tambah. Jika boneka keluar, tolak."],
  "selesaikan":["Kamu jumpa baki 16 buku dalam rekod Suku.","Fahami cerita, pilih cara, kira dan semak jawapan."],
  "tambah-berulang":["Kamu bantu isi 3 pek dengan 2 pelekat setiap pek.","Apabila isi setiap pek sama banyak, tambah bilangan yang sama berulang kali."],
  "tolak-berturut":["Kamu bantu isi 3 piring dengan 2 kek cawan setiap piring.","Ambil bilangan yang sama setiap kali. Bilang yang tinggal."],
};
export function buildMissionPraise(topicId,nickname) {
  const lines=ending[topicId];
  if(!lines)return null;
  const name=typeof nickname==="string"?nickname.replace(/[\p{Cc}\p{Cf}]/gu,"").trim().replace(/\s+/g," ").slice(0,32):"";
  const [achievement,learning]=lines;
  return {greeting:name?"Syabas, "+name+"!":"Syabas!",achievement,learning};
}
