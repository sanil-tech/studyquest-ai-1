export const ZERO_MISSION_QUESTION = "Lihat bakul Adam. Ada epal atau tiada epal?";
export const ZERO_MISSION_GUIDE = "Hari ini kita belajar maksud sifar.";
export const ZERO_CAPSTONE = "kenali-sifar-r2";
export const ZERO_SUMMARY = [
  "Kira benda yang soalan minta.",
  "Jika tiada benda yang kita kira, bilangannya sifar.",
  "Kita tulis sifar sebagai 0.",
];
export const ZERO_ITEMS = ["epal","pensel","guli","biskut","buku","pemadam"];
export const ZERO_CONTAINERS = ["bakul","kotak","mangkuk","pinggan"];
export function readZeroDiagram(v) {
  if (v?.type !== "zero_container" || !ZERO_ITEMS.includes(v.item) ||
      !ZERO_CONTAINERS.includes(v.container) || !Number.isInteger(v.count) ||
      v.count < 0 || v.count > 5 || !["isi","bekas"].includes(v.target)) return null;
  return {type:v.type, item:v.item, container:v.container, count:v.count, target:v.target};
}
const diagram = (container,item,count,target="isi") => ({type:"zero_container",container,item,count,target});
const targets = [{category:"ada_objek",title:"Ada isi"},{category:"sifar",title:"Tiada isi"}];
const practice = (id,label,visual) => ({id,label,category:visual.count ? "ada_objek" : "sifar",visual});
export const ZERO_PRACTICE_R2 = {
  widget_type:"drag_and_drop", instruction:"Lihat gambar. Tekan Ada isi atau Tiada isi.",
  seed_data:{targets, items:[
    practice("1","Tiga buku dalam kotak",diagram("kotak","buku",3)),
    practice("2","Kotak tanpa pensel",diagram("kotak","pensel",0)),
    practice("3","Dua pemadam dalam kotak",diagram("kotak","pemadam",2)),
    practice("4","Bakul kosong",diagram("bakul","epal",0)),
  ]},
};
export const ZERO_FLASH_R2 = [
  {term:"Bakul",prompt:"Berapa biji epal di dalam bakul?",definition:"0. Tiada epal di dalam bakul.",visual:diagram("bakul","epal",0)},
  {term:"Kotak",prompt:"Berapa buah kotak yang kamu lihat?",definition:"1 kotak. Kotak masih ada walaupun kosong.",visual:diagram("kotak","pensel",0,"bekas")},
  {term:"Mangkuk",prompt:"Berapa biji guli di dalam mangkuk?",definition:"2 biji guli. Mangkuk ini ada isi.",visual:diagram("mangkuk","guli",2)},
];
const q = (i,stem,options,correct_index,explanation,hint,visual=null) => ({
  stem,options,correct_index,explanation,hint,visual,round:i<5?"core":"practice",tp_level:"",
  misconception_tag:visual?.target==="bekas"?"isi_vs_bekas":"konsep_sifar",
});
export const ZERO_QUESTIONS_R2 = [
  q(0,"Berapa batang pensel di dalam kotak?",["2","0","1","3"],1,"Tiada pensel di dalam kotak. Bilangannya sifar.","Lihat isi kotak. Kira pensel sahaja.",diagram("kotak","pensel",0)),
  q(1,"Pilih angka bagi bilangan sifar.",["0","1","2","5"],0,"Kita tulis sifar sebagai 0.","Ingat angka yang kita tulis apabila tiada benda yang dikira."),
  q(2,"Berapa buah bakul yang kamu lihat?",["0","2","1","3"],2,"Ada 1 bakul. Yang sifar ialah bilangan epal.","Kali ini kita kira bakul, bukan epal.",diagram("bakul","epal",0,"bekas")),
  q(3,"Berapa biji guli di dalam mangkuk?",["1","0","3","2"],3,"Ada 2 biji guli di dalam mangkuk.","Tunjuk dan kira setiap guli satu demi satu.",diagram("mangkuk","guli",2)),
  q(4,"Pinggan Sara kosong. Berapa keping biskut di atas pinggan?",["3","0","1","2"],1,"Tiada biskut di atas pinggan. Bilangannya sifar.","Bayangkan pinggan itu. Adakah biskut di atasnya?"),
  q(5,"Berapa batang pensel di dalam kotak ini?",["3","0","2","1"],0,"Ada 3 batang pensel di dalam kotak.","Kira setiap pensel, bukan kotaknya.",diagram("kotak","pensel",3)),
  q(6,"Berapa buah mangkuk yang kamu lihat?",["2","0","3","1"],3,"Mangkuk kosong itu masih ada. Bilangan mangkuk ialah 1.","Kira mangkuk sahaja, walaupun tiada guli.",diagram("mangkuk","guli",0,"bekas")),
  q(7,"Berapa keping biskut yang ada di atas pinggan ini?",["1","3","0","2"],2,"Pinggan ini tiada biskut. Bilangannya sifar.","Perhatikan bahagian atas pinggan.",diagram("pinggan","biskut",0)),
  q(8,"Ada satu kotak dan satu buku di dalamnya. Ayat manakah yang betul?",["Kotak sahaja","Buku dan kotak, masing-masing satu","Tiada apa-apa","Buku sahaja"],1,"Satu kotak dan satu buku. Kedua-duanya boleh dikira berasingan.","Cari bekasnya dahulu. Kemudian lihat isinya."),
  q(9,"Adam mengeluarkan semua epal dari bakul. Apa yang masih ada di atas meja?",["Epal di dalam bakul","Dua bakul","Tiada bakul","Bakul kosong"],3,"Bakul masih ada. Hanya epal yang dikeluarkan.","Yang dikeluarkan ialah epal, bukan bakul."),
];
const zeroSig = ({practice,recap,quiz})=>JSON.stringify([practice?.seed_data?.items?.map(x=>[x.label,x.category,x.visual??null]),recap?.flashcards?.map(x=>[x.term,x.definition,x.visual??null,x.prompt??null]),recap?.summary_points,quiz?.questions?.map(x=>[x.stem,x.options,x.correct_index,x.explanation,x.visual??null,x.hint??null])]);
const archivedSignature = "[[[\"Tiga buku\",\"ada_objek\",null],[\"Tiada pensel\",\"sifar\",null],[\"Dua pemadam\",\"ada_objek\",null],[\"Bakul kosong\",\"sifar\",null]],[[\"Bekas\",\"Tempat untuk meletakkan objek.\",null,null],[\"Sifar\",\"Keadaan apabila tiada objek di dalam bekas.\",null,null],[\"Simbol 0\",\"Tanda untuk menunjukkan sifar.\",null,null]],[\"Bekas ialah tempat menyimpan objek.\",\"Jika tiada apa-apa di dalam, isinya sifar.\",\"Simbol sifar ditulis sebagai 0.\"],[[\"Dalam cerita tadi, apakah yang ada di dalam bakul Adam?\",[\"Lima epal\",\"Satu epal\",\"Sifar epal\",\"Dua epal\"],2,\"Bakul Adam kosong, jadi bilangannya ialah sifar.\",null,null],[\"Simbol yang manakah menunjukkan tiada objek?\",[\"1\",\"0\",\"2\",\"5\"],1,\"Simbol 0 bermaksud sifar atau tiada objek.\",null,null],[\"Jika sebuah kotak tidak berisi apa-apa, berapakah bilangan isinya?\",[\"Sifar\",\"Satu\",\"Dua\",\"Tiga\"],0,\"Tiada objek di dalam kotak bermaksud sifar.\",null,null],[\"Antara berikut, yang manakah menunjukkan konsep sifar?\",[\"Sebuah bakul ada epal\",\"Sebuah bakul tiada epal\",\"Sebuah bakul ada banyak epal\",\"Sebuah bakul ada lima epal\"],1,\"Bakul yang tiada epal menunjukkan konsep sifar.\",null,null],[\"Apakah maksud sifar?\",[\"Ada satu objek\",\"Ada banyak objek\",\"Ada dua objek\",\"Tiada objek langsung\"],3,\"Sifar bermaksud tiada objek di dalam bekas.\",null,null],[\"Terdapat sebuah beg kosong. Berapa bilangan pen di dalamnya?\",[\"Sifar\",\"Satu\",\"Lima\",\"Tiga\"],0,\"Beg kosong bermaksud sifar pen.\",null,null],[\"Pilih situasi yang menunjukkan bilangan sifar.\",[\"Satu buku di atas meja\",\"Tiada pembaris di dalam bekas\",\"Dua pensel di dalam kotak\",\"Lima guli di dalam mangkuk\"],1,\"Tiada pembaris bermaksud sifar.\",null,null],[\"Bekas yang manakah mewakili simbol 0?\",[\"Bekas yang penuh\",\"Bekas yang ada satu objek\",\"Bekas yang tiada isi\",\"Bekas yang ada lima objek\"],2,\"Simbol 0 digunakan untuk bekas yang tiada isi.\",null,null],[\"Jika kamu mengeluarkan semua pensel dari kotak, berapakah bilangan pensel yang tinggal?\",[\"Sifar\",\"Satu\",\"Dua\",\"Tiga\"],0,\"Apabila semua dikeluarkan, tiada apa yang tinggal, iaitu sifar.\",null,null],[\"Apakah yang membezakan bekas dengan sifar objek?\",[\"Bekas hilang\",\"Tiada perbezaan\",\"Bekas itu masih ada tetapi tiada isi\",\"Bekas itu menjadi sifar\"],2,\"Bekas tetap ada, cuma isinya sifar.\",null,null]]]";
export function reviewKenaliSifarLesson({story,objective,practice,recap,quiz,terokaRevision}) {
  const archived = Boolean(terokaRevision) && zeroSig({practice,recap,quiz}) === archivedSignature;
  const revised = archived || story?.zero_revision === ZERO_CAPSTONE;
  return {
    revised, archived, story,
    objective:archived ? {...objective,i_can_statement:"Saya boleh kenal angka 0 dan bezakan bekas dengan isinya."} : objective,
    practice:archived ? ZERO_PRACTICE_R2 : practice,
    recap:archived ? {...recap,summary_points:ZERO_SUMMARY,flashcards:ZERO_FLASH_R2} : recap,
    quiz:archived ? {...quiz,questions:ZERO_QUESTIONS_R2} : quiz,
  };
}

export function reviewedLessonPlaybackManifest(manifest, archived) {
  if (!manifest || !archived) return manifest;
  return Object.fromEntries(Object.entries(manifest).filter(([key, clip]) =>
    !Object.hasOwn(REVIEWED_LESSON_AUDIO_HASHES,key) || clip?.hash === REVIEWED_LESSON_AUDIO_HASHES[key]));
}

const REVIEWED_LESSON_AUDIO_HASHES = {};
