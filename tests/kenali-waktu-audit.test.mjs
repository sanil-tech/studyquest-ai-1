import test from 'node:test';
import assert from 'node:assert/strict';
import {KENALI_WAKTU_DRAFT as d} from '../src/data/kssr/kenaliWaktuDraft.mjs';
import {KW_REQUIRED_CLIPS,KW_MIDNIGHT_TEXT,KW_SHORT_CUBA,KW_ROUTINE_INTRO,kwRoutineNarration,narratedCue,kwNarrationRate} from '../src/lib/kenaliWaktuAudit.mjs';
import {TIME_PERIODS,TIME_DIAL_INTRO} from '../src/lib/kenaliWaktuDial.mjs';

test('Penambahbaikan audit mempunyai ilustrasi, arahan dan semua klip dalam rekod versi',()=>{
 const media=d.story.sukuJourney;
 assert.deepEqual(Object.keys(media.clips).sort(),KW_REQUIRED_CLIPS.filter(k=>!/^(?:soalan|betul)-[0-4](?:-|$)/.test(k)).sort());
 assert.equal(KW_REQUIRED_CLIPS.filter(k=>/^soalan-\d+-(stem|pilihan-\d+)$/.test(k)).length,50);
 assert.equal(KW_REQUIRED_CLIPS.filter(k=>!/^soalan-\d+-(stem|pilihan-\d+)$/.test(k)).length,48);
 assert.ok(Object.values(media.clips).every(s=>s.startsWith('https://media.base44.com/files/public/')));
 assert.match(media.siangMalam[0],/siang/); assert.match(media.siangMalam[1],/malam/i);
 assert.ok(media.explore[3].includes(KW_MIDNIGHT_TEXT));
 assert.match(media.sayPicture.prompt,/Sebut/);
 assert.match(media.sayPicture.response,/layang-layang pada waktu petang/);
 assert.equal(TIME_PERIODS.length,4);
 assert.equal(TIME_DIAL_INTRO,KW_SHORT_CUBA);
});
test('Sorotan bergerak hanya selepas narasi semasa tamat; senyap kekal statik',()=>{
 assert.equal(narratedCue({voice:true,slot:'pagi',status:'playing'}),undefined);
 assert.equal(narratedCue({voice:true,slot:'pagi',status:'ended'}),'ready');
 assert.equal(narratedCue({voice:true,slot:'pagi',status:'blocked'}),'quiet');
 assert.equal(narratedCue({voice:true,slot:'pagi',status:undefined}),undefined);
 assert.equal(narratedCue({voice:false,slot:'pagi',status:'ended'}),'quiet');
});

test('Arahan yang lebih padat dibaca lebih perlahan tanpa mengubah klip sebutan waktu',()=>{
 for(const slot of ['opening','siang-malam','ingat','ingat-1','cerita-gambar','soalan-5','soalan-8'])assert.ok(kwNarrationRate(slot)<1);
 for(const slot of ['cuba','dial-petang','teroka-0','teroka-1'])assert.equal(kwNarrationRate(slot),1);
});

test('Setiap muka depan Kad Ingat ada suara, dan bonus membezakan siang serta tengah malam',()=>{
 const media=d.story.sukuJourney;
 assert.ok(media.clips["ingat-teka"]);
 assert.match(d.questions[1].stem,/Bayang-bayang tiang sangat pendek/);
 assert.equal(d.questions[5].options[d.questions[5].correct_index],"Pagi dan tengah hari");
 assert.equal(d.questions[8].options[d.questions[8].correct_index],"Malam");
 assert.deepEqual(d.questions.map(q=>q.round),[...Array(5).fill("core"),...Array(5).fill("practice")]);
});

test('Perbandingan siang dan malam menggunakan gambar khas, berasingan daripada babak cerita',()=>{
 const pics=d.story.sukuJourney.compareArt;
 assert.deepEqual(pics.map(p=>p.label),["Siang","Malam"]);
 assert.notEqual(pics[0].url,pics[1].url);
 assert.match(pics[0].alt,/Matahari/); assert.match(pics[1].alt,/Bulan dan bintang/);
 assert.ok(pics.every(p=>p.url.startsWith("https://media.base44.com/images/public/")));
});

test('Arahan rutin berbunyi selepas contoh jawapan dan sebelum pilihan murid',()=>{
 const media=d.story.sukuJourney;
 assert.equal(media.routineIntro,KW_ROUTINE_INTRO);
 assert.equal(kwRoutineNarration({period:null,introReady:false}),"cerita-jawapan");
 assert.equal(kwRoutineNarration({period:null,introReady:true}),"rutin-arahan");
 assert.ok(media.clips["rutin-arahan"]);
 assert.equal(kwRoutineNarration({period:"petang",introReady:true}),"rutin-petang");
 assert.ok(kwNarrationRate("rutin-arahan")<1);
});

test('Soalan rutin ikut pilihan empat waktu dengan audio, tanpa menambah soalan bermarkah',()=>{
 const media=d.story.sukuJourney;
 assert.deepEqual(Object.keys(media.routineQuestions),TIME_PERIODS.map(p=>p.id));
 for(const period of TIME_PERIODS){
   assert.equal(media.routineQuestions[period.id],"Waktu "+period.title.toLowerCase()+". Apa yang biasa kamu buat?");
   assert.ok(media.clips["rutin-"+period.id]);
   assert.equal(kwNarrationRate("rutin-"+period.id),.88);
 }
 assert.equal(d.questions.length,10);
});
