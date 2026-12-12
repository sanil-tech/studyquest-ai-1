import React from "react";
import shop from "@/assets/images/story_t4_kedai_buku_wang_1796045546674.jpg";
import closingBookshop from "@/assets/images/kenali-wang-babak-penutup.webp";
import WangVisual from "./WangVisual";
export default function WangStory({lesson,ending=false,name=""}){
 const useShopArt=!ending&&lesson.openingArt==="school-bookshop";
 const useClosingArt=ending&&lesson.closingArt==="school-bookshop-sorted";
 const art=useClosingArt?closingBookshop:useShopArt?shop:null;
 const alt=useClosingArt?"Aina dan mak cik tersenyum di kaunter. Duit syiling di dulang kiri dan wang kertas di dulang kanan.":"Aina dan mak cik di kaunter kedai buku sekolah";
 return <section className="mx-auto max-w-3xl space-y-3">
 <p className="text-xs font-black uppercase tracking-widest text-emerald-700">{ending?"Misi Berjaya":"Misi"} · {lesson.scene}</p>
 <div className={art?"grid items-start gap-3 md:grid-cols-2":"mx-auto max-w-xl"}>
 {art&&<figure className="overflow-hidden rounded-2xl border border-emerald-800/20 bg-emerald-50">
 <img src={art} alt={alt} className={"block w-full "+(useClosingArt?"h-auto":"aspect-video object-cover")}/>
 <figcaption className="px-3 py-2 text-sm font-semibold text-emerald-900">{useClosingArt?"Duit syiling dan wang kertas sudah diasingkan.":"Kedai buku sekolah"}</figcaption></figure>}
 <div>
 <h2 className="mb-2 text-xl font-black text-emerald-950">{ending?(name?"Syabas, "+name+"!":"Syabas!"):(name?"Hai, "+name+"! Apa khabar?":"Hai! Apa khabar?")}</h2>
 <p className="mb-2 text-base leading-relaxed">{ending?lesson.result:lesson.story}</p>
 <p className="rounded-xl bg-emerald-100 p-3 text-base font-bold text-emerald-950">{ending?lesson.skill:lesson.challenge}</p>
 </div></div>
 <WangVisual groups={ending?(lesson.endExtra?[lesson.end,lesson.endExtra]:[lesson.end]):[lesson.open]} labels={ending&&lesson.endExtra?["Duit syiling","Wang kertas"]:[]}/>
 </section>;
}
