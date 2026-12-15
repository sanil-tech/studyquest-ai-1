export const MASS_GUIDE_COPY=Object.freeze({
 setup:"Mula dengan dua piring kosong yang sama tinggi. Letak kantung merah di piring kiri. Piring kantung turun kerana kantung lebih berat daripada piring kosong.",
 balance:"Berapa kiub sama berat dengan kantung merah? Tambah kiub yang sama jisim, satu demi satu, pada piring kanan. Apabila kedua-dua piring sama tinggi, berhenti dan kira kiub.",
 compare:"Kantung merah seimbang dengan lima kiub. Kantung hijau seimbang dengan tiga kiub. Kita boleh banding bilangannya kerana setiap kiub sama jisim. Tiga kurang daripada lima, jadi kantung hijau lebih ringan.",
 practice:"Berapa kiub sama berat dengan kantung merah? Tambah satu kiub pada piring kanan setiap kali. Berhenti apabila kedua-dua piring sama tinggi.",
 final:"Lihat kedua-dua piring. Adakah piring kantung dan piring kiub sudah sama tinggi?",
});
const muted=new Set(["teroka-0","teroka-1","teroka-2","cuba-0-0","cuba-0-0-cuba","cuba-0-5","cuba-1-2-pilihan-0","cuba-1-2-pilihan-1","soalan-2-pilihan-0","soalan-2-pilihan-1","soalan-2-pilihan-2"]);
export function prepareMassPreview(media,live=false){
 if(live||media?.kind!=="ukur-jisim")return media;
 const explore=media.explore.map((e,i)=>i<3?{...e,say:[MASS_GUIDE_COPY.setup,MASS_GUIDE_COPY.balance,MASS_GUIDE_COPY.compare][i]}:e);
 const practice=media.practice.map((e,i)=>i===0?{...e,prompt:MASS_GUIDE_COPY.practice,steps:e.steps.map((s,j)=>j===0?{...s,say:MASS_GUIDE_COPY.practice}:s.target==="Sudah seimbang"?{...s,say:MASS_GUIDE_COPY.final}:s)}:e);
 const clips=Object.fromEntries(Object.entries(media.clips||{}).filter(([slot])=>!muted.has(slot)));
 const choiceTakes=Object.fromEntries(Object.entries(media.choiceTakes||{}).filter(([slot])=>slot!=="cuba-1-2"&&slot!=="cuba-0-0"&&slot!=="cuba-0-5"&&slot!=="soalan-2"));
 return {...media,explore,practice,clips,choiceTakes,massPreview:true};
}
export function equalMassState(count,target){
 const safe=Math.min(target,Math.max(0,count));
 return {count:safe,tilt:target>0?safe/target-1:0,balanced:safe===target};
}
