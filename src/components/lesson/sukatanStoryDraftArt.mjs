// This art belongs to the Studio draft. It is intentionally not included in live lesson packages.
const BASE="/studyquest-draft/sukatan/";
const AIR={
 opening:{url:BASE+"air-untuk-pokok-misi.webp",width:1056,height:594,alt:"Di meja pondok, Bekas A tinggi dan sempit, Bekas B rendah dan lebar. Suku, Aina dan Adam melihat kedua-dua bekas air, satu cawan kosong dan satu pokok.",
 labels:["Bekas A: tinggi dan sempit","Bekas B: rendah dan lebar"]},
 ending:{url:BASE+"air-untuk-pokok-misi-berjaya.webp",width:1056,height:594,alt:"Di pondok yang sama, kedua-dua bekas dan cawan kini kosong. Pokok yang sama sudah disiram.",
 labels:["Bekas A: 4 cawan","Bekas B: 6 cawan"]}
};
const IDENTIK={
 opening:{url:BASE+"air-di-pondok-rehat-misi.webp",width:1056,height:594,
 alt:"Empat jag seiras dari kiri ke kanan: Jag A kosong, Jag B suku, Jag C setengah dan Jag D penuh. Suku menunjukkan Jag A.",
 labels:["Jag A: kosong","Jag B: suku","Jag C: setengah","Jag D: penuh"],labelHeading:"Empat jag seiras, dari kiri ke kanan"},
 ending:{url:BASE+"air-di-pondok-rehat-misi-berjaya.webp",width:1056,height:594,
 alt:"Empat jag seiras di tempat yang sama. Jag A kini setengah, sama paras dengan Jag C. Jag B masih suku dan Jag D masih penuh.",
 labels:["Jag A: setengah","Jag B: suku","Jag C: setengah","Jag D: penuh"],labelHeading:"Jag A sama paras dengan Jag C"}
};
const PONDOK={
 opening:{url:BASE+"siapkan-pondok-misi.webp",width:1056,height:594,
 alt:"Dua tiang belum bertali. Di atas meja ada tiga tali bergulung, dua beg di luar dulang, tiga jag dan satu pokok belum disiram."},
 ending:{url:BASE+"siapkan-pondok-misi-berjaya.webp",width:1056,height:594,
 alt:"Tali biru sudah menghubungkan kedua-dua tiang. Beg hijau berada dalam dulang, jag tengah sudah digunakan dan daun pokok basah."}
};
const DRAFT_ART={"kenali-cecair":IDENTIK,"sukat-cecair":AIR,"selesaikan-sukatan":PONDOK};
export function sukatanDraftArt(kind,ending,live){
 return live?undefined:DRAFT_ART[kind]?.[ending?"ending":"opening"];
}
