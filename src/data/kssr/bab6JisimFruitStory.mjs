// Applies only to the current Bab 6 Studio draft, not saved pupil releases.
export const JISIM_FRUIT_STORY=Object.freeze({
  "intro": "Di meja pondok ada betik dan mangga. Buah mana lebih ringan untuk bakul kecil? Saiz sahaja tak cukup untuk kita tahu. Jom guna penimbang.",
  "placed": "Kedua-dua buah sudah di atas penimbang. Perhatikan kedudukan kedua-dua piring.",
  "principle": "Lihat betik dan mangga pada penimbang tadi. Bandingkan kedudukan kedua-dua piring. Buah pada piring yang turun lebih berat. Buah pada piring yang naik lebih ringan. Buah mana patut masuk ke dalam bakul kecil? Simpan jawapan kamu untuk Cuba.",
  "equal": "Di pondok juga ada dua kotak, merah dan hijau. Suku letak satu kotak pada setiap piring. Cuba perhatikan kedudukan kedua-dua piring.",
  "equalReveal": "Lihat, kedua-dua piring sama tinggi. Jika piring sama tinggi, kedua-dua objek sama berat. Sekarang giliran kamu.",
  "memoryFront": "Bolehkah kita tahu buah yang lebih berat hanya dengan melihat saiz?",
  "memoryBack": "Tidak. Gunakan penimbang. Bandingkan kedudukan kedua-dua piring."
});
const story=JISIM_FRUIT_STORY;
export const JISIM_BOX_RESULT_CUE="teroka-kotak-pemerhatian";
export const JISIM_FRUIT_SCRIPTS=Object.freeze({
 "teroka-0":story.intro+" Tekan Lihat contoh seterusnya.",
 "teroka-buah-diletak":story.placed,
 "teroka-2":story.principle+" Tekan Lihat contoh seterusnya.",
 "teroka-3":story.equal+" Tekan Semak kedudukan piring.",
 [JISIM_BOX_RESULT_CUE]:story.equalReveal+" Tekan Pergi ke Cuba.",
 "ingat-3-teka":story.memoryFront+" Sentuh kad untuk semak.",
 "ingat-3-jawapan":story.memoryBack+" Tekan Pergi ke Pengukuhan."
});
export function prepareJisimFruitStudy(media,{live=false}={}){
 if(live||media?.kind!=="kenali-jisim"||media?.format!=="studio-suku-draft-v1"||media.diagrams!=="sukatan-v1"||media.releaseReady!==false||!media.scripts||
   media.explore?.length!==4||media.cards?.length!==4||media.explore[0].visual?.mode!=="lift"||
   media.explore[0].visual?.objects?.join("|")!=="Kotak berisi buku|Kotak kosong"||
   media.explore[1].visual?.left!=="Betik"||media.explore[1].visual?.right!=="Mangga"||
   media.explore[2].visual?.left!=="Betik"||media.explore[2].visual?.right!=="Mangga"||
   media.explore[3].visual?.left!=="Beg merah"||media.explore[3].visual?.right!=="Beg biru")return media;
 const fruit={kind:"balance",mode:"object",objects:["Betik","Mangga"],caption:story.intro,step:1};
 const position={...media.explore[2].visual,caption:story.principle};
 const balanced={...media.explore[3].visual,left:"Kotak merah",right:"Kotak hijau",caption:story.equal};
 const explore=media.explore.map((e,i)=>i===0?{...e,title:"Buah mana lebih ringan?",say:story.intro,visual:fruit}:
  i===2?{...e,title:"Apa maksud piring turun dan naik?",say:story.principle,visual:position}:
  i===3?{...e,title:"Lihat dua kotak di pondok",say:story.equal,visual:balanced}:e);
 const cards=media.cards.map((e,i)=>i===2?{...e,visual:balanced}:i===3?{...e,front:story.memoryFront,back:story.memoryBack,visual:{...fruit,caption:story.memoryFront,step:undefined}}:e);
 // Superseded questions/narration must not survive as a legacy fallback.
 const clips=Object.fromEntries(Object.entries(media.clips??{}).filter(([key])=>!Object.hasOwn(JISIM_FRUIT_SCRIPTS,key)));
 const choiceTakes=Object.fromEntries(Object.entries(media.choiceTakes??{}).filter(([key])=>!Object.hasOwn(JISIM_FRUIT_SCRIPTS,key)));
 return {...media,explore,cards,scripts:{...media.scripts,...JISIM_FRUIT_SCRIPTS},clips,choiceTakes,fruitStoryDraft:true};
}

const weighMoves=[["Betik","Mangga"],["Kotak merah","Kotak hijau"]];
const appMedia=url=>typeof url==="string"&&/^https:\/\/media\.base44\.com\/files\/public\/6a3f271e41dc4ee0d0d5abdf\/[\w.-]+\.(?:wav|audio)$/.test(url);
export function prepareJisimPlacementPreview(media,live=false){
 if(live||media?.kind!=="kenali-jisim"||media?.format!=="studio-suku-draft-v1"||media?.diagrams!=="sukatan-v1"||media.releaseReady!==false||!media.scripts)return media;
 const clips={...media.clips},scripts={...media.scripts},choiceTakes={...media.choiceTakes};
 let changed=false;
 const practice=(media.practice??[]).map((task,i)=>{
  const pair=weighMoves[i],s=task.steps?.[1];if(!pair||task.interaction!=="weigh"||task.visual?.mode!=="two-pans")return task;
  const [placed,next]=pair,prefix="cuba-"+i+"-1",obsolete=prefix+"-pilihan-0",remaining=prefix+"-pilihan-1";
  if(task.steps[0]?.target!==placed||task.visual.left!==placed||task.visual.right!==next||s?.target!==next||
   s.options?.length!==2||s.options[0]!==placed||s.options[1]!==next||scripts[remaining]!==next+".")return task;
  scripts[obsolete]=scripts[remaining];delete scripts[remaining];
  if(appMedia(clips[remaining]))clips[obsolete]=clips[remaining];else delete clips[obsolete];
  delete clips[remaining];delete choiceTakes[prefix];
  changed=true;
  return {...task,steps:task.steps.map((x,j)=>j===1?{...x,options:[next],guidedJisimPlacement:true}:x)};
 });
 return changed?{...media,practice,clips,scripts,choiceTakes}:media;
}
export function jisimPlacementAudio(media,task,step,spec){
 const expected=weighMoves[task]?.[1],prefix="cuba-"+task+"-1",option=prefix+"-pilihan-0";
 if(media?.kind!=="kenali-jisim"||step!==1||spec?.guidedJisimPlacement!==true||!expected||
  spec.options?.length!==1||spec.options[0]!==expected||spec.target!==expected||media.scripts?.[option]!==expected+"."||
  !appMedia(media.clips?.[prefix])||!appMedia(media.clips?.[option]))return null;
 return [{key:prefix,option:null,url:media.clips[prefix]},{key:option,option:0,url:media.clips[option]}];
}
