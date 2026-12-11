import React from "react";
import {Image} from "@/components/ui/image";
import shop from "@/assets/images/story_t4_kedai_buku_wang_1796045546674.jpg";
import WangVisual from "./WangVisual";
export default function WangStory({lesson,ending=false,name=""}){
 return <section className="mx-auto max-w-3xl space-y-3">
 <p className="text-xs font-black uppercase tracking-widest text-emerald-700">{ending?"Misi Berjaya":"Misi"} · {lesson.scene}</p>
 <div className="grid items-start gap-3 md:grid-cols-2">
 <div className="overflow-hidden rounded-2xl border border-emerald-800/20 bg-emerald-50">
 <Image src={shop} alt="Ilustrasi suasana kedai buku sekolah" className="aspect-video w-full" fittingType="fill"/>
 <p className="px-3 py-2 text-xs font-semibold text-emerald-900">Suasana kedai buku sekolah</p></div>
 <div>
 <h2 className="mb-2 text-xl font-black text-emerald-950">{ending?(name?"Syabas, "+name+"!":"Syabas!"):(name?"Hai, "+name+"! Apa khabar?":"Hai! Apa khabar?")}</h2>
 <p className="mb-2 text-base leading-relaxed">{ending?lesson.result:lesson.story}</p>
 <p className="rounded-xl bg-emerald-100 p-3 text-base font-bold text-emerald-950">{ending?lesson.skill:(name?name+", jom bantu Suku! ":"Jom bantu Suku! ")+lesson.challenge}</p>
 </div></div>
 <WangVisual groups={ending?(lesson.endExtra?[lesson.end,lesson.endExtra]:[lesson.end]):[lesson.open]} labels={ending&&lesson.endExtra?["Duit syiling","Wang kertas"]:[]}/>
 </section>;
}
