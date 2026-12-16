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
