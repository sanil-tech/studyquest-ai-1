// StudyQuest: Bab 3 · Draf semakan. Tiada rekod atau audio produksi.
export const FRAC_STOPS=["Misi","Teroka","Cuba","Ingat","Pengukuhan"];
export const FRAC_SOURCES=[
  ["Buku Teks Matematik Tahun 1 SK, Jilid 2 (DBP/KPM, 2016), ms. 1–10","https://fliphtml5.com/viauu/vsos/Matematik_Tahun_1_SK_Jilid_2/"],
  ["DSKP KSSR (Semakan 2017) Matematik Tahun 1, ms. 42–43","https://asiemodel.net/wp-content/uploads/2022/08/34-DSKP-KSSR-Semakan-Matematik-Tahun-1.pdf#page=54"],
  ["Dokumen Penjajaran KSSR Edisi 3, urutan Matematik Tahun 1 dan Pecahan Tahun 2","https://ecentral.my/wp-content/uploads/2024/09/DOKUMEN-PENJAJARAN_KSSR-MATEMATIK-TAHAP-1_EDISI-3-compressed.pdf#page=13"],
  ["Surat siaran KPM pelaksanaan Edisi 3","https://www.moe.gov.my/index.php/surat-siaran-kpm-bil-6-tahun-2024"]
];

const frac={
 "1/2":"Satu perdua", "1/4":"Satu perempat", "2/4":"Dua perempat", "3/4":"Tiga perempat",
};
export const fracNames=frac;
const shape=(form,n=1,paint=[],cut="grid",unequal=false)=>({form,n,paint,cut,unequal});
export const square=(n=1,p=[],cut="grid")=>shape("square",n,p,cut);
export const strip=(n=1,p=[],cut="vertical")=>shape("strip",n,p,cut);
export const round=(n=1,p=[],cut="grid")=>shape("round",n,p,cut);
export const tray=(n=1,p=[],cut="grid")=>shape("tray",n,p,cut);
export const beds=(n=1,p=[],cut="grid")=>shape("beds",n,p,cut);
const food=(skin,figure)=>({...figure,skin});
const bad=(form="strip")=>shape(form,2,[0],"vertical",true);
const q=(prompt,diagram,options,answer,hint,feedback)=>({prompt,diagram,options,answer,hint,feedback});
const f=(prompt,diagram,answer,opts,hint="Bilang semua bahagian. Kemudian, bilang yang berwarna.",count="berwarna")=>{
 const [a,b]=answer.split("/");
 return {...q(prompt,diagram,opts,answer,hint,"Ada "+b+" bahagian sama besar. "+a+" "+count+". Itulah "+frac[answer].toLowerCase()+"."),count};
};
const c=(title,prompt,diagram)=>({title,prompt,diagram});
const step=(say,...diagram)=>({say,diagram});
const learn=(title,...steps)=>({title,steps});
const shade=(title,...steps)=>({title,steps,shading:true});
export function sceneReading(lesson,name=""){
 return {
  greet:name?"Hai, "+name+"! Apa khabar?":"Hai! Apa khabar?",
  story:lesson.story,
  challenge:lesson.challenge,
  closing:name?"Syabas, "+name+"!":"Syabas!",
  result:lesson.result,
  skill:lesson.skill,
 };
}
export const FRAC_CHAPTER=[
{
 id:"satu-perdua", title:"Satu Perdua", track:"Kenali Pecahan", pages:"1–2", sp:"3.1.1",
 scene:"Pondok Berkelah", item:"Roti bakar", color:"sun",
 story:"Suku bawa sekeping roti bakar untuk Aina dan Adam. Roti itu masih belum dipotong.",
 challenge:"Jom bantu Suku bahagi roti sama rata. Satu bahagian untuk Aina. Satu lagi untuk Adam.",
 opening:strip(), ending:strip(2,[0],"vertical"), endLabel:"1/2",
 result:"Suku beri satu bahagian kepada Aina dan satu bahagian kepada Adam. Mereka masing-masing dapat separuh roti.",
 skill:"Satu daripada dua bahagian sama besar ialah satu perdua. Satu perdua juga dipanggil separuh atau setengah.",
 teach:[
  learn("Satu roti yang lengkap",
   step("Ini sekeping roti bakar yang belum dipotong.",food("roti",strip())),
   step("Roti dibahagi tepat di tengah. Kini ada dua bahagian sama besar.",food("roti",strip(2))),
   step("Lihat tanda pada roti. Satu daripada dua bahagian sama besar ialah satu perdua.",food("roti",strip(2,[0])))),
  learn("Adakah bahagian biru ini separuh?",
   step("Kad ini ada dua bahagian. Lihat: bahagian biru lebih kecil.",bad()),
   step("Bahagian biru bukan separuh kerana kedua-dua bahagian tidak sama besar.",bad()),
   step("Sekarang garisan berada di tengah. Kedua-dua bahagian sama besar. Satu bahagian berwarna. Itulah satu perdua.",strip(2,[0]))),
  learn("Separuh pada bentuk lain",
   step("Lihat kad bulat. Garis ini melalui tengah bulatan.",round(2)),
   step("Satu bahagian berwarna. Ini juga satu perdua.",round(2,[1])),
   step("Separuh, setengah dan satu perdua bermaksud sama.",square(2,[0],"diagonal"))),
 ],
 practice:{prompt:"Sentuh satu bahagian pada kad untuk menunjukkan satu perdua.",board:square(2,[],"horizontal"),target:1,fraction:"1/2",hint:"Kad ini ada dua bahagian sama besar. Sentuh satu sahaja.",explain:"Ada dua bahagian sama besar. Kamu sentuh satu. Itulah satu perdua."},
 cards:[
  c("Satu objek penuh","Bentuk ini belum dipotong. Ia masih satu objek penuh.",strip()),
  c("1/2","Satu perdua ialah satu daripada dua bahagian sama besar.",round(2,[0])),
  c("Separuh","Separuh dan setengah ialah nama lain bagi satu perdua.",square(2,[1],"diagonal")),
  c("Sama besar?","Dua potongan ini tidak sama besar. Bahagian berwarna bukan satu perdua.",bad()),
 ],
 core:[
  f("Apakah pecahan bahagian berwarna?", [round(2,[1])],"1/2",["1/2","Satu bulatan penuh"]),
  q("Rajah manakah menunjukkan satu perdua?",[bad(),strip(2,[0]),strip()],["A","B","C"],"B","Cari dua bahagian sama besar dengan satu berwarna.","Rajah B ada dua bahagian sama besar. Satu berwarna."),
  q("Apakah nama lain bagi satu perdua?",[square(2,[0],"diagonal")],["Tiga suku","Suku","Separuh"],"Separuh","Satu perdua juga dipanggil setengah.","Separuh, setengah dan satu perdua sama maksud di sini."),
  q("Bahagian berwarna ini lebih kecil. Adakah ini satu perdua?",[bad("square")],["Tidak","Ya"],"Tidak","Bandingkan saiz dua bahagian.","Tidak. Bahagiannya tidak sama besar."),
  f("Kad dibahagi kepada dua bahagian sama besar. Apakah pecahan satu bahagian?",[square(2,[1],"horizontal")],"1/2",["Satu kad penuh","1/2"]),
 ],
 bonus:[
  q("Kad A dan B dibahagi dengan cara berlainan. Yang mana menunjukkan separuh?",[square(2,[0],"diagonal"),square(2,[1],"horizontal")],["A sahaja","B sahaja","Kedua-duanya"],"Kedua-duanya","Arah garis boleh berlainan. Semak saiz bahagian.","Dalam kedua-dua kad, satu daripada dua bahagian sama besar berwarna."),
  q("Adam mahu dua bahagian sama besar. Pilih cara memotong yang betul.",[bad(),strip(2)],["A","B"],"B","Cari garis di tengah.","Rajah B memotong di tengah, jadi bahagian kiri dan kanan sama besar."),
  f("Roti ada dua bahagian sama besar. Bahagian yang tidak bertanda untuk Adam. Berapa bahagian roti Adam?",[food("roti",strip(2,[1]))],"1/2",["1/2","Satu roti penuh"],"Lihat satu bahagian yang tidak bertanda.","tidak bertanda"),
  q("Pilih alasan terbaik mengapa bahagian biru ialah separuh.",[round(2,[0])],["Ia berwarna biru","Ia satu daripada dua bahagian sama besar","Ia di atas"],"Ia satu daripada dua bahagian sama besar","Warna atau kedudukan tidak menentukan pecahan.","Satu bahagian daripada dua bahagian sama besar ialah separuh."),
  q("Dua kanak-kanak mahu bahagian yang sama. Pilih rajah yang boleh digunakan.",[strip(2),bad("strip")],["A","B"],"A","Bayangkan letakkan kedua-dua bahagian bertindih.","Rajah A mempunyai dua bahagian sama besar."),
 ],
},
{
 id:"satu-perempat", title:"Satu Perempat", track:"Kenali Pecahan", pages:"3", sp:"3.1.1",
 scene:"Meja Kuih", item:"Kuih seri muka", color:"teal",
 story:"Di atas pinggan ada satu kuih seri muka. Aina dan Adam mahu berkongsi kuih itu.",
 challenge:"Bantu Suku bahagi kuih kepada empat bahagian sama besar.",
 opening:square(), ending:square(4,[0]), endLabel:"1/4",
 result:"Kuih itu sudah dibahagi kepada empat bahagian sama besar. Adam tunjuk satu bahagian. Itulah 1/4.",
 skill:"Satu daripada empat bahagian sama besar ialah satu perempat. Nama lainnya ialah suku.",
 teach:[
  learn("Bahagi menjadi empat",
   step("Mula dengan satu kuih seri muka berbentuk petak.",food("kuih",square())),
   step("Potong tegak di tengah. Kini ada dua bahagian sama besar.",food("kuih",square(2,[],"vertical"))),
   step("Potong melintang di tengah. Kini ada empat bahagian sama besar.",food("kuih",square(4))),
   step("Lihat satu bahagian. Satu daripada empat bahagian sama besar ialah satu perempat.",food("kuih",square(4,[0])))),
  learn("Suku boleh kelihatan berbeza",
   step("Kad pertama dibahagi kepada empat jalur sama besar.",square(4,[3],"vertical")),
   step("Kad kedua dibahagi kepada empat segi tiga sama besar. Satu bahagian juga ialah suku.",square(4,[1],"diagonal")),
   step("Ada jalur dan ada segi tiga. Dalam setiap kad, semua empat bahagian sama besar.",square(4,[3],"vertical"),square(4,[1],"diagonal"))),
  learn("Empat bahagian jadi satu bentuk penuh",
   step("Lihat satu bahagian berwarna: ini satu perempat.",round(4,[2])),
   step("Cantum keempat-empat bahagian. Kita dapat satu bulatan penuh.",round(4,[0,1,2,3]))),
  learn("Empat bahagian belum tentu sama besar",
   step("Lihat Kad A dan Kad B. Setiap kad ada empat bahagian.",shape("strip",4,[],"vertical",true),strip(4)),
   step("Kad A: bahagian berwarna lebih kecil. Empat bahagiannya tidak sama besar. Bahagian berwarna bukan satu perempat.",shape("strip",4,[0],"vertical",true),strip(4)),
   step("Kad B: empat bahagiannya sama besar. Satu bahagian berwarna ialah satu perempat.",shape("strip",4,[],"vertical",true),strip(4,[0]))),
 ],
 practice:{prompt:"Sentuh satu bahagian pada kad bulat untuk menunjukkan satu perempat.",board:round(4),target:1,fraction:"1/4",hint:"Sentuh satu daripada empat bahagian sama besar.",explain:"Ada empat bahagian sama besar. Kamu sentuh satu. Itulah satu perempat, atau suku."},
 cards:[
  c("1/4","Satu perempat ialah satu daripada empat bahagian sama besar.",square(4,[0])),
  c("Suku","Suku ialah nama lain bagi satu perempat.",round(4,[1])),
  c("Suku dalam jalur","Satu daripada empat jalur sama besar juga satu perempat.",strip(4,[3])),
  c("Suku dalam bentuk segi tiga","Bahagian berwarna ini satu daripada empat segi tiga sama besar.",square(4,[2],"diagonal")),
  c("Satu kuih penuh","Empat bahagian sama besar membentuk satu kuih penuh.",food("kuih",square(4))),
 ],
 core:[
  f("Apakah pecahan bahagian berwarna?",[square(4,[0])],"1/4",["1/2","1/4"]),
  q("Pilih rajah yang menunjukkan satu perempat.",[round(4,[0,1]),round(4,[0]),round(2,[0])],["A","B","C"],"B","Cari satu bahagian berwarna daripada empat bahagian sama besar.","Rajah B menunjukkan satu daripada empat bahagian sama besar."),
  q("Apakah nama lain bagi satu perempat?",[strip(4,[1])],["Suku","Separuh","Tiga suku"],"Suku","Empat bahagian sama besar. Satu sahaja dipilih.","Satu perempat juga dipanggil suku."),
  f("Apakah pecahan satu jalur berwarna?",[square(4,[2],"vertical")],"1/4",["1/4","1/2"]),
  f("Satu segi tiga ini berwarna. Apakah pecahannya daripada seluruh kad?",[square(4,[1],"diagonal")],"1/4",["1/2","1/4"]),
 ],
 bonus:[
  q("Pilih kad yang boleh dikongsi sama rata oleh empat orang.",[square(2),square(4,[],"diagonal"),square()],["A","B","C"],"B","Setiap orang perlu satu bahagian yang sama besar.","Kad B mempunyai empat bahagian sama besar."),
  q("Kad mana menunjukkan satu perempat?",[square(4,[1],"vertical"),square(4,[1],"diagonal")],["A sahaja","Kedua-duanya","B sahaja"],"Kedua-duanya","Setiap kad mempunyai empat bahagian sama besar.","Warna pada setiap kad menunjukkan satu daripada empat bahagian sama besar."),
  f("Satu bahagian bulatan diambil. Bahagian yang diambil ditanda warna. Apakah pecahannya?",[round(4,[3])],"1/4",["3/4","2/4","1/4"]),
  q("Satu suku datang daripada berapa bahagian sama besar?",[square(4,[],"diagonal")],["Dua bahagian","Empat bahagian","Tiga bahagian"],"Empat bahagian","Kira bahagian, bukan garis.","Suku perlu satu daripada empat bahagian sama besar."),
  f("Semua petak ini ialah bahagian sehelai kad. Apakah pecahan petak biru?",[square(4,[2])],"1/4",["1/2","1/4","2/4"]),
 ],
},
{
 id:"dua-tiga-perempat", title:"Dua Perempat dan Tiga Perempat", track:"Kenali Pecahan", pages:"4–5", sp:"3.1.1",
 scene:"Bengkel Sepanduk", item:"Sepanduk kertas", color:"rose",
 story:"Aina mahu hias sepanduk. Ada empat bahagian sama besar. Semuanya masih kosong.",
 challenge:"Jom bantu Aina. Warnakan dua bahagian dahulu. Kemudian, warnakan satu lagi.",
 opening:strip(4), ending:strip(4,[0,1,2]), endLabel:"3/4",
 result:"Aina sudah warnakan tiga bahagian. Satu lagi masih kosong. Tiga daripada empat bahagian ialah 3/4.",
 skill:"Dua daripada empat bahagian sama besar ialah dua perempat. Tiga daripada empat bahagian sama besar ialah tiga perempat, atau tiga suku.",
 teach:[
  shade("Dua perempat",
   step("Bilang semua bahagian sepanduk. Ada empat bahagian sama besar.",food("banner",strip(4))),
   step("Suku lorek bahagian pertama. Sekarang satu bahagian berlorek.",food("banner",strip(4,[0]))),
   step("Suku lorek satu lagi di sebelahnya. Kini dua daripada empat bahagian berlorek. Itulah dua perempat.",food("banner",strip(4,[0,1])))),
  shade("Tiga perempat",
   step("Dua bahagian sudah berlorek. Semuanya masih empat bahagian sama besar.",food("banner",strip(4,[0,1]))),
   step("Suku lorek satu lagi bahagian. Bilang yang berlorek: satu, dua, tiga.",food("banner",strip(4,[0,1,2]))),
   step("Tiga daripada empat bahagian berlorek. Itulah tiga perempat, atau tiga suku.",food("banner",strip(4,[0,1,2])))),
  learn("Cari bahagian yang masih kosong",
   step("Lihat sepanduk. Ada empat bahagian sama besar.",food("banner",strip(4,[0,1,2]))),
   step("Bilang bahagian biru: satu, dua, tiga.",food("banner",strip(4,[0,1,2]))),
   step("Ada satu bahagian kosong. Satu daripada empat bahagian ialah satu perempat.",food("banner",strip(4,[0,1,2])))),
  {...learn("Dua perempat sama dengan satu perdua",
   step("Lihat kad ini. Satu daripada dua bahagian sama besar berwarna biru. Itulah satu perdua.",square(2,[0],"vertical")),
   step("Tambah satu garisan melintang pada kad yang sama. Kini ada empat bahagian sama besar. Kawasan biru tidak berubah.",square(4,[0,2])),
   {...step("Bilang bahagian biru: satu, dua. Kawasan biru masih sama. Satu perdua sama dengan dua perempat.",square(4,[0,2])),equalParts:["1/2","2/4"]}),steady:true},
 ],
 practice:{prompt:"Sentuh satu lagi bahagian. Jadikan tiga bahagian berwarna.",startPrompt:"Sentuh dua bahagian pada sepanduk.",startTarget:2,startExplain:"Dua daripada empat bahagian berwarna. Itulah dua perempat.",board:strip(4),target:3,fraction:"3/4",hint:"Sepanduk ada empat bahagian sama besar. Sentuh tiga sahaja.",explain:"Ada empat bahagian sama besar. Kamu sentuh tiga. Itulah tiga perempat, atau tiga suku."},
 cards:[
  c("2/4","Dua daripada empat bahagian sama besar ialah dua perempat.",strip(4,[1,2])),
  c("3/4","Tiga daripada empat bahagian sama besar ialah tiga perempat.",strip(4,[0,1,3])),
  c("Tiga suku","Tiga suku ialah nama lain bagi tiga perempat.",round(4,[1,2,3])),
  c("Cari bahagian kosong","Jika tiga daripada empat bahagian berwarna, ada satu bahagian yang masih kosong.",square(4,[0,2,3])),
  c("Dua bahagian tidak perlu bersebelahan","Dua bahagian yang berjauhan masih dua perempat jika keseluruhan dibahagi sama besar.",strip(4,[0,3])),
  c("Bilang semua bahagian","Walaupun tiga bahagian berwarna, bilang bahagian kosong juga. Semuanya empat.",strip(4,[0,1,2])),
 ],
 core:[
  f("Apakah pecahan bahagian berwarna?",[strip(4,[0,2])],"2/4",["1/4","3/4","2/4"]),
  f("Apakah pecahan bahagian berwarna?",[square(4,[0,1,3])],"3/4",["3/4","2/4","1/4"]),
  q("Tiga suku juga dinamakan apa?",[round(4,[0,1,3])],["Satu perdua","Tiga perempat","Dua perempat"],"Tiga perempat","Bilang tiga daripada empat.","Tiga suku ialah tiga perempat."),
  q("Pilih rajah yang menunjukkan dua perempat.",[square(4,[0]),square(4,[0,1,2]),square(4,[0,3])],["A","B","C"],"C","Cari dua bahagian berwarna. Semua bahagian ada empat.","Rajah C ada dua bahagian berwarna daripada empat."),
  f("Apakah pecahan bahagian yang belum berwarna?",[strip(4,[0,1,3])],"1/4",["3/4","1/4","2/4"],"Bilang bahagian kosong, bukan bahagian berwarna.","masih kosong"),
 ],
 bonus:[
  q("Kad A menunjukkan separuh. Adakah warna pada Kad B menutup bahagian yang sama besar?",[square(2,[0]),square(4,[0,2])],["Ya","Tidak"],"Ya","Banding kawasan berwarna, bukan bilangan potongan.","Dua perempat pada Kad B menutup separuh kad, seperti Kad A."),
  q("Tiga bahagian berwarna. Jika satu warna dipadam, apakah pecahan yang masih berwarna?",[strip(4,[0,1,2])],["1/4","2/4","3/4"],"2/4","Bilang turun: tiga, kemudian dua.","Selepas satu warna dipadam, dua daripada empat bahagian masih berwarna."),
  q("Dua bahagian biru pada Kad B tidak bersentuhan. Adakah itu masih dua perempat?",[strip(4,[0,1]),strip(4,[0,3])],["Ya","Tidak"],"Ya","Bilang bahagian biru pada Kad B.","Kedua-dua rajah ada dua daripada empat bahagian berwarna."),
  f("Lihat tiga bahagian berwarna pada kad yang dipotong menyerong. Apakah pecahannya?",[square(4,[0,2,3],"diagonal")],"3/4",["3/4","1/2","2/4"]),
  q("Pilih bulatan yang ada satu bahagian kosong.",[round(4,[0,2]),round(4,[0,1,2])],["A","B"],"B","Bilang bahagian kosong untuk setiap bulatan.","Bulatan B tinggal satu bahagian kosong. Tiga bahagian lain berwarna."),
 ],
},
];

// Reference material only, not part of the three-mission chapter.
export const FRAC_ARCHIVED_ACTIVITIES=[
{
 id:"projek-saya", title:"Projek Saya: Kad Lipat", track:"Bengkel Suku", pages:"6", sp:"3.1.1", optional:true,
 scene:"Pondok Kraf", item:"Kad kertas", color:"sun",
 story:"Suku menyediakan sekeping kad kosong untuk pameran pecahan. Kad itu masih belum dilipat.",
 challenge:"Buat satu kad pecahan daripada kertas yang kamu ada.",
 opening:square(), ending:square(4,[0]), endLabel:"1/4",
 result:"Kad contoh Suku sudah siap. Kad dibahagi kepada empat petak sama besar dan satu petak berwarna.",
 skill:"Lipatan membantu kita mendapat bahagian yang sama besar.",
 materials:"Kertas, pensel dan pensel warna. Gunting tidak diperlukan.",
 activity:[
  ["1. Pilih kertas","Ambil sehelai kertas.",square()],
  ["2. Lipat","Lipat di tengah. Lipat sekali lagi dari arah yang satu lagi.",square(4)],
  ["3. Warnakan","Buka kertas. Warnakan satu daripada empat bahagian.",square(4,[0])],
  ["4. Tulis label","Tulis 1/4 di sebelah bahagian berwarna.",square(4,[0])],
  ["5. Ceritakan","Tunjuk bahagian yang berwarna. Sebut satu perempat.",square(4,[0])],
 ],
 evidence:"Bimbing murid semak bahawa keempat-empat petak sama besar. Minta murid tunjuk satu bahagian dan menamakannya.",
},
{
 id:"selesaikan-pecahan", title:"Selesaikan: Pecahan di Kebun", track:"Cabaran Suku", pages:"7–9", sp:"3.2.1",
 scene:"Kebun Kampung", item:"Dulang semaian", color:"teal",
 story:"Suku ada satu dulang semaian. Dulang itu dibahagi kepada empat petak sama besar. Dua petak akan ditanam anak sawi.",
 challenge:"Bantu Suku tandakan pecahan dulang yang ditanam anak sawi.",
 opening:beds(4), ending:beds(4,[0,1]), endLabel:"2/4",
 result:"Dua petak dulang sudah ditanam anak sawi. Dua petak masih kosong. Kad kebun kini bertulis 2/4.",
 skill:"Untuk selesaikan cerita pecahan, cari objek penuh, bilang semua bahagian sama besar, kemudian bilang bahagian yang ditanya.",
 teach:[
  learn("Lukis apa yang kita tahu",
   step("Ini satu dulang semaian. Dulang ada empat petak sama besar.",beds(4)),
   step("Tunjukkan dua petak yang ditanam anak sawi.",beds(4,[0,1])),
   step("Dua daripada empat petak telah ditanam. Tanda dulang dengan dua perempat.",beds(4,[0,1]))),
  learn("Dengar perkara yang ditanya",
   step("Kad pembalut ini ada empat petak sama besar. Tiga petak bercorak.",square(4,[0,1,3])),
   step("Soalan bertanya tentang bahagian kosong. Lihat satu petak yang tidak bercorak.",square(4,[0,1,3])),
   step("Satu daripada empat petak kosong. Jawapannya satu perempat.",square(4,[0,1,3]))),
  learn("Semak dengan rajah",
   step("Adam membahagi sandwic kepada dua bahagian sama besar. Aina dapat satu bahagian.",food("sandwic",strip(2,[0]))),
   step("Semak: satu bahagian Aina daripada dua bahagian sama besar. Aina mendapat satu perdua.",food("sandwic",strip(2,[0])))),
 ],
 practice:{prompt:"Dulang B ada empat petak sama besar. Sentuh tiga petak yang akan ditanam.",board:beds(4),target:3,fraction:"3/4",hint:"Sentuh tiga petak yang akan ditanam.",explain:"Tiga daripada empat petak ditanam. Pecahan bahagian yang ditanam ialah tiga perempat."},
 cards:[
  c("Cari objek penuh","Tunjuk seluruh dulang sebelum memilih bahagian.",beds(4)),
  c("Bilang semua bahagian","Dulang ini ada empat petak sama besar.",beds(4)),
  c("Bilang yang ditanya","Soalan bertanya tentang yang ditanam. Ada dua petak ditanam daripada empat.",beds(4,[0,1])),
  c("Semak semula","Jika soalan tanya yang kosong, lihat petak tanpa warna. Jangan bilang petak bercorak.",square(4,[0,1,3])),
  c("Jawab tentang apa?","Pecahan menerangkan bahagian yang ditanya daripada satu objek penuh.",strip(2,[0])),
 ],
 core:[
  f("Dua petak biru pada satu kad sudah dihias. Berapa pecahan bahagian yang dihias?",[square(4,[0,3])],"2/4",["1/4","2/4","3/4"]),
  f("Aina makan bahagian piza yang ditandakan. Apakah pecahan piza yang dimakan?",[food("piza",round(4,[0]))],"1/4",["3/4","1/2","1/4"]),
  f("Adam dapat bahagian berwarna daripada sehelai kad. Berapa pecahan kad Adam?",[square(2,[1],"diagonal")],"1/2",["1/2","1/4","3/4"]),
  f("Tiga petak pada dulang ditanam. Berapa pecahan bahagian yang ditanam?",[beds(4,[0,1,3])],"3/4",["2/4","3/4","1/4"]),
  f("Pada kad ini, berapa pecahan bahagian yang belum dihias?",[square(4,[0,1,2])],"1/4",["3/4","1/2","1/4"],"Cari bahagian kosong pada kad."),
 ],
 bonus:[
  q("Suku mahu tanam dua perempat daripada satu dulang. Pilih pelan yang patut Suku ikut.",[beds(4,[0,1,2]),beds(4,[0,2]),beds(4,[0])],["A","B","C"],"B","Cari dua petak yang ditanam daripada empat.","Pelan B menunjukkan tepat dua petak yang ditanam daripada empat."),
  f("Sudah ada satu petak ditanam. Aina tanam satu lagi. Berapa pecahan petak yang ditanam sekarang?",[beds(4,[0])],"2/4",["2/4","3/4","1/4"],"Bayangkan satu lagi petak ditandakan. Jumlah semua petak tetap empat."),
  q("Dua keping roti dibahagi seperti dalam rajah. Roti manakah memberi dua bahagian sama besar?",[bad(),strip(2)],["A","B"],"B","Tengok saiz setiap potongan.","Roti B dibahagi tepat di tengah."),
  f("Aina mahu bahagian yang belum dicorakkan. Apakah pecahan yang diterimanya?",[square(4,[0])],"3/4",["1/4","2/4","3/4"],"Aina menerima bahagian kosong, bukan yang berwarna."),
  q("Pilih bukti bahawa dua petak yang ditanam ialah dua perempat, bukan dua perdua.",[beds(4,[0,1])],["Dulang ada empat petak sama besar","Petak berwarna hijau","Hanya petak ditanam perlu dibilang"],"Dulang ada empat petak sama besar","Bilang juga petak kosong dalam objek penuh.","Ada dua petak ditanam daripada empat petak sama besar."),
 ],
},
{
 id:"cerdas-ria-pecahan", title:"Cerdas Ria: Pameran Pecahan", track:"Pameran Pulau Nombor", pages:"10", sp:"3.1.1, 3.2.1", optional:true,
 scene:"Pameran Pulau Nombor", item:"Kad pameran", color:"rose",
 story:"Papan pameran Suku ada ruang untuk empat kad. Suku mahu pelawat melihat empat contoh pecahan yang telah kamu pelajari.",
 challenge:"Susun contoh pada empat tempat. Terangkan satu pilihan kepada kawan.",
 opening:square(), ending:square(4,[0,1,2]), endLabel:"3/4",
 result:"Empat kad pecahan sudah dipamerkan. Suku mengajak kamu menunjuk satu kad dan menerangkan apa yang berwarna.",
 skill:"Bilang bahagian berwarna dan semua bahagian sama besar untuk menerangkan pecahan.",
 materials:"Empat kad kertas, pensel dan pensel warna.",
 activity:[
  ["1. Sediakan empat kad","Ambil empat kad yang sama besar.",square()],
  ["2. Kad pertama","Lipat kad pertama menjadi dua bahagian sama besar. Warnakan satu.",square(2,[0])],
  ["3. Kad kedua","Bahagikan kad kedua kepada empat bahagian sama besar. Warnakan satu.",square(4,[0])],
  ["4. Kad ketiga dan keempat","Warnakan dua bahagian pada kad ketiga dan tiga bahagian pada kad keempat.",square(4,[0,2]),square(4,[0,1,2])],
  ["5. Tunjuk dan ceritakan","Pilih satu kad. Sebut namanya dan cerita bagaimana kamu mengetahuinya.",square(4,[0,1,2])],
 ],
 evidence:"Semak bahawa murid menamakan kad berdasarkan bahagian berwarna daripada satu keseluruhan. Gunakan pemerhatian dan penjelasan lisan, bukan penetapan TP automatik.",
},
];
export const CORE_FRAC_CHAPTER=FRAC_CHAPTER.filter(l=>!l.optional);
export const figureTitle=(v)=>{
 if(v.unequal)return (v.n===4?"Empat":"Dua")+" bahagian tidak sama besar; "+(v.paint.length?v.paint.length+" bahagian berwarna.":"tiada bahagian berwarna.");
 if(v.n===1)return "Satu bentuk penuh.";
 return v.n+" bahagian sama besar; "+v.paint.length+" bahagian berwarna.";
};
export const lessonLocation=(id)=>FRAC_CHAPTER.find(l=>l.id===id)??FRAC_CHAPTER[0];

