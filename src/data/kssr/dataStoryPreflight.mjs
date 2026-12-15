// Bab 8 authoring-only adapter: reuse Data Studio and shared story/diagram gate.
import {buildDataStudioSpec} from "./dataStudioSpec.mjs";
import {diagramProblem} from "../../lib/storyDiagramContracts.mjs";
import {validateStoryDiagramPreflight} from "../../lib/storyDiagramPreflight.mjs";
const story={
 "bab8-kumpul-data":{pages:[75,76,77,78],setting:"Pondok buah Sabah",why:"Satu gundal untuk satu buah; garis kelima menyilang empat garis supaya kumpulan lima mudah dikenal.",misconception:"Kira satu objek dua kali atau tulis lima garis tegak.",before:"Lapan buah longgar, dua bakul kosong dan jadual belum diisi.",after:"Enam mangga dan dua pisang dalam bakul sebenar; jadual sepadan 6/2.",teroka:[["Dua bakul kosong","Asingkan mengikut jenis","6 mangga dan 2 pisang terasing"],["Tiada tanda","Tunjuk satu tanda bagi satu mangga","Satu objek, satu garis"],["Empat gundal","Garis kelima menyilang empat","Kumpulan lengkap lima"],["Catatan belum dikira","Kira kumpulan lima dan baki","Jadual 6 dan 2"]],cuba:[["Buah bercampur","Sentuh tiga mangga unik","Tiga mangga dalam bakul"],["Nol gundal","Sentuh lima bola berlainan","Tanda kelima silang; 5 muncul selepas selesai"],["Bilangan belum diisi","Kira tanda baris Kucing","Paparkan 2/3 hanya selepas jawapan betul"]]},
 "bab8-piktograf":{pages:[79,80,81],setting:"Pondok dan papan pilihan buah",why:"Simbol murid yang seiras masing-masing mewakili seorang; petunjuk tetap menentukan nilai simbol.",misconception:"Kira tajuk/ikon label sebagai data, atau sangka satu gambar mewakili lebih daripada seorang.",before:"Tiga baris berlabel, tiada simbol data.",after:"Papan sama berisi 3 simbol Epal, 2 Pisang, 1 Mangga.",teroka:[["Papan kosong","Baca tajuk dan petunjuk","Kenal satu simbol bagi seorang"],["Simbol seiras","Kira satu baris","Bilangan pada baris dipadankan"],["Dua baris","Banding bilangan simbol","Kenal yang lebih banyak"],["Baris kosong","Cari baris tanpa simbol","Tiada simbol bermakna sifar"]],cuba:[["Petak kosong","Sentuh tiga petak untuk isi baris","Tiga simbol seiras muncul"],["Papan tidak ditanda","Pilih baris paling sedikit","Pisang dipilih"],["Tiada baris disorot","Cari dua baris sama banyak","Merah dan Biru dipilih"]]},
 "bab8-selesaikan":{pages:[82,83,84],setting:"Pondok hentian sekolah dan papan perjalanan",why:"Kutip setiap pilihan sekali, pilih wakilan yang sesuai, kemudian guna bilangan asal untuk mentafsir jumlah, beza dan keputusan.",misconception:"Kira satu murid dua kali atau anggap pertukaran pilihan mengubah jumlah semua murid.",before:"Tiga baris perjalanan belum diisi.",after:"Jadual asal berisi bas sekolah 6, basikal 2 dan jalan kaki 1; bas dipilih paling ramai.",teroka:[["Kad perjalanan belum dikelaskan","Asingkan ikut tiga cara","Tiga kumpulan perjalanan"],["Jadual kosong","Catat gundal mengikut kumpulan","Catatan 6, 2 dan 1"],["Jadual lengkap","Banding tiga baris","Bas sekolah paling ramai"],["Papan permainan","Baca petunjuk kemudian campur bilangan","Dua kumpulan memberi jumlah"],["Data dan bahan tersedia","Padankan satu demi satu","Semak cukup atau baki"]],cuba:[["Soalan tafsir jadual","Kira gundal bagi baris diminta","5 direkod"],["Dua baris permainan","Sentuh gambar setiap kumpulan","Lima murid semuanya"],["Piktograf tidak ditanda","Kira gambar Gasing","Dua dipilih"]]}
};
const tok=x=>x.toLowerCase().trim();
const maxOrMin=(g,most)=>{const a=Object.entries(g??{});if(!a.length)return null;const n=(most?Math.max:Math.min)(...a.map(x=>x[1]));const hits=a.filter(x=>x[1]===n);return hits.length===1?hits[0][0]:null;};
const count=(v,x)=>v?.objects?.filter(a=>tok(a)===tok(x)).length;
const displayed=(q,d)=>q.visual?.kind==="tally-table"&&q.visual.revealCounts===true||d?.hideCounts===false;
const textMap=[
 null,
 [
  {exact:'Yang manakah menunjukkan semua botol?', op:v=>v?.objects?.filter(x=>/: botol$/.test(x)).map(x=>x[0]).join(' dan ').replace(/^/,'Botol ')},
  {exact:'Berapa biji mangga?', op:v=>count(v,'mangga')},
  {exact:'Kad mana menunjukkan catatan yang betul?', op:v=>'Pensel '+count(v,'pensel')+', pemadam '+count(v,'pemadam')},
  {exact:'Ali mengira bola yang sama dua kali. Apa patut Ali buat?',op:v=>count(v,'bola')===3?'Kira bola sekali sahaja':null},
  {exact:'Lihat gundal pada baris Cawan. Berapa cawan?',show:false,op:v=>v?.groups?.Cawan},
  {exact:'Apakah cara yang sesuai untuk merekod pilihan buah rakan?',op:()=> 'Tanya seorang demi seorang dan catat'},
  {exact:'Nisa sudah beri satu undi. Perlukah Nisa dicatat sekali lagi?',op:()=> 'Tidak, sekali sahaja'},
  {exact:'Ikan dipilih 2 murid. Seorang murid lagi memilih ikan. Berapa pilihan ikan sekarang?',op:()=>2+1},
  {exact:'Ada 2 daun hijau dan 2 daun kuning. Catatan kumpulan mana yang betul?',op:v=>'Hijau '+count(v,'daun hijau')+', kuning '+count(v,'daun kuning')},
  {exact:'Catatan menunjukkan bentuk bulat 2 dan segi tiga 2. Pilihan mana mesti sama banyak?',op:()=> 2===2?'Bulat dan segi tiga':null},
 ],
 [
  {exact:'Satu gambar murid mewakili berapa orang?',op:v=>v?.key==='1 gambar murid = 1 orang'?1:null},
  {exact:'Berapa pilihan untuk pisang?',show:false,op:v=>v?.groups?.Pisang},
  {exact:'Buah manakah yang paling disukai?',show:false,op:v=>maxOrMin(v.groups,true)},
  {exact:'Buah manakah yang paling kurang disukai?',show:false,op:v=>maxOrMin(v.groups,false)},
  {exact:'Baris Biru tiada gambar. Berapa pilihan untuk biru?',show:false,op:v=>v?.groups?.Biru},
  {exact:'Warna mana mendapat bilangan pilihan yang sama?',show:false,op:v=>Number.isInteger(v?.groups?.Merah)&&v.groups.Merah===v.groups.Hijau?'Merah dan hijau':null},
  {exact:'Berapa gambar perlu ditambah supaya pilihan mangga sama banyak dengan pisang?',show:false,op:v=>v.groups.Pisang-v.groups.Mangga},
  {exact:'Berapa gambar epal dan pisang jika digabungkan?',show:false,op:v=>v.groups.Epal+v.groups.Pisang},
  {exact:'Jika seorang lagi memilih hijau, berapa gambar perlu ada pada baris Hijau?',show:false,op:v=>v.groups.Hijau+1},
  {exact:'Jika dua orang memilih pisang, berapa gambar murid perlu ada pada baris Pisang?',op:v=>count(v,'murid')},
 ],
 [
  {exact:'Cara manakah digunakan oleh paling ramai murid untuk ke sekolah?',op:v=>maxOrMin(v.groups,true)},
  {exact:'Berapa murid memilih bola dan gasing semuanya?',show:false,op:v=>v.groups.Bola+v.groups.Gasing},
  {exact:'Berapa lebihnya bilangan murid yang memilih layang-layang berbanding gasing?',show:false,op:v=>v.groups['Layang-layang']-v.groups.Gasing},
  {exact:'Lihat baris Bas sekolah. Berapa murid naik bas sekolah?',show:false,op:v=>v.groups['Bas sekolah']},
  {exact:'Suku ada 2 set gasing untuk stesen. Cukupkah jika setiap murid yang memilih gasing mendapat 1 set?',show:false,op:v=>2-v.groups.Gasing===0?'Cukup, tiada baki':null},
  {exact:'Yang manakah benar tentang pilihan aktiviti ini?',show:false,op:v=>Number.isInteger(v?.groups?.Lukisan)&&v.groups.Lukisan===v.groups.Cerita?'Lukisan dan cerita sama banyak':null},
  {exact:'Berapa murid memilih lukisan, cerita atau nyanyian semuanya?',show:false,op:v=>v.groups.Lukisan+v.groups.Cerita+v.groups.Nyanyian},
  {exact:'Satu murid bertukar pilihan daripada cerita kepada nyanyian. Berapa pilihan nyanyian sekarang?',show:false,op:v=>v.groups.Cerita>=1?v.groups.Nyanyian+1:null},
  {exact:'Selepas satu murid bertukar daripada cerita kepada nyanyian, adakah jumlah pilihan berubah?',show:false,op:v=>v.groups.Cerita>=1&&v.groups.Cerita+v.groups.Nyanyian===v.groups.Cerita-1+(v.groups.Nyanyian+1)?'Tidak, jumlahnya sama':null},
  {exact:'Suku sediakan tiga buku cerita dan tiga set lukisan, satu untuk setiap murid dalam dua kumpulan itu. Berapa set dan buku semuanya diperlukan?',show:false,op:v=>v.groups.Cerita===3&&v.groups.Lukisan===3?v.groups.Cerita+v.groups.Lukisan:null},
 ],
];
const missionRule={"bab8-kumpul-data":1,"bab8-piktograf":2,"bab8-selesaikan":3};
function inspectDataDiagram(v){
 // A set may contain repeated labels (three mangoes are three positions, not one item).
 // If objects are explicitly lettered, every item needs a distinct stable letter.
 if(v?.kind!=="objects")return diagramProblem(v);
 const values=v.objects;
 if(!Array.isArray(values)||values.length<1||values.length>40||!values.every(x=>typeof x==="string"&&x.trim()))return "Set objek data tidak sah.";
 const tagged=values.filter(x=>x.includes(":"));
 if(tagged.length&&(!values.every(x=>/^[A-Z]: [^:]+$/.test(x))||new Set(values.map(x=>x[0])).size!==values.length))return "ID label objek berulang atau tidak lengkap.";
 return null;
}
const genericQuestion=(rule,d,row)=>{
 const r=textMap[rule?.bank]?.[rule?.index];
 if(!r||row.copy!==r.exact||r.show===false&&displayed({visual:d},d))return null;
 if(d&&(inspectDataDiagram(d)!==null||d.kind==='pictograph'&&d.hideCounts!==true&&r.show===false))return null;
 try{const answer=r.op(d);return (typeof answer==='string'&&answer.length||Number.isSafeInteger(answer)&&answer>=0)?String(answer):null;}catch{return null;}
};
const card=(initial,during,end,extra={})=>({initial,during,end,action:during,reveal:"Dedah hasil selepas langkah disahkan; jangan tandakan jawapan lebih awal.",wrong:"Kekalkan keadaan asal dan beri petunjuk tanpa mendedahkan jawapan.",reset:"Buka semula langkah untuk memulakan keadaan asal.",...extra});
export function checkDataStoryPreflight(draft,{clips={},takes={}}={}){
 const d=story[draft?.id];if(!d)return {enabled:false,authoring:false,errors:["Misi Data tidak disokong."]};
 let build;
 try { build=buildDataStudioSpec(draft,clips,takes); } catch (error) { return {enabled:true,authoring:false,errors:["Skema Studio: "+error.message]}; }
 const media=build.story.sukuJourney;
 const key=draft.id+":opening", rows={
  sapaan:card("Draf belum dibuka","Dengar atau baca sapaan","Misi dibuka"),
  misi:card(d.before,media.opening.task,"Murid kenal tujuan; hasil belum diisi"),
 };
 d.teroka.forEach((x,i)=>rows["teroka-"+i]=card(...x)); d.cuba.forEach((x,i)=>rows["cuba-"+i]=card(...x));
 media.cards.forEach((v,i)=>rows["ingat-"+i]=card(v.front,"Buka kad Ingat",v.back));
 build.questions.forEach((q,i)=>rows[(i<5?"teras-":"bonus-")+(i%5+1)]=card("Semua pilihan tidak bertanda","Pilih satu pilihan; guru semak peta data",q.explanation,{rule:{bank:missionRule[draft.id],index:i}}));
 rows["misi-berjaya"]=card("Lima Pengukuhan betul","Baca keputusan yang sepadan dengan tugas",d.after);
 media.preflight={scope:"data-authoring-only",skill:draft.objective||media.closing.skill,why:d.why,misconception:d.misconception,setting:d.setting,motive:media.opening.text,pupilAction:media.opening.task,success:d.after,camera:"Lokasi, watak dan kamera sama antara dua gambar; bilangan dan jadual kekal daripada pemapar deterministik.",rendererVersion:"data-v1",
 curriculum:{reference:"Buku Teks Matematik Tahun 1 SK KSSR Semakan 2017, Jilid 2, Bab Data",pages:d.pages,sp:draft.sp,status:"verified"},
 art:{opening:{assetId:key,assetState:media.storyArt?.opening?"actual":"planned",state:d.before,prompt:media.opening.artPrompt,reference:media.storyArt?.opening?.reference??"lejar-cerita-Data",url:media.storyArt?.opening?.url},
      ending:{assetId:draft.id+":ending",assetState:media.storyArt?.ending?"actual":"planned",state:d.after,prompt:media.closing.artPrompt,reference:key,url:media.storyArt?.ending?.url}},
 props:{storyLocation:d.setting},cards:rows,renderCases:["story-pair","diagram-counts","wrong-retry","reset","no-early-reveal","quiz-and-bonus","asset-fallback"],audioEvidence:clips};
 return validateStoryDiagramPreflight(media,build.questions,{deriveAnswer:genericQuestion,inspectDiagram:inspectDataDiagram});
}

