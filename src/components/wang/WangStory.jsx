import React from "react";
import shop from "@/assets/images/story_t4_kedai_buku_wang_1796045546674.jpg";
import WangVisual from "./WangVisual";
export default function WangStory({lesson,ending=false,name=""}){
 const useShopArt=!ending&&lesson.openingArt==="school-bookshop";
 return <section className="mx-auto max-w-3xl space-y-3">
 <p className="text-xs font-black uppercase tracking-widest text-emerald-700">{ending?"Misi Berjaya":"Misi"} · {lesson.scene}</p>
 <div className={useShopArt?"grid items-start gap-3 md:grid-cols-2":"mx-auto max-w-xl"}>
 {useShopArt&&<div className="overflow-hidden rounded-2xl border border-emerald-800/20 bg-emerald-50">
 <img src={shop} alt="Aina dan mak cik di kaunter kedai buku sekolah" className="aspect-video w-full object-cover"/>
 <p className="px-3 py-2 text-xs font-semibold text-emerald-900">Kedai buku sekolah</p></div>}
 <div>
 <h2 className="mb-2 text-xl font-black text-emerald-950">{ending?(name?"Syabas, "+name+"!":"Syabas!"):(name?"Hai, "+name+"! Apa khabar?":"Hai! Apa khabar?")}</h2>
 <p className="mb-2 text-base leading-relaxed">{ending?lesson.result:lesson.story}</p>
 <p className="rounded-xl bg-emerald-100 p-3 text-base font-bold text-emerald-950">{ending?lesson.skill:lesson.challenge}</p>
 </div></div>
 <WangVisual groups={ending?(lesson.endExtra?[lesson.end,lesson.endExtra]:[lesson.end]):[lesson.open]} labels={ending&&lesson.endExtra?["Duit syiling","Wang kertas"]:[]}/>
 </section>;
}
