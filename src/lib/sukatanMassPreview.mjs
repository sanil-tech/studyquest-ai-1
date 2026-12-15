export const MASS_GUIDE_COPY=Object.freeze({
 setup:"Mula dengan dua piring kosong yang sama tinggi. Letak kantung merah di piring kiri. Piring kantung turun kerana kantung lebih berat daripada piring kosong.",
 balance:"Berapa kiub sama berat dengan kantung merah? Tambah kiub yang sama jisim, satu demi satu, pada piring kanan. Apabila kedua-dua piring sama tinggi, berhenti dan kira kiub.",
 compare:"Kantung merah seimbang dengan lima kiub. Kantung hijau seimbang dengan tiga kiub. Kita boleh catat dan banding bilangan kiub kerana setiap kiub sama jisim. Tiga kurang daripada lima, jadi kantung hijau lebih ringan.",
 practice:"Berapa kiub sama berat dengan kantung merah? Tambah satu kiub pada piring kanan setiap kali. Berhenti apabila kedua-dua piring sama tinggi.",
 final:"Lihat kedua-dua piring. Adakah piring kantung dan piring kiub sudah sama tinggi?",
});
export const MASS_STORY=Object.freeze({
 openingCaption:"Bunyi air sungai kedengaran dari denai. Di atas tikar, ada dua kantung. Hanya satu akan ikut mereka.",
 openingText:"“Jom sambung berjalan!” kata Aina. Adam memandang dua kantung. “Kita nak bawa yang lebih ringan. Yang mana satu?” Suku menunjuk penimbang. “Jangan teka dulu. Kiub ini boleh bantu kita cari jawapannya.”",
 openingTask:"Timbang kedua-dua kantung dengan kiub yang sama jisim. Cari kantung yang lebih ringan.",
 closingCaption:"Adam meletakkan kantung hijau di dalam dulang. Kantung merah ditinggalkan di atas tikar.",
 closingText:"“Kantung hijau ikut kita!” seru Aina. Suku tersenyum. “Hijau seimbang dengan tiga kiub, merah dengan lima. Semua kiub sama berat, jadi hijau lebih ringan.” Adam mengangkat kantung hijau. “Jom! Denai menunggu kita.”",
});
const muted=new Set(["opening","closing","teroka-0","teroka-1","teroka-2","cuba-0-0","cuba-0-0-cuba","cuba-0-5","cuba-1-2-pilihan-0","cuba-1-2-pilihan-1","soalan-2-pilihan-0","soalan-2-pilihan-1","soalan-2-pilihan-2"]);
export function massPreflightVisual(visual,card,spec){
 if(!visual||!card||!spec)return visual;
 const ids=card.objects??[];
 const props=spec.props;
 if(visual.mode==="units")return {...visual,objectId:ids[0],illustration:props[ids[0]]};
 if(visual.mode==="pan-choices")return {...visual,leftObjectId:ids[0],rightObjectId:ids[1],leftIllustration:props[ids[0]],rightIllustration:props[ids[1]]};
 if(visual.mode==="equipment")return {...visual,equipment:[
  {id:"same-cubes",label:"Kiub sama jisim",sameMass:true},
  {id:"different-cubes",label:"Kiub berlainan jisim",sameMass:false},
  {id:"different-bottles",label:"Botol berlainan jisim",sameMass:false}
 ]};
 if(!visual.rows)return visual;
 return {...visual,rows:visual.rows.map((r,i)=>({...r,objectId:ids[i],illustration:props[ids[i]],...(visual.mode==="different-units"?{materialId:i?"wood":"metal"}:{})}))};
}
export function prepareMassQuestions(media,questions){
 const spec=media.preflight;
 if(!media.massPreview||!spec)return questions;
 return questions.map((q,i)=>{
  const id=(i<5?"teras-":"bonus-")+(i%5+1);
  return {...q,visual:massPreflightVisual(q.visual,spec.cards[id],spec)};
 });
}
export function prepareMassPreview(media,live=false){
 if(live||media?.kind!=="ukur-jisim")return media;
 const explore=media.explore.map((e,i)=>i<3?{...e,say:[MASS_GUIDE_COPY.setup,MASS_GUIDE_COPY.balance,MASS_GUIDE_COPY.compare][i]}:e);
 const practice=media.practice.map((e,i)=>i===0?{...e,prompt:MASS_GUIDE_COPY.practice,steps:e.steps.map((s,j)=>j===0?{...s,say:MASS_GUIDE_COPY.practice}:s.target==="Sudah seimbang"?{...s,say:MASS_GUIDE_COPY.final}:s)}:e);
 const clips=Object.fromEntries(Object.entries(media.clips||{}).filter(([slot])=>!muted.has(slot)));
 const choiceTakes=Object.fromEntries(Object.entries(media.choiceTakes||{}).filter(([slot])=>slot!=="cuba-1-2"&&slot!=="cuba-0-0"&&slot!=="cuba-0-5"&&slot!=="soalan-2"));
 const spec=media.preflight;
 const remap=(rows,key)=>spec?rows.map((r,i)=>({...r,visual:massPreflightVisual(r.visual,spec.cards[key+i],spec)})):rows;
 const scripts=media.scripts?{...media.scripts,...Object.fromEntries(explore.slice(0,3).map((c,i)=>["teroka-"+i,c.say])),
  opening:[media.opening.greeting,MASS_STORY.openingCaption,MASS_STORY.openingText,MASS_STORY.openingTask].filter(Boolean).join(" "),
  closing:[MASS_STORY.closingCaption,MASS_STORY.closingText].join(" "), "cuba-0-0":MASS_GUIDE_COPY.practice,"cuba-0-5":MASS_GUIDE_COPY.final}:undefined;
 return {...media,explore:remap(explore,"teroka-"),practice:remap(practice,"cuba-"),cards:remap(media.cards??[],"ingat-"),scripts,clips,choiceTakes,massPreview:true,
  opening:{...media.opening,text:MASS_STORY.openingText,task:MASS_STORY.openingTask,caption:MASS_STORY.openingCaption},
  closing:{...media.closing,text:MASS_STORY.closingText,caption:MASS_STORY.closingCaption}
 };
}
export function equalMassState(count,target){
 const safe=Math.min(target,Math.max(0,count));
 return {count:safe,tilt:target>0?safe/target-1:0,balanced:safe===target};
}
