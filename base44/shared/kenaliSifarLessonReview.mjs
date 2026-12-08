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

const REVIEWED_LESSON_AUDIO_HASHES = {
  "recap": "ebdbf2a29a07cbfad172ec3df2822fc7ecee84eda4e628cbcfa8cf5eca7d73f1",
  "mission-r2": "73f3cea937951e9f65f3a272bb911a2819224407d6291cd595d70d9eb6af3cdf",
  "flash-0-front": "c5a6940373bdd949f59503fa73a71f6a96dfa21389f8f0535b93fa13c37e7b8f",
  "flash-0-back": "b93b771bfb941a8aafdbbab378c1c89e4909a5bfbb49154ea6ad5004c0d3048d",
  "flash-1-front": "5693cc0b7ca19756e730407e2c5a3d8a20e6c6844b71a8fb0498d6de16630690",
  "flash-1-back": "ff251deffc65f7fcc8553322df48db9ff73d3b7545414242e729f2dc4db40673",
  "flash-2-front": "7be970e0410ac7dafa624e97287356d68b53dcaa23a934bb3e9e367d4082cb18",
  "flash-2-back": "f15dea7528a77a96b57c85c558d4eac1bdea9deeb63807044b18bb48a7886f01",
  "quiz-0-feedback": "93dcfd16d5f944f5c8a8a2f3bc43e0c279c9b60b370f84f7abc60e2e1339b733",
  "quiz-0": "f5b24ab914858e583fae8c1fe2e78a115cba191d6437b0afa2fea24f72fea20c",
  "quiz-1-feedback": "5483d4ea115cb21de86b81b71aae564d094fa0fb86815044b970a813f53d35b9",
  "quiz-1": "2d5918ab989e6ea2c5f517e19df24a30fb7111f0bc6bfa9e0ac9c91ffd81ff07",
  "quiz-2-feedback": "0fadd84c06005d9660c23938e5472e8ef326935429ac2c363c6b63c5e1531a4a",
  "quiz-2": "4057d58b25f6a88ed736fb023a6d30a73f6ad5ecf7f1b27486206ad7fe02149f",
  "quiz-3-feedback": "7bf04441b69cdfa66aaadfa745ae2070a51d8ebe636245393eaf294caa15a9f7",
  "quiz-3": "8ade560ac9361c1dbb9b2756c6077a353a88adb06b04f985ba2bcfd7281ad21a",
  "quiz-4-feedback": "09159e7a10b4085e40cd0175b95f33d0fb7245c5e89d8324333310396a883621",
  "quiz-4": "815981b4160ab10d37ae329bcc49f63664da53911b4346b8d9f7435575822b4c",
  "quiz-5-feedback": "4cdc1c3885b5a8fce335c8e93d1aed18fa04214c703493e9cf4af3827a7422ce",
  "quiz-5": "ab96686ca93b6c5e9e8dc5b34e01b1ab91853bde30dbe72b74821af12289649d",
  "quiz-6-feedback": "34567aded6bafe7424138a5f0f219f8c0196add3d5b3d50c02441f51feabf5a4",
  "quiz-6": "9ff60d8fbf41d35cc614ec9cf5470250bde86dc66aab93877d0696ba42e714e6",
  "quiz-7-feedback": "fd49dbec0b8e5645a14036e1f52c97d4d580206d7a96741ee0407ebfad2a602e",
  "quiz-7": "71a75996ecf98a29ccc150dba7bd338fec3bd8edb887f3ddb726f766c24ece9e",
  "quiz-8-feedback": "440aef4e4d8357c3cd024613346abb1d7af6abd14545f5e60c1b46a241b21b91",
  "quiz-8": "91d1ac522a109070ac10af10f0b59a5935eb0f8ae306c994176bbed4558256b5",
  "quiz-9-feedback": "20c5223af96d51ca29e51a005879b34d8da3537f6e71fd39db8837d15407cfa2",
  "quiz-9": "314544567115cd53519d7461e5b534a35ec651ba61156c584ea96e1f7d2f8c0e"
};
