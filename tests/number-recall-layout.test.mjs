import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {NUMBER_REVIEW} from "../src/lib/numberChapterReview.mjs";
const read=p=>readFileSync(new URL("../src/components/"+p+".jsx",import.meta.url),"utf8");
test("all fifteen chapter items have an audited recall layout",()=>{
 const layout={
 "Banyak dan Sedikit":"admin/NumberChapterReview","Kenali 1 hingga 10":"lesson/KenaliTenJourney","Kenali Sifar":"lesson/KenaliSifarJourney","Tulis 0 hingga 10":"admin/NumberBatchReview","Kombinasi Nombor":"admin/NumberBatchReview","Kenali 11 hingga 20":"lesson/KenaliTwentyJourney","Tulis 11 hingga 20":"lesson/TulisTwentyJourney","Kenali 21 hingga 100":"lesson/KenaliHundredJourney","Kenali Nilai Tempat dan Nilai Digit":"lesson/PlaceValueMissionPreview","Lebih atau Kurang":"lesson/LebihKurangJourney","Susunan Nombor":"lesson/SusunanNomborPreview","Pola Nombor":"lesson/PolaNomborDraftPreview","Kenali Anggaran":"lesson/KenaliAnggaranDraftPreview","Kenali Bundar":"admin/NumberChapterReview",Selesaikan:"admin/NumberBatchReview"
 };
 assert.deepEqual(Object.keys(layout).sort(),Object.keys(NUMBER_REVIEW).sort());
 for(const [title,f] of Object.entries(layout)) assert.match(read(f),/<Recall(Card|Reveal)/,title);
});
test("rambutan markings and pairing lines are separate from revealing or progressing",()=>{
 const card=read("lesson/RecallCard");
 assert.match(card,/revealed&&onNext/);
 assert.match(card,/revealed&&Array.from\(\{length:4\}/);
 assert.match(card,/fruit\("atas",i\)/);assert.match(card,/fruit\("bawah",i\)/);
 const fruits=card.slice(card.indexOf("export function RambutanPairs"));
 assert.match(fruits,/onClick=\{\(\)=>setMarks/);
 assert.doesNotMatch(fruits,/onReveal|onNext/);
 assert.match(read("admin/NumberChapterReview"),/<RambutanPairs revealed=\{reveal\}/);
});
test("counting lessons do not turn the illustration; existing voice follows answer reveal",()=>{
 for(const name of ["KenaliTenJourney","KenaliTwentyJourney","KenaliHundredJourney"]){
   assert.doesNotMatch(read("lesson/"+name),/rotateY|kh-flip-inner/);
 }
 assert.match(read("lesson/KenaliTenJourney"),/flipped\?"flash-front":"total-"\+flashCount/);
 assert.match(read("lesson/KenaliTwentyJourney"),/revealed\?"flash":"total-"\+current.number/);
 assert.match(read("lesson/KenaliSifarJourney"),/visual\?\.type==="zero_container"\?<RecallReveal/);
});
