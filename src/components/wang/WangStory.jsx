import React from "react";
import shop from "@/assets/images/story_t4_kedai_buku_wang_1796045546674.jpg";
import closingBookshop from "@/assets/images/kenali-wang-babak-penutup.webp";
import nilaiPair from "@/assets/images/nilai-wang-babak-pasang.webp";
import tukarPair from "@/assets/images/tukar-wang-babak-pasang.webp";
import catatPair from "@/assets/images/catat-wang-babak-pasang.webp";
import selesaiPair from "@/assets/images/selesaikan-babak-pasang.webp";
import WangVisual from "./WangVisual";
import {cleanMissionNickname} from "@/lib/sukuMissionCopy.mjs";
import {wangSceneCopy} from "@/lib/wangMissionCopy.mjs";

const pairs={
 "nilai-wang":{src:nilaiPair,ratio:"2 / 1",alt:["Aina memegang pemadam biru. Adam memegang buku nota kuning.","Aina dan Adam sudah menyediakan wang untuk barang masing-masing."]},
 "tukar-wang":{src:tukarPair,ratio:"2.12 / 1",alt:["Adam dan Aina di kaunter untuk menukar syiling.","Adam gembira kerana sudah menukar syiling."]},
 "dapat-dan-catat-wang":{src:catatPair,ratio:"2.03 / 1",alt:["Aina membuka buku catatan di sebelah tabung.","Aina mencatat wang di dalam buku. Tabungnya ada di sebelah."]},
 "selesaikan":{src:selesaiPair,ratio:"2.08 / 1",alt:["Adam memilih pensel dan pemadam di kaunter.","Adam sudah membeli pensel dan pemadam."]}
};
function storyMoney(lesson,ending) {
 if(!ending&&lesson.id==="nilai-wang")return {groups:[lesson.open.filter(x=>x.endsWith("sen")),lesson.open.filter(x=>x.startsWith("RM"))],labels:["Syiling untuk dipilih","Wang kertas untuk dipilih"]};
 if(ending&&lesson.id==="nilai-wang")return {groups:[lesson.end,lesson.endExtra],labels:["Wang Aina · 40 sen","Wang Adam · RM6"]};
 if(ending&&lesson.endExtra)return {groups:[lesson.end,lesson.endExtra],labels:["Duit syiling","Wang kertas"]};
 const groups=[ending?lesson.end:lesson.open];
 const labels={
  "tukar-wang":[["Sebelum tukar"],["Selepas tukar"]],
  "dapat-dan-catat-wang":[["Wang hadiah"],["Wang yang disimpan"]],
  "selesaikan":[["Wang Adam sebelum bayar"],["Baki Adam"]]
 };
 return {groups,labels:labels[lesson.id]?.[Number(ending)]||[]};
}

export default function WangStory({lesson,ending=false,name="",review=false,onArtReady}){
 const useShopArt=!ending&&lesson.openingArt==="school-bookshop";
 const useClosingArt=ending&&lesson.closingArt==="school-bookshop-sorted";
 const pair=pairs[lesson.id];
 const art=pair?.src||(useClosingArt?closingBookshop:useShopArt?shop:null);
 const alt=pair?.alt[Number(ending)]||(useClosingArt?"Aina dan mak cik tersenyum selepas mengasingkan wang di kedai buku.":"Aina dan mak cik di kaunter kedai buku sekolah");
 const money=storyMoney(lesson,ending);
 const normal=wangSceneCopy(lesson,name,ending);
 const nickname=cleanMissionNickname(name);
 const words=review?{title:nickname?"Tahniah, "+nickname+"!":"Tahniah!",story:"Kamu sudah selesai ulang kaji."}:normal;
 const reportArt=img=>{if(img?.complete)onArtReady?.();};
 return <section className="mx-auto max-w-3xl space-y-3">
  <p className="text-xs font-black uppercase tracking-widest text-emerald-700">{review?"Ulang Kaji Selesai":ending?"Misi Berjaya":"Misi"} · {lesson.scene}</p>
  <div className="overflow-hidden rounded-2xl border border-emerald-800/20 bg-emerald-50/60">
   <div className={art?"grid items-start md:grid-cols-2":"mx-auto max-w-xl"}>
    {art&&<div className="overflow-hidden bg-amber-100" style={{aspectRatio:pair?.ratio||(useClosingArt?"2.25 / 1":"16 / 9")}}>
     {pair?<img src={art} alt={alt} className="block h-auto w-[200%] max-w-none"
       style={{marginLeft:ending?"-100%":"0"}} ref={onArtReady?reportArt:undefined} onLoad={onArtReady} onError={onArtReady} data-story-panel={ending?"closing":"opening"}/>
      :<img src={art} alt={alt} className={"block h-full w-full object-cover "+(useClosingArt?"object-top":"object-center")}
       ref={onArtReady?reportArt:undefined} onLoad={onArtReady} onError={onArtReady} data-story-panel={ending?"closing":"opening"}/>}
    </div>}
    <div className="space-y-2 p-3 sm:p-4">
     <h2 className="break-words text-xl font-black text-emerald-950">{words.title}</h2>
     <p className="text-base leading-relaxed">{words.story}</p>
     {!review&&<p className="break-words rounded-xl bg-emerald-100 p-3 text-base font-bold text-emerald-950">{ending&&<strong className="mb-1 block text-sm">Hari ini kamu belajar</strong>}{words.focus}</p>}
    </div>
   </div>
   {!review&&<div className="border-t border-emerald-800/20 px-3 pb-2 pt-3 sm:px-4">
    <p className="text-center text-base font-black text-emerald-950">{ending?"Lihat wang selepas misi":"Lihat wang dalam misi ini"}</p>
    <WangVisual groups={money.groups} labels={money.labels}/>
   </div>}
  </div>
 </section>;
}
