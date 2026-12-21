export const DAYS=["Isnin","Selasa","Rabu","Khamis","Jumaat","Sabtu","Ahad"];
export const MONTHS=["Januari","Februari","Mac","April","Mei","Jun","Julai","Ogos","September","Oktober","November","Disember"];
export const WORDS=["dua belas","satu","dua","tiga","empat","lima","enam","tujuh","lapan","sembilan","sepuluh","sebelas"];
export const SHAPES=[
 ["segi-empat-sama","Segi empat sama",4,4,"Muka jubin persegi"],
 ["segi-empat-tepat","Segi empat tepat",4,4,"Muka buku"],
 ["segi-tiga","Segi tiga",3,3,"Muka papan tanda segi tiga"],
 ["bulatan","Bulatan",1,0,"Muka jam bulat"]
];
export const ROUTINE=[
 {hour:7,period:"Pagi",activity:"Sarapan",icon:"🍞"},
 {hour:12,period:"Tengah hari",activity:"Makan tengah hari",icon:"🍛"},
 {hour:4,period:"Petang",activity:"Bermain di taman",icon:"⚽"},
 {hour:8,period:"Malam",activity:"Bersiap untuk tidur",icon:"🛏️"}
];
export function calendarMonth(year,month){
 const count=new Date(Date.UTC(year,month+1,0)).getUTCDate();
 const offset=(new Date(Date.UTC(year,month,1)).getUTCDay()+6)%7;
 return {count,cells:[...Array(offset).fill(null),...Array.from({length:count},(_,i)=>i+1)]};
}
export function weekday(year,month,date){return DAYS[(new Date(Date.UTC(year,month,date)).getUTCDay()+6)%7];}
export function clockAngles(hour){return {short:(hour%12)*30,long:0};}
const q=(id,prompt,options,answer,visual,reason)=>({id,prompt,options,answer,visual,reason});
export const LESSONS={
 ruang:{title:"Bentuk Dua Dimensi",code:"4.1.1–4.1.3",mission:"Suku hendak siapkan papan tanda, jalur hiasan dan poster kapal. Boleh bantu Suku kenal dan susun kepingan bentuk?",
 guide:["Kenal permukaan rata, sisi dan bucu.","Kelaskan kepingan mengikut bentuk, saiz atau warna.","Cari bahagian pola yang berulang dan bentuk yang hilang.","Cari bentuk asas dalam sebuah gambar gabungan."],
 recall:[["Apa yang kita kira untuk mengenal segi tiga?","Tiga sisi lurus dan tiga bucu."],["Apa yang berlaku jika kad segi tiga dipusing?","Kad itu masih segi tiga."],["Bagaimana mencari bentuk seterusnya dalam pola?","Cari kumpulan bentuk yang berulang."]],
 core:[
 q("r1","Apakah nama kad yang ditunjukkan?",["segi-tiga","bulatan","segi-empat-sama"],"segi-tiga",["shape","segi-tiga@tegak"],"Tiga sisi lurus dan tiga bucu tetap sama walaupun kad dipusing."),
 q("r2","Berapakah bucu pada bentuk ini?",["2","4","3"],"4",["shape","segi-empat-tepat"],"Segi empat tepat mempunyai empat bucu."),
 q("r3","Kad manakah sama bentuk dengan kad rujukan?",["segi-empat-tepat","segi-empat-sama","bulatan"],"segi-empat-sama",["shape","segi-empat-sama@kecil"],"Saiz kad boleh berubah. Bentuknya kekal."),
 q("r4","Bentuk apakah patut mengisi ruang kosong?",["bulatan","segi-empat-sama","segi-tiga"],"bulatan",["pattern",["bulatan","segi-tiga",null,"segi-tiga","bulatan","segi-tiga"]],"Kumpulan yang berulang ialah bulatan, segi tiga."),
 q("r5","Berapa bulatan membentuk tingkap kapal ini?",["2","3","1"],"3",["boat"],"Ada tiga tingkap. Setiap tingkap berbentuk bulatan.")],
 bonus:[
 q("rb1","Berapa sisi melengkung pada kad bulat ini?",["4","0","1"],"1",["shape","bulatan"],"Bulatan ada satu sisi melengkung dan tiada bucu."),
 q("rb2","Kad manakah sepadan mengikut warna?",["Kad A","Kad B","Kad C"],"Kad C",["colour"],"Kad C dan kad rujukan sama warna walaupun bentuknya berbeza."),
 q("rb3","Bentuk apakah yang hilang pada hujung jalur?",["segi-empat-tepat","bulatan","segi-tiga"],"segi-tiga",["pattern",["segi-empat-tepat","bulatan","segi-tiga","segi-empat-tepat","bulatan",null]],"Satu kumpulan mengandungi segi empat tepat, bulatan, kemudian segi tiga."),
 q("rb4","Apakah bentuk dua tingkap pada rumah?",["segi-empat-sama","segi-empat-tepat","bulatan"],"segi-empat-sama",["house"],"Kedua-dua tingkap mempunyai empat sisi sama panjang."),
 q("rb5","Kad manakah tiada bucu?",["segi-empat-sama","segi-tiga","bulatan"],"bulatan",null,"Bulatan tiada bucu.") ]},
 masa:{title:"Masa dalam Sehari",code:"5.1.1–5.1.2",mission:"Suku perlu sampai ke pantai pada waktunya. Mari baca jam dan bantu Suku susun aktiviti pagi hingga malam.",
 guide:["Kenali muka jam dan tiga jarumnya.","Perhatikan satu jam berlalu pada muka jam.","Susun urutan empat waktu berdasarkan jadual Suku."],
 recall:[["Apakah yang jarum pendek tunjuk?","Jarum pendek ialah jarum jam. Ia menunjuk angka bagi pukulnya."],["Ke mana jarum minit menunjuk pada pukul tepat?","Ke nombor 12."],["Apa urutan empat waktu dalam sehari?","Pagi, tengah hari, petang, malam."]],
 core:[
 q("m1","Pukul berapa pada muka jam ini?",["Pukul 5","Pukul 8","Pukul 6"],"Pukul 8",["clock",8],"Jarum pendek menunjuk 8 dan jarum minit menunjuk 12."),
 q("m2","Masa selepas pukul 1 ialah…",["Pukul satu","Pukul dua","Pukul tiga"],"Pukul dua",["clock",1],"Satu jam selepas pukul satu ialah pukul dua."),
 q("m3","Jadual menunjukkan Suku makan tengah hari. Pilih masa yang tepat.",["Pukul 12 tengah hari","Pukul 12 pagi","Pukul 12 petang"],"Pukul 12 tengah hari",["routine",1],"Jadual Suku menetapkan makan tengah hari pada pukul 12."),
 q("m4","Yang manakah datang selepas tengah hari?",["Malam","Pagi","Petang"],"Petang",null,"Daripada tengah hari kita bergerak ke petang, kemudian malam."),
 q("m5","Bagaimana menulis masa ini dalam perkataan?",["Pukul enam","Pukul sembilan","Pukul tujuh"],"Pukul tujuh",["clock",7],"Jarum jam menunjuk tujuh. Sebut dan tulis Pukul tujuh.")],
 bonus:[
 q("mb1","Pukul berapa sebelum pukul 10, satu jam lebih awal?",["Pukul 9","Pukul 11","Pukul 12"],"Pukul 9",["clock",10],"Satu jam sebelum pukul 10 ialah pukul 9."),
 q("mb2","Apakah nombor yang disentuh jarum panjang pada pukul tepat?",["6","12","3"],"12",null,"Pada pukul tepat, jarum minit di nombor 12."),
 q("mb3","Merujuk jadual Suku, bilakah Suku bermain di taman?",["Pukul 4 petang","Pukul 4 pagi","Pukul 4 malam"],"Pukul 4 petang",["routine",2],"Suku bermain di taman pada pukul empat petang."),
 q("mb4","Apakah urutan yang betul?",["Pagi → petang → tengah hari → malam","Malam → pagi → petang → tengah hari","Pagi → tengah hari → petang → malam"],"Pagi → tengah hari → petang → malam",null,"Tengah hari datang selepas pagi dan sebelum petang."),
 q("mb5","Jam manakah menunjukkan pukul tiga?",["Jam A","Jam B","Jam C"],"Jam B",["clockset",5,3,9],"Jarum pendek pada Jam B menunjuk 3.") ]},
 kalendar:{title:"Tarikh, Hari, Minggu, Bulan dan Tahun",code:"5.2.1",mission:"Suku hendak menanda Hari Kebun dalam kalendar. Boleh cari tarikh, baca hari dan semak apa yang berlaku sebelum dan selepas?",
 guide:["Kenali tujuh hari dan dua belas bulan.","Padankan petak tarikh dengan nama hari pada lajur.","Baca hari sebelum dan selepas suatu peristiwa."],
 recall:[["Berapa hari dalam satu minggu?","Tujuh hari."],["Apakah urutan bulan selepas Januari?","Februari, kemudian Mac."],["Di mana nama hari bagi sesuatu tarikh?","Lihat tajuk lajur di atas petak tarikh itu."]],
 core:[
 q("k1","Apakah hari pada 12 Januari 2027?",["Isnin","Selasa","Rabu"],"Selasa",["calendar",2027,0,12],"Petak 12 berada dalam lajur Selasa."),
 q("k2","Tarikh manakah selepas 12 Januari?",["11 Januari","13 Januari","14 Januari"],"13 Januari",["calendar",2027,0,12],"13 menyusuli 12 pada kalendar."),
 q("k3","Berapa hari dalam satu minggu?",["6","7","12"],"7",["week"],"Ada tujuh nama hari, dari Isnin hingga Ahad."),
 q("k4","Apakah bulan selepas Januari?",["Mac","Disember","Februari"],"Februari",null,"Februari ialah bulan kedua selepas Januari."),
 q("k5","Berapa hari dalam bulan ini?",["31","30","28"],"28",["calendar",2027,1],"Nombor terakhir pada kalendar Februari 2027 ialah 28.")],
 bonus:[
 q("kb1","Apakah hari pada 31 Januari 2027?",["Jumaat","Ahad","Isnin"],"Ahad",["calendar",2027,0,31],"Petak 31 berada dalam lajur Ahad."),
 q("kb2","Bulan manakah terakhir dalam setahun?",["Januari","Oktober","Disember"],"Disember",null,"Disember ialah bulan kedua belas."),
 q("kb3","Berapa kali hari Sabtu dalam bulan ini?",["5","4","3"],"5",["calendar",2027,0],"Sabtu jatuh pada 2, 9, 16, 23 dan 30 Januari."),
 q("kb4","Tahun apakah yang ditunjukkan oleh kalendar?",["2027","2026","2025"],"2026",["calendar",2026,11],"Kepala kalendar tertulis Disember 2026."),
 q("kb5","Apakah tarikh hari sebelum 1 Februari 2027?",["30 Januari 2027","1 Januari 2027","31 Januari 2027"],"31 Januari 2027",["calendar",2027,0],"31 Januari ialah hari akhir Januari, sebelum 1 Februari.") ]}
};
