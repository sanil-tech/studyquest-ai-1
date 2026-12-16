// Applies only to the current Bab 6 Studio draft, not saved pupil releases.
export const JISIM_FRUIT_STORY=Object.freeze({
  "intro": "Alamak, dua kotak ini sama saiz! Kotak merah ada mangga. Kotak hijau kosong. Kotak berisi mangga lebih berat. Jadi, saiz sama tak semestinya sama berat. Jom timbang betik dan mangga untuk misi kita.",
  "equal": "Aina isi kotak hijau tadi dengan buah. Sekarang kedua-dua kotak ada di atas penimbang. Lihat, kedua-dua piring sama tinggi! Ini bermaksud dua kotak itu sama berat.",
  "memoryFront": "Dua kotak sama saiz. Adakah beratnya mesti sama?",
  "memoryBack": "Tidak semestinya. Kotak berisi mangga lebih berat daripada kotak kosong."
});
export const JISIM_FRUIT_SCRIPTS=Object.freeze({
  "teroka-0": "Alamak, dua kotak ini sama saiz! Kotak merah ada mangga. Kotak hijau kosong. Kotak berisi mangga lebih berat. Jadi, saiz sama tak semestinya sama berat. Jom timbang betik dan mangga untuk misi kita. Tekan Lihat contoh seterusnya.",
  "teroka-3": "Aina isi kotak hijau tadi dengan buah. Sekarang kedua-dua kotak ada di atas penimbang. Lihat, kedua-dua piring sama tinggi! Ini bermaksud dua kotak itu sama berat. Tekan Pergi ke Cuba.",
  "ingat-3-teka": "Dua kotak sama saiz. Adakah beratnya mesti sama? Sentuh kad untuk semak.",
  "ingat-3-jawapan": "Tidak semestinya. Kotak berisi mangga lebih berat daripada kotak kosong. Tekan Pergi ke Pengukuhan."
});
export function prepareJisimFruitStudy(media,{live=false}={}){
 if(live||media?.kind!=="kenali-jisim"||media?.format!=="studio-suku-draft-v1"||media.diagrams!=="sukatan-v1"||media.releaseReady!==false||!media.scripts||
   media.explore?.length!==4||media.cards?.length!==4||media.explore[0].visual?.mode!=="lift"||
   media.explore[0].visual?.objects?.join("|")!=="Kotak berisi buku|Kotak kosong"||
   media.explore[1].visual?.left!=="Betik"||media.explore[1].visual?.right!=="Mangga"||
   media.explore[3].visual?.left!=="Beg merah"||media.explore[3].visual?.right!=="Beg biru")return media;
 const boxes=["Kotak merah berisi mangga","Kotak hijau kosong"];
 const compare={...media.explore[0].visual,objects:boxes,caption:JISIM_FRUIT_STORY.intro,showContents:true,storyFruitBoxes:true};
 const balanced={...media.explore[3].visual,left:"Kotak merah",right:"Kotak hijau",caption:JISIM_FRUIT_STORY.equal};
 const explore=media.explore.map((e,i)=>i===0?{...e,title:"Kotak sama saiz",say:JISIM_FRUIT_STORY.intro,visual:compare}:
   i===3?{...e,title:"Dua kotak sama berat",say:JISIM_FRUIT_STORY.equal,visual:balanced}:e);
 const cards=media.cards.map((e,i)=>i===2?{...e,visual:balanced}:i===3?{...e,front:JISIM_FRUIT_STORY.memoryFront,back:JISIM_FRUIT_STORY.memoryBack,visual:{...compare,step:undefined}}:e);
 const clips=Object.fromEntries(Object.entries(media.clips??{}).filter(([key])=>!Object.hasOwn(JISIM_FRUIT_SCRIPTS,key)));
 return {...media,explore,cards,scripts:{...media.scripts,...JISIM_FRUIT_SCRIPTS},clips,fruitStoryDraft:true};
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
