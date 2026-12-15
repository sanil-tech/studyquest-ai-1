// This art belongs to the Studio draft. It is intentionally not included in live lesson packages.
const BASE="/studyquest-draft/sukatan/";
const AIR={
 opening:{url:BASE+"air-untuk-pokok-misi.webp",width:1056,height:594,alt:"Di meja pondok, Bekas A tinggi dan sempit, Bekas B rendah dan lebar. Suku, Aina dan Adam melihat kedua-dua bekas air, satu cawan kosong dan satu pokok.",
 labels:["Bekas A: tinggi dan sempit","Bekas B: rendah dan lebar"]},
 ending:{url:BASE+"air-untuk-pokok-misi-berjaya.webp",width:1056,height:594,alt:"Di pondok yang sama, kedua-dua bekas dan cawan kini kosong. Pokok yang sama sudah disiram.",
 labels:["Bekas A: 4 cawan","Bekas B: 6 cawan"]}
};
export function sukatanDraftArt(kind,ending,live){
 return !live&&kind==="sukat-cecair"?AIR[ending?"ending":"opening"]:undefined;
}
