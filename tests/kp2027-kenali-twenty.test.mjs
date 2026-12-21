import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {stages,word,place,realSteps,scripts,quiz,optionLabel,right,retry} from "../src/lib/kp2027KenaliTwenty.mjs";
const code=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("Tujuh bahagian dan istilah Malaysia untuk 11–20",()=>{
 assert.deepEqual(stages,["Sapaan","Misi","Teroka","Cuba","Ingat","Pengukuhan","Misi Berjaya"]);
 assert.equal(word(11),"sebelas");assert.equal(word(20),"dua puluh");
 assert.equal(new Set(Array.from({length:10},(_,i)=>word(i+11))).size,10);
 assert.equal(realSteps.length,3);
});
test("Guli tidak bertukar bilangan ketika kumpul; sa kosong pada 20",()=>{
 for(let n=10;n<=20;n++){const {tens,ones}=place(n);assert.equal(10*tens+ones,n);assert.ok(ones<10);}
 assert.deepEqual(place(19),{tens:1,ones:9});
 const before=10+place(19).ones+1;
 assert.deepEqual(place(before),{tens:2,ones:0});
 assert.match(scripts.travel,/kesemua sepuluh/);
 assert.match(scripts.zero20,/tiada guli di sini/i);
 assert.match(scripts.zero20,/sifar sa.*dua puluh guli/i);
 assert.match(scripts.tens20,/setiap kumpulan ada sepuluh guli/i);
 assert.throws(()=>place(21));assert.throws(()=>place(16.5));
});
test("Soalan unik, pilihan sah, jawapan bercampur dan maklum balas khusus",()=>{
 assert.equal(new Set(quiz.map(q=>q.id)).size,5);
 assert.equal(new Set(quiz.map(q=>q.answer)).size,3);
 for(const q of quiz){
   assert.equal(q.n,q.options[q.answer]);assert.equal(new Set(q.options).size,3);
   assert.ok(q.options.every(n=>n>=11&&n<=20));assert.ok(!q.ask.includes(q.why));
   assert.match(right(q),/^Betul!/);assert.match(retry(q),/^Cuba lagi/);
   if(!q.picture&&q.object)assert.ok(!q.ask.includes(word(q.n)));
 }
 assert.deepEqual([0,1,2].map(optionLabel),["Pilihan pertama","Pilihan kedua","Pilihan ketiga"]);
});
test("Pratonton menggunakan slot asal di bawah AdminRoute tanpa hook rekod murid",()=>{
 const app=code("src/App.jsx"),preview=code("src/components/lesson/Kp2027TwentyReview.jsx");
 const admin=app.slice(app.indexOf("<Route element={<AdminRoute"),app.indexOf("{/* Shared layout routes */}"));
 assert.match(admin,/\/admin\/content-studio\/kenali-11-20/);
 assert.match(preview,/TWENTY_LESSON_ID/);
 assert.doesNotMatch(preview,/onCoreComplete|onBonusComplete|saveProgress|base44\.entities/i);
 assert.match(preview,/twentyAsset\(v,hashes\[k\]\)/);
 assert.match(preview,/NumberMissionFrame/);assert.doesNotMatch(preview,/PaperWritingExample/);
});

test("Suku dan bekas guli kelihatan sejak Sapaan; Misi tidak menyebut sebiji atau membocorkan 13",()=>{
 const preview=code("src/components/lesson/Kp2027TwentyReview.jsx");
 assert.match(preview,/stage===0[\s\S]*?<KenaliTwentyStory/);
 assert.match(preview,/<KenaliTwentyStory focusMarbles\/>/);
 assert.match(scripts.mission,/bekas kanan/);
 assert.doesNotMatch(scripts.mission,/sebiji|tiga belas|\b13\b/i);
 assert.match(scripts.tap11,/sebiji dahulu/);
 assert.match(scripts.tap13,/bekas Suku tadi/);
});

test("Manifest lengkap dan setiap klip baharu tepat dengan teks yang diluluskan",async()=>{
 const {voiceScripts,reviewQuestionTracks}=await import("../src/lib/kp2027KenaliTwenty.mjs");
 const {twentyRecorded}=await import("../src/lib/kp2027KenaliTwentyRecorded.mjs");
 const scripts=voiceScripts();
 assert.deepEqual(Object.keys(twentyRecorded).sort(),Object.keys(scripts).sort());
 for(const [key, line] of Object.entries(scripts)){
   assert.equal(twentyRecorded[key].script,line);
   assert.equal(twentyRecorded[key].voice,"Leda");
 }
 for(const q of quiz){
   const tracks=reviewQuestionTracks(q);
   assert.equal(tracks[0].key,"question-"+q.id);
   assert.deepEqual(tracks.slice(1).map(x=>x.option),[0,1,2]);
   assert.deepEqual(tracks.slice(1).map(x=>x.key),q.options.map((n,i)=>q.picture?"picture-"+i:q.id==="symbol"?"ordinal-"+i:"number-"+n));
   assert.ok(tracks.every(t=>!t.key.startsWith("right-")&&!t.key.startsWith("retry-")));
 }
});

test("Guli baharu di luar sebelum tindakan; soalan ingat semula mendahului pindahan",()=>{
 const page=code("src/components/lesson/Kp2027TwentyReview.jsx");
 assert.match(page,/travel==="idle"&&marks===0&&[\s\S]*?data-sa-before[\s\S]*?Ketik guli baharu/);
 assert.match(page,/marks===0\?"add20":thought\?"gather":"gatherRecall"/);
 assert.match(page,/marks===1&&!thought[\s\S]*?Saya sudah fikir/);
 assert.match(page,/marks===1&&thought[\s\S]*?Kumpulkan sepuluh guli/);
 assert.match(scripts.add20,/sembilan guli/);
 assert.match(scripts.gatherRecall,/tambah satu, jadi sepuluh/);
 assert.match(scripts.gather,/kesemua sepuluh/);
});

test("Sapaan menyatakan tajuk secara visual dan dalam audio sebelum Misi",async()=>{
 const {lessonTopic}=await import("../src/lib/kp2027KenaliTwenty.mjs");
 const page=code("src/components/lesson/Kp2027TwentyReview.jsx");
 assert.equal(lessonTopic.title,"Kenali Nombor 11 hingga 20");
 assert.match(scripts.start,/hari ini kita belajar nombor sebelas hingga dua puluh/i);
 assert.match(page,/data-sapaan-topic[\s\S]*lessonTopic.title/);
 assert.match(page,/introAttempted.current=true;playGreeting\(\)/);
 assert.match(page,/onComplete:\(\)=>setIntroState\("done"\)/);
 assert.match(page,/onFailure:\(\)=>setIntroState\("blocked"\)/);
 assert.match(page,/onClick=\{\(\)=>go\(1\)\} disabled=\{introWaiting\}>Ke Misi/);
 assert.match(page,/Dengar sapaan Suku":"Dengar semula/);
 assert.doesNotMatch(page,/setIntroState\("done"\);go\(1\)/);
});

test("Kenali menyemak kuantiti; pratonton Tulis menggunakan kad asal secara pilihan",async()=>{
 const app=code("src/App.jsx"),kenal=code("src/components/lesson/Kp2027TwentyReview.jsx");
 const tulis=code("src/components/lesson/Kp2027TulisTwentyReview.jsx");
 const catalog=await import("../src/lib/tulisTwentyCatalogStatus.mjs");
 const review=await import("../src/lib/numberChapterReview.mjs");
 const rows=JSON.parse(code("src/data/numberPublishedReviewSnapshots.json"));
 const {readTulisRows}=await import("../base44/shared/tulisTwentyRelease.mjs");
 const saved=review.NUMBER_REVIEW["Tulis 11 hingga 20"];
 assert.equal(saved.id,catalog.TULIS_LESSON_ID);
 assert.notEqual(saved.id,review.NUMBER_REVIEW["Kenali 11 hingga 20"].id);
 assert.ok(readTulisRows(rows[saved.version]));
 assert.match(kenal,/Kad Ingat · Kira dan sebut/);
 assert.match(kenal,/Semak nombor/);
 assert.match(kenal,/stage===6[\s\S]*Sambung ke Tulis 11–20/);
 assert.match(tulis,/TulisTwentyJourney[\s\S]*sukuAudio=[\s\S]*preview/);
 assert.doesNotMatch(tulis,/onCoreComplete|onBonusComplete/);
 assert.match(app.slice(app.indexOf("<Route element={<AdminRoute"),app.indexOf("{/* Shared layout routes */}")),/content-studio\/tulis-11-20/);
});

test("Sorotan tindakan seterusnya tidak mendahului arahan semasa",async()=>{
 const {twentyNextCue}=await import("../src/lib/kp2027KenaliTwenty.mjs");
 const base={ready:true,enabled:true,hasClip:true,heard:false,failed:false,speaking:false};
 assert.equal(twentyNextCue(base),undefined);
 assert.equal(twentyNextCue({...base,heard:true,speaking:true}),undefined);
 assert.equal(twentyNextCue({...base,heard:true}),"ready");
 assert.equal(twentyNextCue({...base,enabled:false}),"quiet");
 assert.equal(twentyNextCue({...base,failed:true}),"quiet");
 assert.equal(twentyNextCue({...base,heard:true,disabled:true}),undefined);
 const page=code("src/components/lesson/Kp2027TwentyReview.jsx");
 assert.match(page,/data-suku-next=\{disabled\|\|secondaryAction\?undefined:nextCue\}/);
 assert.match(page,/Lihat guli di luar/);
 assert.match(page,/heardCue===stepCueToken/);
});

test("Soalan 4 membaca kedudukan pilihan, bukan nama angka sasaran",async()=>{
 const {reviewQuestionTracks,twentyOptionAudioKey}=await import("../src/lib/kp2027KenaliTwenty.mjs");
 const {twentyRecorded}=await import("../src/lib/kp2027KenaliTwentyRecorded.mjs");
 const q=quiz[3];
 assert.equal(q.id,"symbol");
 assert.match(q.ask,/lima belas/i);
 const keys=["ordinal-0","ordinal-1","ordinal-2"];
 assert.deepEqual(reviewQuestionTracks(q).slice(1).map(x=>x.key),keys);
 assert.deepEqual(q.options.map((n,i)=>twentyOptionAudioKey(q,n,i)),keys);
 assert.deepEqual(keys.map(k=>twentyRecorded[k].script),["Pilihan pertama.","Pilihan kedua.","Pilihan ketiga."]);
 assert.match(code("src/components/lesson/Kp2027TwentyReview.jsx"),/listen\(twentyOptionAudioKey\(q,n,i\)/);
});
