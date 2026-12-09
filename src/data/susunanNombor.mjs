export const susunan = Object.freeze({
 title: "Papan Tanda Laluan Kebun", subtopic: "Susunan Nombor", subject: "Matematik", grade:"Tahun 1", topic:"Nombor hingga 100", sk:"1.5", sp:["1.5.1","1.5.2"],
 story:"Suku Penyu mahu menunjukkan jalan ke batas baharu. Troli baru sampai dengan papan tanda yang bercampur. Suku mahu letak setiap papan di tempatnya. Satu tempat di tepi laluan masih kosong.",
 mission:"Tolong Suku susun papan tanda dari kecil ke besar. Selepas itu, pilih nombor untuk papan yang hilang.",
 reflection:"Saya boleh membilang menaik dan menurun. Saya boleh mengisi nombor yang hilang.",
 artBrief:"Ilustrasi buku cerita Melayu, Suku Penyu memandang papan tanda kayu di tangannya, di tepi laluan kebun yang bersambung ke batas. Sebuah troli memuatkan papan kosong. Fokus pada arah mata, tangan dan papan, bayang semula jadi, palet kehijauan hangat. Tiada angka atau tulisan pada ilustrasi; nombor tepat dipaparkan sebagai unsur UI berasingan.",
 ledaDirection:"Bahasa Melayu Malaysia, mesra Tahun 1. Baca satu ayat pada satu masa; sebut setiap nombor dengan jelas dan beri jeda. Jangan baca jawapan ruang kosong. Skrip sahaja, bukan fail audio.",
 stages:[
  {id:"arah",title:"Susun papan tanda",text:"Menaik: mula dengan nombor kecil. Menurun: mula dengan nombor besar.",example:"Menaik: 14, 15, 16. Menurun: 16, 15, 14.",voice:"Lihat papan tanda. Empat belas, lima belas, enam belas. Nombor semakin besar. Sekarang undur: enam belas, lima belas, empat belas."},
  {id:"jiran",title:"Cari nombor jiran",text:"Sebelum: satu langkah ke belakang. Selepas: satu langkah ke hadapan. Di antara: cari nombor di tengah.",example:"29, 30, 31. 30 ialah selepas 29, sebelum 31 dan di antara 29 dengan 31.",voice:"Lihat dua puluh sembilan, tiga puluh dan tiga puluh satu. Tiga puluh ialah selepas dua puluh sembilan dan sebelum tiga puluh satu."},
  {id:"jarak",title:"Kira langkah yang sama",text:"Lihat jarak setiap lompatan. Apabila menaik, nombor bertambah. Apabila menurun, nombor berkurang.",voice:"Jika arahan bilang dua-dua, lompat dua petak setiap kali. Gunakan bilangan petak yang sama sehingga sampai ke tempat kosong.",models:[[1,[19,20,21],[41,40,39]],[2,[11,13,15],[39,37,35]],[5,[17,22,27],[63,58,53]],[10,[24,34,44],[97,87,77]],[4,[18,22,26],[65,61,57]]]},
 ],
});
const gap = (id,start,delta,gapAt,choices,context) => {
 const sequence = Array.from({length:4},(_,i)=>start+i*delta);
 const answer = sequence[gapAt];
 const step = Math.abs(delta);
 const direction = delta>0?"menaik":"menurun";
 const rate = {1:"satu-satu",2:"dua-dua",4:"empat-empat",5:"lima-lima",10:"sepuluh-sepuluh"}[step];
 const prompt = context || `Bilang ${direction} ${rate}. Ketik nombor yang hilang.`;
 const spokenSequence=sequence.map((n,i)=>i===gapAt?"kosong":n).join(", ");
 let hint;
 if (context?.includes("sebelum")) hint="Gerak satu langkah ke belakang daripada nombor yang disebut.";
 else if (context?.includes("selepas")) hint="Gerak satu langkah ke hadapan daripada nombor yang disebut.";
 else if (context?.includes("di antara")) hint="Lihat dua nombor di kiri dan kanan ruang kosong.";
 else hint=`Mula dengan nombor yang diberi. Kira ${step} langkah ${delta>0?"ke hadapan":"ke belakang"} setiap kali.`;
 const explanation=`Jawapannya ${answer}. Susunan ${direction} ${rate}: ${sequence.join(", ")}.`;
 return {id,kind:"gap",sp:"1.5.2",sequence,gapAt,delta,answer,prompt,choices,hint,explanation,voice:{question:`${prompt} ${spokenSequence}. Pilihan jawapan: ${choices.join(", ")}.`,hint,explanation}};
};
const sort = (id, choices, ascending) => {
 const direction=ascending?"menaik":"menurun";
 const answer=[...choices].sort((a,b)=>ascending?a-b:b-a);
 const prompt=`Ketik nombor satu demi satu, dari ${ascending?"kecil ke besar":"besar ke kecil"}.`;
 const hint=ascending?"Pilih nombor paling kecil yang belum dipilih.":"Pilih nombor paling besar yang belum dipilih.";
 const explanation=`Betul. Susunan ${direction}: ${answer.join(", ")}.`;
 return {id,kind:"sort",sp:"1.5.1",answer,prompt,choices,hint,explanation,voice:{question:`${prompt} Kad nombor: ${choices.join(", ")}.`,hint,explanation}};
};
export const demo = [sort("demo-naik",[20,18,19],true),gap("demo-langkah",33,-2,2,[31,29,30])];
export const core = [
 sort("utama-1",[22,19,21,20],true),
 sort("utama-2",[35,37,33,36],false),
 gap("utama-3",68,1,2,[71,70,69],"Apakah nombor di antara 69 dengan 71?"),
 gap("utama-4",27,2,3,[33,34,32]),
 gap("utama-5",73,-5,2,[67,68,63]),
];
export const bonus = [
 gap("pilihan-1",18,1,2,[19,21,20],"Apakah nombor sebelum 21?"),
 gap("pilihan-2",87,1,2,[88,89,90],"Apakah nombor selepas 88?"),
 gap("pilihan-3",54,4,2,[62,64,60]),
 gap("pilihan-4",94,-10,1,[85,84,74]),
 gap("pilihan-5",70,10,3,[99,90,100]),
];
export const generatorPrompt = "Matematik Tahun 1 Malaysia. Khusus Susunan Nombor, SP 1.5.1 dan 1.5.2. Gunakan integer unik 0 hingga 100. Ajar menaik/menurun, sebelum/selepas/di antara untuk langkah satu, kemudian pengiraan tetap 2, 5, 10 serta 4 mengikut susunan buku teks. Beritahu arah dan sela pada kad, jangan minta murid meneka pola. Guna situasi baharu Kebun Suku, bukan soalan buku teks. Kekalkan satu arahan aktif pada setiap skrin, jubin ketik bukan kad flip, dan petunjuk tanpa jawapan. Lima pengukuhan utama serta lima pilihan; bonus tidak merekod TP, XP atau syiling. Sertakan skrip BM Malaysia bagi Suku Penyu untuk misi, tindakan, setiap pilihan serta maklum balas; simpan sebagai teks dan jangan hasilkan audio. Refleksi Saya boleh muncul selepas penamat.";
