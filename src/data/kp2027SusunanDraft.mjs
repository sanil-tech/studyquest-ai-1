export const SCOPE={year:"Tahun 1",sp:"1.1.3",title:"Susunan Nombor",source:"Dokumen Kurikulum Matematik Tahun 1 KP2027, m.s. 28–30"};
export const mission={greeting:"Hai, saya Suku! Hari ini kita belajar susunan nombor. Jom ikut saya ke kebun!",story:"Kita sudah bandingkan bekalan benih. Sekarang kita hendak hantar benih ke batas kebun. Alamak, satu papan tanda belum ada nombor!",challenge:"Lihat papan 29 dan 31. Boleh bantu Suku cari nombor untuk papan di tengah?"};
export const explore=[
 {title:"Menaik: kecil ke besar",values:[24,26,29],spoken:"Lihat papan dua puluh empat, dua puluh enam, dua puluh sembilan. Kita mula dengan nombor paling kecil. Semakin ke kanan, nombor semakin besar."},
 {title:"Menurun: besar ke kecil",values:[29,26,24],spoken:"Sekarang mula dengan nombor paling besar. Dua puluh sembilan, dua puluh enam, dua puluh empat. Nombornya semakin kecil."},
 {title:"Lengkapkan satu-satu",values:[29,30,31],spoken:"Selepas dua puluh sembilan, maju satu langkah. Tiga puluh! Satu langkah lagi, tiga puluh satu. Jadi, papan di tengah ialah tiga puluh."},
 {title:"Lengkapkan sepuluh-sepuluh",values:[43,53,63],spoken:"Mula dengan empat puluh tiga. Tambah satu puluh, jadi lima puluh tiga. Tambah satu puluh lagi, jadi enam puluh tiga. Digit sa kekal tiga."},
 {title:"Undur sepuluh-sepuluh",values:[76,66,56],spoken:"Mula dengan tujuh puluh enam. Undur satu puluh, jadi enam puluh enam. Undur lagi, jadi lima puluh enam. Digit sa masih enam."}
];
const q=(id,kind,title,values,choices,answer,hint)=>({id,kind,title,values,choices,answer,hint});
export const trial=q("cuba","gap","Bilang menurun satu-satu. Nombor mana di ruang kosong?",[42,null,40],[39,41,43],[41],"Mula dari 42. Undur satu langkah.");
export const review=[
 q("susun-naik","sort","Susun nombor mengikut tertib menaik.",[],[27,21,25],[21,25,27],"Mula dengan nombor yang paling kecil."),
 q("susun-turun","sort","Susun nombor mengikut tertib menurun.",[],[35,32,39],[39,35,32],"Mula dengan nombor yang paling besar."),
 q("isi-naik-satu","gap","Bilang menaik satu-satu. Nombor mana yang hilang?",[58,null,60],[57,59,61],[59],"Maju satu nombor dari 58."),
 q("isi-turun-satu","gap","Bilang menurun satu-satu. Nombor mana yang hilang?",[71,null,69],[72,68,70],[70],"Undur satu nombor dari 71."),
 q("isi-naik-sepuluh","gap","Bilang menaik sepuluh-sepuluh. Nombor mana yang hilang?",[34,null,54],[44,35,64],[44],"Tambah satu puluh. Sa kekal empat."),
 q("isi-turun-sepuluh","gap","Bilang menurun sepuluh-sepuluh. Nombor mana yang hilang?",[98,88,null],[87,68,78],[78],"Kurangkan satu puluh daripada 88. Sa kekal lapan.")
];
