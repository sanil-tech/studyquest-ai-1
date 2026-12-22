export const SCOPE={year:"Tahun 1",sp:"1.1.3",title:"Susunan Nombor",source:"Dokumen Kurikulum Matematik Tahun 1 KP2027, m.s. 28–30"};
export function speak(n){const u=["sifar","satu","dua","tiga","empat","lima","enam","tujuh","lapan","sembilan"];if(n<10)return u[n];if(n===10)return "sepuluh";if(n===11)return "sebelas";if(n<20)return u[n-10]+" belas";if(n===100)return "seratus";return u[Math.floor(n/10)]+" puluh"+(n%10?" "+u[n%10]:"");}
export const mission={greeting:"Hai, kawan! Terima kasih kerana membantu Suku membandingkan bekalan benih tadi. Hari ini kita belajar susunan nombor.",story:"Jom kita hantar benih ke kebun! Alamak, satu papan tanda belum ada nombor. Lihat papan nombor dua puluh sembilan. Di sebelah sana, papan nombor tiga puluh satu. Boleh bantu Suku cari nombor untuk papan di tengah?",challenge:"Bantu Suku isi papan yang kosong."};
const demo=(id,title,values,kind,lead,lines,reason)=>({id,title,values,kind,lead,lines,reason,spoken:[lead,...lines,reason].join(" ")});
export const explore=[
 demo("sort-up","Menaik: kecil ke besar",[24,26,29],"sort","Jom susun papan nombor daripada kecil ke besar.",["Mula dengan dua puluh empat.","Kemudian dua puluh enam.","Akhir sekali dua puluh sembilan."],"Nombor semakin besar walaupun jaraknya tidak sama."),
 demo("sort-down","Menurun: besar ke kecil",[29,26,24],"sort","Sekarang kita susun daripada besar ke kecil.",["Mula dengan dua puluh sembilan.","Kemudian dua puluh enam.","Akhir sekali dua puluh empat."],"Nombor semakin kecil walaupun jaraknya tidak sama."),
 demo("one-up","Menaik satu-satu",[28,29,30,31],"line","Lihat garis nombor. Kita maju satu petak setiap kali.",["Mula di dua puluh lapan.","Maju ke dua puluh sembilan.","Maju ke tiga puluh.","Maju ke tiga puluh satu."],"Setiap langkah ke kanan menambah satu."),
 demo("one-down","Menurun satu-satu",[31,30,29,28],"line","Sekarang kita undur satu petak setiap kali.",["Mula di tiga puluh satu.","Undur ke tiga puluh.","Undur ke dua puluh sembilan.","Undur ke dua puluh lapan."],"Setiap langkah ke kiri mengurangkan satu."),
 demo("ten-up","Menaik sepuluh-sepuluh",[23,33,43],"ten","Ingat dulang benih tadi? Satu dulang berisi sepuluh benih.",["Dua puluh tiga ada dua dulang dan tiga benih.","Tiga puluh tiga ada tiga dulang dan tiga benih.","Empat puluh tiga ada empat dulang dan tiga benih."],"Tambah satu dulang setiap kali. Bilangan benih di luar dulang kekal tiga."),
 demo("ten-down","Menurun sepuluh-sepuluh",[76,66,56],"ten","Sekarang kita ambil satu dulang pada setiap langkah.",["Tujuh puluh enam ada tujuh dulang dan enam benih.","Enam puluh enam ada enam dulang dan enam benih.","Lima puluh enam ada lima dulang dan enam benih."],"Kurangkan satu dulang setiap kali. Bilangan benih di luar dulang kekal enam.")
];
const make=(id,kind,dir,step,values,choices,answer)=>{const direction=dir===1?"menaik":"menurun",rate=step===10?"sepuluh-sepuluh":"satu-satu";const title=kind==="sort"?(dir===1?"Susun nombor dari kecil ke besar.":"Susun nombor dari besar ke kecil."):"Bilang "+direction+" "+rate+". Nombor mana yang hilang?";const hint=kind==="sort"?(dir===1?"Cari nombor paling kecil yang belum dipilih.":"Cari nombor paling besar yang belum dipilih."):(step===1?"Lihat arah dan kira satu langkah.":"Perhatikan bilangan puluh. Bilangan sa tidak berubah.");const filled=kind==="sort"?answer:values.map(n=>n??answer[0]);const reason=id==="d2"?"Wah, betul! Mula dengan sembilan, diikuti tujuh, kemudian tiga dan akhirnya sifar.":kind==="sort"?"Wah, betul! Susunan "+direction+" ialah "+filled.map(speak).join(", ")+".":"Wah, betul! "+filled.map(speak).join(", ")+". Kita membilang "+direction+" "+rate+".";const read=title+(kind==="gap"?" "+values.map(n=>n===null?"ruang kosong":speak(n)).join(id==="u2"?", ":". ")+".":"")+" Pilihan nombor: "+choices.map(speak).join(". ")+".";
return {id,kind,dir,step,title,values,choices,answer,hint,reason,read};};
const sort=(id,dir,choices)=>make(id,"sort",dir,0,[],choices,[...choices].sort((a,b)=>dir*(a-b)));
const gap=(id,dir,step,v,choices,answer)=>make(id,"gap",dir,step,v,choices,[answer]);
export const practice=[sort("c1",1,[26,22,25]),sort("c2",-1,[12,19,15]),gap("c3",-1,1,[42,null,40],[39,41,43],41),gap("c4",1,10,[24,null,44],[25,34,54],34)];
export const trial=practice[2];
export const review=[
 sort("a1",1,[27,21,25]),sort("a2",1,[100,87,94,80]),
 sort("d1",-1,[35,32,39]),sort("d2",-1,[0,9,3,7]),
 gap("u1",1,1,[58,null,60],[57,59,61],59),gap("u2",1,1,[null,1,2],[3,1,0],0),
 gap("d3",-1,1,[71,null,69],[72,68,70],70),gap("d4",-1,1,[100,99,null],[98,97,90],98),
 gap("t1",1,10,[34,null,54],[44,35,64],44),gap("t2",1,10,[80,90,null],[99,100,91],100),
 gap("t3",-1,10,[98,88,null],[87,68,78],78),gap("t4",-1,10,[null,10,0],[20,30,11],20)
];
export const bonus=[sort("b1",-1,[84,79,91,68]),gap("b2",1,1,[null,50,51],[52,48,49],49),gap("b3",-1,10,[95,null,75],[85,86,65],85)];
export const recall=[
 {ask:"Untuk susunan menaik, mula dengan nombor kecil atau besar?",values:[12,15,19],answer:"Mula dengan nombor paling kecil. Dua belas, lima belas, sembilan belas."},
 {ask:"Untuk susunan menurun, mula dengan nombor kecil atau besar?",values:[39,36,32],answer:"Mula dengan nombor paling besar. Tiga puluh sembilan, tiga puluh enam, tiga puluh dua."},
 {ask:"Jika bilang menaik satu-satu, berapa langkah setiap kali?",values:[19,20,21],answer:"Satu langkah ke kanan. Sembilan belas, dua puluh, dua puluh satu."},
 {ask:"Jika bilang sepuluh-sepuluh, berapa benih berubah pada setiap langkah?",values:[25,35,45],answer:"Sepuluh benih, iaitu satu dulang. Bilangan sa kekal sama."}
];
export const finishQuestion=gap("finish",1,1,[29,null,31],[30,32,28],30);
export const finish="Syabas, kawan! Papan tanda sudah siap. Papan tiga puluh berada di antara dua puluh sembilan dan tiga puluh satu. Kini kita boleh hantar benih ke batas kebun. Terima kasih kerana membantu Suku!";
export const extra="Kalau mahu, tulis lima nombor pada kad kertas. Campurkan kad itu. Susun dari kecil ke besar, kemudian dari besar ke kecil.";
export const interlude="Wah, kamu hebat! Semua soalan utama selesai. Mahu cuba tiga soalan bonus atau kembali selesaikan misi?";
export const wrong="Belum tepat. Mari fikir dan cuba sekali lagi.";
export const promptRecall="Fikir dahulu. Sudah sedia? Ketik lihat jawapan.";
export const partial="Bagus! Pilih nombor berikutnya.";
export const voiceScripts=()=>[
 {id:"greet",text:mission.greeting},{id:"mission",text:mission.story},
 ...explore.map(x=>({id:x.id,text:x.spoken,targets:x.lines.map((line,i)=>({phrase:line,focus:"step:"+i}))})),
 ...[...practice,...review,...bonus,finishQuestion].flatMap(q=>[{id:q.id+"-q",text:q.read,targets:q.choices.map((n,i)=>({phrase:speak(n),focus:"option:"+i,after:"Pilihan nombor"}))},{id:q.id+"-a",text:q.reason}]),
 ...recall.flatMap((c,i)=>[{id:"ingat-"+i+"-q",text:c.ask+" "+promptRecall},{id:"ingat-"+i+"-a",text:c.answer}]),
 {id:"wrong",text:wrong},{id:"partial",text:partial},{id:"interlude",text:interlude},{id:"finish-done",text:finish},{id:"transfer",text:extra}
];
