import {JAM_GREETING,JAM_STORY_ART} from "./kenaliJamDraft.mjs";
import {KALENDAR_LEDA_CLIPS} from "./bab5KalendarLeda.mjs";
import {SELESAI_LEDA_CLIPS} from "./bab5SelesaikanLeda.mjs";
import {calendarAuditPresentation} from "./calendarAuditPresentation.mjs";
import {BAB5_MEDIA_COMPLETE,bab5ReleaseForKind} from "../../../base44/shared/bab5Release.mjs";
export const CALENDAR="hari-minggu-bulan", TIME_PROBLEMS="selesaikan-masa";
const CALENDAR_STORY_ART=Object.freeze({
 opening:{url:"https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/d0de2d769d898df55164d1cbf8b88934_StudyQuest_Rahsia_Peta_Kalendar_Misi.png",alt:"Suku menunjuk tiga kad kosong di pondok: Hari, Minggu dan Bulan. Peta rahsia masih berlipat di atas meja."},
 ending:{url:"https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/d0d861c00efb30fcedc1575209582925_StudyQuest_Rahsia_Peta_Kalendar_Berjaya.png",alt:"Kad Hari: Isnin hingga Ahad. Kad Minggu: 7 hari. Kad Bulan: 12 bulan. Peta terbuka dan menunjukkan jalan ke pondok seterusnya."}
});
// Use the same pondok/table shot in both states; the cards are real, legible UI.
const INVITATION_SCENE=Object.freeze({url:JAM_STORY_ART.ending.url,alt:"Suku menunjuk ke meja kayu di pondok tepi laut."});
const INVITATION_STORY_ART=Object.freeze({opening:INVITATION_SCENE,ending:INVITATION_SCENE});
export const DAYS=["Isnin","Selasa","Rabu","Khamis","Jumaat","Sabtu","Ahad"];
export const MONTHS=["Januari","Februari","Mac","April","Mei","Jun","Julai","Ogos","September","Oktober","November","Disember"];
const d=(i,n=3)=>Array.from({length:n},(_,j)=>DAYS[(i+j+7)%7]);
const m=(i,n=3)=>Array.from({length:n},(_,j)=>MONTHS[(i+j+12)%12]);
const strip=(items,labels=[],focus=null)=>({kind:"strip",items,labels,focus});
const clock=(hour,minute,scene,focus)=>({kind:"clock",reading:{hour,minute},scene,focus});
const timetable=(items)=>({kind:"timetable",items});
const ex=(title,beats)=>({title,beats:beats.map(([copy,visual])=>({copy,visual}))});
const choices=(prompt,visual,options,answer,feedback,hint)=>({prompt,visual,options,correct:options.indexOf(answer),feedback,hint});
const recall=(front,visual,term,definition)=>({front,visual,term,definition});
const weekly=timetable([["Isnin","Baca buku"],["Selasa","Lukis"],["Rabu","Tanam benih"]]);
const open=timetable([["Hari","Selasa hingga Khamis"],["Mula","Pukul 9 pagi"],["Tutup","Pukul 5 petang"]]);
export const KALENDAR_EXPLORE=[
 ex("Hari dan minggu",[
  ["Satu minggu ada tujuh hari.",strip(DAYS)],
  ["Sebut bersama Suku: Isnin, Selasa, Rabu, Khamis.",strip(DAYS,[],[0,1,2,3])],
  ["Sambung: Jumaat, Sabtu, Ahad.",strip(DAYS,[],[4,5,6])],
  ["Selepas Ahad, kita kembali ke Isnin.",strip(d(5,4),[],2)],
  ["Tujuh hari berturut-turut juga satu minggu, walaupun kita mula pada Khamis.",strip(d(3,7))]
 ]),
 ex("Semalam, hari ini, esok dan lusa",[
  ["Hari ini Selasa.",strip(d(0,4),["Semalam","Hari ini","Esok","Lusa"],1)],
  ["Semalam ialah satu hari sebelum hari ini. Semalam Isnin.",strip(d(0,4),["Semalam","Hari ini","Esok","Lusa"],0)],
  ["Esok ialah satu hari selepas hari ini. Esok Rabu.",strip(d(0,4),["Semalam","Hari ini","Esok","Lusa"],2)],
  ["Lusa ialah dua hari selepas hari ini. Lusa Khamis.",strip(d(0,4),["Semalam","Hari ini","Esok","Lusa"],3)],
  ["Selasa berada di antara Isnin dengan Rabu.",strip(d(0,3),[],1)]
 ]),
 ex("Bulan dalam setahun",[
  ["Satu tahun ada dua belas bulan. Januari bulan pertama.",strip(m(0,6),["1","2","3","4","5","6"],0)],
  ["Sebut bersama Suku: Januari, Februari, Mac, April, Mei, Jun.",strip(m(0,6),["1","2","3","4","5","6"],[0,1,2,3,4,5])],
  ["Sambung: Julai, Ogos, September, Oktober, November, Disember.",strip(m(6,6),["7","8","9","10","11","12"],[0,1,2,3,4,5])],
  ["Sebelum Mei ialah April. Selepas Mei ialah Jun.",strip(m(3),[],1)],
  ["Selepas Disember ialah Januari dalam tahun baharu.",strip(m(10),[],2)]
 ]),
 ex("Jadual aktiviti",[
  ["Pada baris Selasa, ada aktiviti melukis.",weekly],
  ["Hari Rabu, kita tanam benih. Satu baris menunjukkan satu hari dan aktivitinya.",weekly]
 ])
];
export const SELESAI_EXPLORE=[
 ex("Lihat jam pada kad",[
  ["Aina menyiram bunga. Apakah waktu pada jam?",clock(8,15,"pagi")],
  ["Jarum panjang di nombor tiga. Itu suku.",clock(8,15,"pagi","long")],
  ["Jarum pendek sudah melepasi lapan. Sebut pukul lapan suku.",clock(8,15,"pagi","short")]
 ]),
 ex("Lihat gambar dan jam",[
  ["Adam membaca buku. Di luar gelap dan ada bulan. Waktu itu malam.",clock(8,30,"malam")],
  ["Jam menunjukkan pukul lapan setengah. Adam membaca pada pukul lapan setengah malam.",clock(8,30,"malam")]
 ]),
 ex("Cari hari dengan jalur",[
  ["Hari ini Khamis. Lusa, Aina menanam benih. Hari apakah itu?",strip(d(3),["Hari ini","Esok","Lusa"])],
  ["Mula pada Khamis. Gerak satu petak ke Jumaat. Itu esok.",strip(d(3),["Hari ini","Esok","Lusa"],1)],
  ["Gerak satu petak lagi ke Sabtu. Lusa ialah Sabtu.",strip(d(3),["Hari ini","Esok","Lusa"],2)]
 ]),
 ex("Cari bulan dan baca jadual",[
  ["Hari Sukan diadakan selepas bulan Jun. Lihat jalur bulan.",strip(m(4),[],1)],
  ["Selepas Jun ialah Julai. Hari Sukan diadakan pada bulan Julai.",strip(m(4),[],2)],
  ["Pondok dibuka dari Selasa hingga Khamis. Senaraikan Selasa, Rabu dan Khamis.",open],
  ["Pada baris Mula, tertulis pukul sembilan pagi. Itulah waktu pondok dibuka.",open]
 ])
];
const wh=["Hari ini","Esok","Lusa"];
const today=["Semalam","Hari ini","Esok"];
export function moveCalendarCursor(cursor,picked,stepLength){
 return picked===cursor+1&&picked<=stepLength?picked:cursor;
}
export const KALENDAR_CUBA=[
 choices("Sentuh hari selepas Ahad.",strip(["Sabtu","Ahad","?"],[],1),["Isnin","Sabtu","Selasa"],"Isnin","Selepas Ahad ialah Isnin.","Ikut urutan satu petak ke hadapan."),
 {...choices("Hari ini Sabtu. Lusa hari apa?",strip(["Sabtu","Ahad","Isnin"],wh,0),["Jumaat","Ahad","Isnin"],"Isnin","Esok Ahad. Lusa Isnin.","Gerak satu petak sahaja dahulu."),steps:["Sentuh petak esok.","Sekarang sentuh petak lusa."]},
 choices("Sentuh bulan selepas Ogos.",strip(["Julai","Ogos","?"],[],1),["Oktober","September","Julai"],"September","Selepas Ogos ialah September.","Pilih bulan yang datang satu petak selepas Ogos."),
 choices("Lihat jadual. Hari apa kita melukis?",weekly,["Rabu","Isnin","Selasa"],"Selasa","Aktiviti melukis ada pada baris Selasa.","Cari Lukis, kemudian lihat nama hari pada baris yang sama.")
];
export const SELESAI_CUBA=[
 choices("Bilakah Aina menyiram bunga?",clock(7,15,"pagi"),["pukul 8 suku pagi","pukul 7 suku pagi","pukul 7 setengah pagi"],"pukul 7 suku pagi","Jam menunjukkan pukul tujuh suku. Gambar menunjukkan pagi.","Lihat jarum panjang dahulu, kemudian jarum pendek."),
 choices("Bilakah Adam membaca buku?",clock(9,30,"malam"),["pukul 9 setengah pagi","pukul 9 suku malam","pukul 9 setengah malam"],"pukul 9 setengah malam","Jam menunjukkan pukul sembilan setengah dan gambar menunjukkan malam.","Lihat jam. Kemudian lihat bulan di luar tingkap."),
 choices("Hari ini Jumaat. Lusa, Aina ke pondok. Hari apa?",strip(["Jumaat","Sabtu","?"],wh,0),["Ahad","Sabtu","Isnin"],"Ahad","Lusa ialah Ahad. Selepas Jumaat ialah Sabtu, kemudian Ahad.","Gerak dua petak dari Jumaat."),
 choices("Hari Sukan selepas bulan Mac. Bulan apakah itu?",strip(["Februari","Mac","?"],[],1),["Mei","Februari","April"],"April","Selepas Mac ialah April.","Ikut jalur sebulan ke hadapan.")
];
export const KALENDAR_RECAP=[
 recall("Berapa hari dalam satu minggu?",strip(DAYS),"Tujuh hari","Ada tujuh hari dalam satu minggu."),
 recall("Hari ini Rabu. Apakah hari esok dan lusa?",strip(["Rabu","?","?"],wh,0),"Esok Khamis. Lusa Jumaat.","Esok satu hari selepas hari ini. Lusa dua hari selepas hari ini."),
 recall("Berapa bulan dalam setahun?",strip(MONTHS,MONTHS.map((_,i)=>String(i+1))),"Dua belas bulan","Januari bulan pertama. Disember bulan kedua belas."),
 recall("Bulan selepas Disember?",strip(["November","Disember","?"],[],1),"Januari","Januari ialah bulan pertama dalam tahun baharu.")
];
export const SELESAI_RECAP=[
 recall("Sebut waktu pada jam.",clock(4,15),"pukul 4 suku","Jarum panjang di 3. Jarum pendek baru melepasi 4."),
 recall("Sebut waktu. Lihat jam dan suasana.",clock(8,30,"malam"),"pukul 8 setengah malam","Jarum panjang di 6. Jarum pendek di tengah antara 8 dengan 9. Gambar menunjukkan malam."),
 recall("Hari ini Sabtu. Lusa hari apa?",strip(["Sabtu","Ahad","?"],wh,0),"Isnin","Lusa dua hari selepas hari ini."),
 recall("Bulan apa selepas Jun?",strip(["Mei","Jun","?"],[],1),"Julai","Gerak sebulan ke hadapan dari Jun.")
];
const q=(round, ...args)=>{const t=choices(...args);return {round,stem:t.prompt,options:t.options,correct_index:t.correct,explanation:t.feedback,visual:t.visual,retry:t.hint,tp_level:round==="core"?"TP2":"TP3"}};
const c=(...args)=>q("core",...args),b=(...args)=>q("practice",...args);
export const KALENDAR_QUIZ=[
 c("Aina mula mengira tujuh hari pada hari Sabtu. Apakah hari yang ketujuh?",strip(["Sabtu","Ahad","Isnin","Selasa","Rabu","Khamis","?"]),["Ahad","Jumaat","Sabtu"],"Jumaat","Sabtu ialah hari pertama. Jika dikira tujuh hari berturut-turut, hari ketujuh ialah Jumaat.","Kira dari Sabtu sebagai hari pertama. Gerak satu petak bagi setiap hari."),
 c("Hari ini Isnin. Semalam hari apa?",strip(["?","Isnin","Selasa"],today,1),["Ahad","Selasa","Sabtu"],"Ahad","Hari sebelum Isnin ialah Ahad.","Semalam ialah satu hari sebelum hari ini."),
 c("Hari manakah di antara Rabu dengan Jumaat?",strip(["Rabu","?","Jumaat"]),["Sabtu","Selasa","Khamis"],"Khamis","Selepas Rabu dan sebelum Jumaat ialah Khamis.","Pilih hari pada petak tengah."),
 c("Berapakah bilangan bulan dalam satu tahun?",strip(MONTHS,MONTHS.map((_,i)=>String(i+1))),["Tujuh","Dua belas","Sepuluh"],"Dua belas","Satu tahun ada dua belas bulan.","Ingat bilangan bulan dari Januari hingga Disember."),
 c("Apakah bulan sebelum Ogos?",strip(["?","Ogos","September"],[],1),["Jun","Oktober","Julai"],"Julai","Satu bulan sebelum Ogos ialah Julai.","Gerak satu petak ke belakang."),
 b("Hari ini Rabu. Lusa hari apa?",strip(["Rabu","Khamis","?"],wh,0),["Sabtu","Jumaat","Khamis"],"Jumaat","Esok Khamis. Lusa Jumaat.","Gerak dua petak dari Rabu."),
 b("Hari ini Ahad. Esok hari apa?",strip(["Ahad","?","Selasa"],wh,0),["Isnin","Sabtu","Rabu"],"Isnin","Hari selepas Ahad ialah Isnin.","Gerak satu petak dari Ahad."),
 b("Bulan ketiga namanya apa?",strip(["Januari","Februari","?"],["1","2","3"],2),["April","Februari","Mac"],"Mac","Januari pertama, Februari kedua dan Mac ketiga.","Sebut bulan satu demi satu dari Januari."),
 b("Apakah bulan selepas Disember?",strip(["November","Disember","?"],[],1),["Januari","Februari","November"],"Januari","Tahun baharu bermula dengan Januari.","Lihat bulan selepas bulan terakhir."),
 b("Lengkapkan jadual. Hari apa kita melakar peta?",timetable([["Jumaat","Kumpul daun"],["Hari belum diisi","Lakar peta"],["Ahad","Baca cerita"]]),["Sabtu","Khamis","Ahad"],"Sabtu","Sabtu berada selepas Jumaat dan sebelum Ahad. Jadi, kita melakar peta pada hari Sabtu.","Lihat petak kosong yang berada di antara Jumaat dengan Ahad.")
];
export const SELESAI_QUIZ=[
 c("Bilakah Aina menyiram bunga?",clock(10,15,"pagi"),["pukul 10 suku pagi","pukul 10 setengah pagi","pukul 11 suku pagi"],"pukul 10 suku pagi","Jarum panjang di 3 dan jarum pendek baru melepasi 10.","Lihat kedua-dua jarum jam."),
 c("Bilakah Adam membaca buku?",clock(8,30,"malam"),["pukul 8 setengah pagi","pukul 8 setengah malam","pukul 9 setengah malam"],"pukul 8 setengah malam","Jam menunjukkan pukul lapan setengah. Di luar sudah malam.","Lihat jam, kemudian lihat suasana di luar."),
 c("Hari ini Selasa. Lusa, Aina melawat nenek. Hari apa?",strip(["Selasa","Rabu","?"],wh,0),["Jumaat","Rabu","Khamis"],"Khamis","Esok Rabu. Lusa Khamis.","Gerak dua petak dari Selasa."),
 c("Persembahan selepas bulan September. Bulan apa?",strip(["Ogos","September","?"],[],1),["Oktober","Ogos","November"],"Oktober","Satu bulan selepas September ialah Oktober.","Gerak satu petak dari September."),
 c("Lihat jadual. Pukul berapa pondok dibuka?",open,["pukul 5 petang","pukul 9 pagi","pukul 9 malam"],"pukul 9 pagi","Baris Mula menunjukkan pukul sembilan pagi.","Cari baris Mula."),
 b("Aina berjalan pada waktu pagi. Pukul berapa?",clock(7,30,"pagi"),["pukul 7 suku","pukul 8 setengah","pukul 7 setengah"],"pukul 7 setengah","Jarum panjang di 6. Jarum pendek di antara 7 dengan 8.","Lihat jarum panjang, kemudian jarum pendek."),
 b("Lihat jadual. Apakah semua hari pondok dibuka?",open,["Selasa, Rabu dan Khamis","Selasa dan Khamis","Rabu dan Khamis"],"Selasa, Rabu dan Khamis","Dari Selasa hingga Khamis termasuk Rabu.","Sebut setiap hari dari mula hingga akhir."),
 b("Hari ini Jumaat. Esok, Adam ke perpustakaan. Hari apa?",strip(["Jumaat","?","Ahad"],wh,0),["Khamis","Sabtu","Ahad"],"Sabtu","Esok ialah satu hari selepas Jumaat.","Gerak satu petak dari Jumaat."),
 b("Keluarga Aina bercuti pada bulan terakhir tahun ini. Bulan apa?",strip(["Oktober","November","?","Januari"],[],2),["November","Januari","Disember"],"Disember","Disember ialah bulan terakhir dalam setahun.","Ingat bulan sebelum Januari dalam tahun baharu."),
 b("Lihat jadual. Pukul berapa pondok ditutup?",open,["pukul 5 petang","pukul 9 pagi","pukul 5 pagi"],"pukul 5 petang","Baris Tutup menunjukkan pukul lima petang.","Cari baris Tutup.")
];
export const NEXT_DEMO="Contoh seterusnya";
const NEXT_CUBA="Cuba seterusnya", NEXT_CARD="Kad seterusnya", BONUS="Nak cuba lagi? Jom jawab lima soalan bonus.";
function spoken(text){return text.replace(/\b(\d+)\b/g,(n)=>["sifar","satu","dua","tiga","empat","lima","enam","tujuh","lapan","sembilan","sepuluh","sebelas","dua belas"][+n]??n)}
const readAid=model=>model?.kind==="timetable"?model.items.map(row=>row.join(": ")+".").join(" "):"";
const promptWithAid=(copy,visual)=>[copy,readAid(visual),"Sentuh satu jawapan."].filter(Boolean).join(" ");
export function dayMonthScripts({storyText,mission,closing,explore,tasks,recap,questions}){
 const s={opening:[JAM_GREETING,storyText,mission].join(" "),closing,"bonus-intro":BONUS,"bonus-done":"Syabas! Semua soalan bonus selesai."};
 explore.forEach((e,i)=>e.beats.forEach((x,j)=>{
  const slot=`teroka-${i}-${j}`;
  const next="Tekan "+(j<e.beats.length-1?"Lihat langkah seterusnya":i<explore.length-1?NEXT_DEMO:"Pergi ke Cuba")+".";
  s[slot]=x.copy+" "+next;
  if(Array.isArray(x.visual.focus)){
   s[slot+"-mula"]=x.copy.split(":")[0]+".";
   x.visual.focus.forEach((k,z)=>s[slot+"-sebut-"+z]=x.visual.items[k]+".");
   s[slot+"-akhir"]=next;
  }
 }));
 tasks.forEach((x,i)=>{
  s[`cuba-${i}-stem`]=x.steps?x.prompt+" "+x.steps[0]:promptWithAid(x.prompt,x.visual);
  if(x.steps)s[`cuba-${i}-langkah`]=x.steps[1];
  x.options.forEach((o,j)=>s[`cuba-${i}-pilihan-${j}`]=o+".");
  s[`cuba-betul-${i}`]="Bagus! "+x.feedback+" Tekan "+(i<tasks.length-1?NEXT_CUBA:"Pergi ke Ingat")+".";
  s[`cuba-cuba-${i}`]="Cuba lagi. "+x.hint;
 });
 recap.forEach((x,i)=>{s[`ingat-teka-${i}`]=x.front+" Sentuh kad untuk semak.";s[`ingat-${i}`]=x.definition+" Tekan "+(i<recap.length-1?NEXT_CARD:"Pergi ke Pengukuhan")+".";});
 questions.forEach((x,i)=>{
  s[`soalan-${i}-stem`]=promptWithAid(x.stem,x.visual);
  x.options.forEach((o,j)=>s[`soalan-${i}-pilihan-${j}`]=o+".");
  s[`betul-${i}`]="Betul! "+x.explanation+" Tekan "+(i===4?"Selesai":i===9?"Selesai Bonus":"Soalan seterusnya")+".";
  s[`cuba-soalan-${i}`]="Cuba lagi. "+x.retry;
 });
 return Object.fromEntries(Object.entries(s).map(([k,v])=>[k,spoken(v)]));
}
export function timeChapterDraft({kind,subtopic,spCode,spTitle,skCode,skTitle,storyText,mission,closing,storyTitle,missionCards,explore,tasks,recap,questions,reference,spCodes,badgeName,iCanStatement}){
 const bundle={storyText,mission,closing,explore,tasks,recap,questions};
 const storyArt=kind===CALENDAR?CALENDAR_STORY_ART:INVITATION_STORY_ART;
 const scripts=dayMonthScripts(bundle),clips=kind===CALENDAR?KALENDAR_LEDA_CLIPS:SELESAI_LEDA_CLIPS;
 const profile=bab5ReleaseForKind(kind), releaseState=Object.keys(clips).length===profile.slots?BAB5_MEDIA_COMPLETE:"review-only";
 return {id:"kssr-m1-t5-"+kind,topicNumber:5,topic:"Masa dan Waktu",subtopic,skCode,skTitle,spCode,spTitle,title:subtopic,tpLevel:kind===CALENDAR?"TP2":"TP3",
 story:{text:storyText,dialogue:JAM_GREETING,helpContinuation:mission,imageUrl:storyArt.opening.url,
 sukuJourney:{format:"studio-suku-v1",kind,releaseState,completionMode:profile.scope,storyArt,storyTitle,missionCards,spCodes,explore,clips,scripts,bonusIntro:BONUS,reference,...(kind===CALENDAR?{calendarPresentation:calendarAuditPresentation}:{})}},
 iCanStatement,cpa:{concrete:{title:"Kad di pondok",explanation:mission},pictorial:{title:"Lihat rajah",explanation:explore[0].beats[0].copy},abstract:{title:"Ingat semula",explanation:recap[0].definition}},
 workedExample:{problem:explore[2].beats[0].copy,steps:explore[2].beats.map(x=>x.copy),commonMistake:"Pilih petunjuk pada petak yang salah.",correctReasoning:recap[2].definition},
 practice:{widget_type:"tap-choice",instruction:"Sentuh satu jawapan.",seed_data:{items:tasks}},questions,
 takeaway:{summaryPoints:recap.map(x=>x.definition),memoryTip:recap[0].definition,flashcards:recap},badgeName,celebrationMessage:closing};
}
export const KALENDAR_DRAFT=timeChapterDraft({kind:CALENDAR,subtopic:"Kenali Hari, Minggu dan Bulan",spCode:"5.1.3",spCodes:["5.1.3","5.1.4"],spTitle:"Menyatakan nama hari dalam seminggu mengikut urutan.",skCode:"5.1",skTitle:"Hari dan bulan",storyTitle:"Rahsia Peta Kalendar",storyText:"Suku jumpa peta rahsia di pondok. Laluan pada peta masih tersembunyi.",mission:"Jom lengkapkan tiga kad ini: hari, minggu dan bulan. Apabila semua kad siap, peta akan tunjukkan jalan!",closing:"Syabas! Kamu sudah susun hari dan bulan. Satu minggu ada tujuh hari. Satu tahun ada dua belas bulan. Lihat, peta sudah menunjukkan jalan ke pondok seterusnya. Terima kasih kerana membantu Suku!",missionCards:[["Hari","Isnin hingga Ahad"],["Minggu","7 hari"],["Bulan","12 bulan"]],explore:KALENDAR_EXPLORE,tasks:KALENDAR_CUBA,recap:KALENDAR_RECAP,questions:KALENDAR_QUIZ,reference:"Buku Teks Matematik Tahun 1 SK Jilid 2, m.s. 38–40",badgeName:"Penyusun Kalendar Suku",iCanStatement:"Saya boleh menyebut hari dan bulan mengikut turutan. Saya tahu satu minggu ada tujuh hari dan satu tahun ada dua belas bulan."});
export const SOLVE_TIME_DRAFT=timeChapterDraft({kind:TIME_PROBLEMS,subtopic:"Selesaikan",spCode:"5.3.1",spCodes:["5.3.1"],spTitle:"Menyelesaikan masalah melibatkan masa dan waktu.",skCode:"5.3",skTitle:"Penyelesaian masalah",storyTitle:"Jemputan pesta di pondok",storyText:"Aina dan Adam hendak menjemput kawan ke pesta benih. Tiga kad jemputan masih kosong.",mission:"Mari baca jam dan jalur hari atau bulan. Kemudian bantu siapkan kad jemputan.",closing:"Syabas! Kad jemputan sudah siap. Kamu sudah boleh membaca petunjuk masa dan waktu. Terima kasih!",missionCards:[["Waktu","pukul 7 suku pagi"],["Hari","Ahad"],["Bulan","April"]],explore:SELESAI_EXPLORE,tasks:SELESAI_CUBA,recap:SELESAI_RECAP,questions:SELESAI_QUIZ,reference:"Buku Teks Matematik Tahun 1 SK Jilid 2, m.s. 41–44",badgeName:"Penyiasat Masa Suku",iCanStatement:"Saya boleh menyelesaikan masalah mudah menggunakan jam, urutan hari dan bulan serta jadual."});