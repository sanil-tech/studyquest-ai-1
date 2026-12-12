import {round,square,strip} from "./pecahanTahun1.mjs";

// Keep the existing assessment bank and story package unchanged. These are unscored Cuba cards.
const text={
  "half-compare": "Lihat Kad A dan Kad B. Sentuh kad yang ada dua bahagian sama besar.",
  "half-compare-retry": "Cuba lagi. Cari kad yang garisnya tepat di tengah.",
  "half-compare-correct": "Betul! Dua bahagian pada Kad B sama besar.",
  "half-transfer": "Lihat kad baharu ini. Sentuh satu bahagian untuk tunjuk satu perdua.",
  "half-transfer-correct": "Betul! Kamu warnakan satu daripada dua bahagian sama besar. Itulah satu perdua.",
  "quarter-transfer": "Lihat kad baharu ini. Sentuh satu jalur untuk tunjuk satu perempat.",
  "quarter-transfer-correct": "Betul! Kamu warnakan satu daripada empat jalur sama besar. Itulah satu perempat.",
  "quarter-pair-transfer": "Lihat kad bulat ini. Warnakan dua perempat. Sentuh dua bahagian.",
  "quarter-pair-transfer-correct": "Betul! Dua daripada empat bahagian sama besar berwarna. Itulah dua perempat.",
  "quarter-three-transfer": "Sentuh satu bahagian lagi. Tunjukkan tiga perempat.",
  "quarter-three-transfer-correct": "Betul! Tiga daripada empat bahagian sama besar berwarna. Itulah tiga perempat."
};
const clip=(id)=>({slot:"cuba-"+id,text:text[id]});
const mark=(id,board,target,retain=false)=>({
 kind:"mark",board,target,retain,prompt:clip(id),correct:clip(id+"-correct"),
});
const contrast={
 kind:"compare",options:[
  {...strip(2),unequal:true},strip(2),
 ],
 answer:1,prompt:clip("half-compare"),retry:clip("half-compare-retry"),correct:clip("half-compare-correct"),
};
const quarterCircle=round(4);
export const PECAHAN_CUBA_KENDIRI=Object.freeze({
 "satu-perdua":[contrast,mark("half-transfer",square(2,[],"diagonal"),1)],
 "satu-perempat":[mark("quarter-transfer",strip(4,[],"horizontal"),1)],
 "dua-tiga-perempat":[mark("quarter-pair-transfer",quarterCircle,2),mark("quarter-three-transfer",quarterCircle,3,true)],
});
export const pecahanCubaScripts=Object.freeze(Object.entries(PECAHAN_CUBA_KENDIRI).flatMap(([mission,cards])=>
 cards.flatMap(card=>[card.prompt,card.retry,card.correct].filter(Boolean).map(clip=>({mission,id:mission+"--"+clip.slot,...clip})))
));
export function describePecahanCompareCard({unequal}){
 return unequal?"Garisan tegak lebih dekat dengan tepi kiri kad.":"Garisan tegak berada di tengah kad.";
}
export function togglePecahanPart(selected,index,total){
 if(!Number.isInteger(index)||index<0||index>=total)return selected;
 return selected.includes(index)?selected.filter(value=>value!==index):[...selected,index];
}
