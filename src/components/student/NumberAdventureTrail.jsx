import React,{useRef,useState} from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Compass, Flag, Footprints, Leaf, Mountain, RotateCcw, Waves } from "lucide-react";
import {ADD_SUB_RELEASE_ORDER,addSubTitle,reviewedAddSubMission} from "../../../base44/shared/reviewedAddSubRelease.mjs";
import { NUMBER_LESSON_TOTAL, numberTextbookStop } from "@/lib/numberLiveCatalog.mjs";
import sukuPortrait from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";
import islandArt from "@/assets/images/subject_matematik_art_1796042293773.jpg";

import {trailWindow} from "@/lib/adventureTrailWindow.mjs";
import rambutanArt from "@/assets/images/story_t1_kebun_rambutan_1796045542756.jpg";
import zeroArt from "@/assets/images/kenali-sifar-storybook.webp";
import writeArt from "@/assets/images/tulis-0-10-papan-siap.webp";
import twentyArt from "@/assets/images/kenali-11-20-storybook.webp";
import writeTwentyArt from "@/assets/images/tulis-11-20-storybook.webp";
import seedArt from "@/assets/images/kenali-21-100-bekalan-benih.webp";
import groupArt from "@/assets/images/dua-bakul-suku.webp";
import kantinArt from "@/assets/images/story_t2_kantin_karipap_1796045543896.jpg";
import scaleArt from "@/assets/images/story_t1_berkas_puluh_1796045544837.jpg";
import pencilArt from "@/assets/images/story_beg_sekolah_pensel_1796078441204.jpg";
import "./numberAdventureCards.css";

const assets={1:rambutanArt,2:groupArt,3:zeroArt,4:writeArt,5:groupArt,6:twentyArt,7:writeTwentyArt,8:seedArt,9:scaleArt,10:rambutanArt};
function trailArt(stop,group,addition){
 return addition?[kantinArt,pencilArt,kantinArt][(group-1)%3]:(assets[stop]||islandArt);
}
const ROUTE = [
  { min: 1, max: 5, name: "Jejak Nombor", hint: "Kenal, tulis dan gabung nombor kecil.", Icon: Leaf, tint: "bg-[#E9F3E5] text-[#1F532E] border-[#C2DBBD]" },
  { min: 6, max: 10, name: "Jambatan Nombor", hint: "Kenali nombor hingga 100 dan bandingkan.", Icon: Waves, tint: "bg-[#E4F3F2] text-[#164F56] border-[#B9DAD6]" },
  { min: 11, max: 14, name: "Puncak Nombor", hint: "Susun nombor, cari pola, anggar dan bundarkan.", Icon: Mountain, tint: "bg-[#FFF1DB] text-[#784519] border-[#EAD0A9]" },
];

const ADD_SUB_ROUTE=[
  {min:1,max:4,name:"Jejak Tambah",hint:"Satukan kumpulan dan cari jumlah.",Icon:Leaf,tint:"bg-[#E9F3E5] text-[#1F532E] border-[#C2DBBD]"},
  {min:5,max:8,name:"Jejak Tolak",hint:"Ambil sebahagian dan kira baki.",Icon:Waves,tint:"bg-[#E4F3F2] text-[#164F56] border-[#B9DAD6]"},
  {min:9,max:12,name:"Cabaran Suku",hint:"Guna tambah dan tolak dalam cerita.",Icon:Mountain,tint:"bg-[#FFF1DB] text-[#784519] border-[#EAD0A9]"},
];
export default function NumberAdventureTrail({ lessons, subjectId, topicId, statusForLesson, chapter="number", preview=false }) {
  const [selected,setSelected]=useState(null),[demo,setDemo]=useState("");
  const gridHeading=useRef(null);
  const addSub=chapter==="add-sub";
  const title=addSub?"Tambah dan Tolak (Asas)":"Nombor hingga 100";
  const waypoints=addSub?ADD_SUB_ROUTE:ROUTE;
  const total=addSub?ADD_SUB_RELEASE_ORDER.length:NUMBER_LESSON_TOTAL;
  const stops = lessons.flatMap((lesson) => {
    const mission=addSub?reviewedAddSubMission(lesson):null;
    const place=addSub?mission?{stop:ADD_SUB_RELEASE_ORDER.indexOf(mission)+1,name:addSubTitle(mission).split(" — ")[1]}:null:numberTextbookStop(lesson);
    return place ? [{ ...place, lesson, status: statusForLesson(lesson) }] : [];
  });
  const complete = stops.filter((s) => s.status === "completed").length;
  const {groups,active,cards,page,last,recommended}=trailWindow(waypoints,stops,selected);
  function choose(min,index){
    const changed=min!==active.min||index!==page;
    setSelected({min,page:index});setDemo("");
    if(changed)requestAnimationFrame(()=>gridHeading.current?.focus({preventScroll:true}));
  }

  return (
    <div className="bg-[#F6F8EE] p-3 text-[#1A382B] sm:p-5">
      <header className="relative isolate grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 overflow-hidden rounded-2xl bg-[#163D30] p-4 text-white sm:p-6">
        <img src={islandArt} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover object-center opacity-45" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-[#102F25] via-[#102F25]/95 to-[#163D30]/70" />
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-x-2 text-sm font-bold text-[#FFE39A]">
            <Compass aria-hidden="true" className="size-4 shrink-0" /> Pulau Nombor · Bab {addSub?2:1}
          </p>
          <h2 className="mt-1 font-heading text-2xl font-extrabold leading-tight sm:text-3xl">{title}</h2>
          <p className="mt-2 text-sm text-[#F1F9EF] sm:text-base">{addSub?"Bantu Suku kira jumlah dan baki. Pilih satu hentian untuk mula!":"Ikut jejak Suku. Pilih satu hentian untuk mula!"}</p>
          <p className="mt-2 flex flex-wrap items-center gap-x-2 text-sm font-semibold text-[#FFE39A]">
            <Flag aria-hidden="true" className="size-4 shrink-0" />
            {stops.length === total ? `${total} hentian` : `${stops.length} daripada ${total} hentian tersedia`}
            {complete > 0 && <span>· {complete} selesai</span>}
          </p>
        </div>
        <img src={sukuPortrait} alt="Suku Penyu" className="size-16 rounded-2xl border-2 border-[#FFE39A] bg-[#204732] object-cover sm:size-24" />
      </header>

      {active&&<div className="sq-adventure-cards">
        <div className="sq-adventure-controls" aria-label="Pilih bahagian pengembaraan" role="group">
          {groups.map(({ min, name, Icon }) => (
            <button key={min} type="button" aria-pressed={active.min===min} onClick={()=>choose(min,0)}>
              <Icon aria-hidden="true" size={20}/><span>{name}</span>
            </button>
          ))}
        </div>
        <div className="sq-adventure-heading">
          <div><h3 ref={gridHeading} tabIndex={-1}>{active.name}</h3><p>{active.hint}</p></div>
          <span aria-label={"Halaman "+(page+1)+" daripada "+(last+1)}>{page+1}/{last+1}</span>
        </div>
        <ol className="sq-adventure-grid" aria-label={active.name}>
          {cards.map(({ lesson, stop, name, status }) => {
            const done=status==="completed", resume=status==="in_progress";
            const unknown=status==="loading"||status==="unknown";
            const next=!done&&recommended?.stop===stop&&!unknown;
            const verb=done?(addSub?"Ulang kaji":"Buka semula"):resume?"Sambung misi":unknown?"Buka misi":"Mula misi";
            const Act=preview?"button":Link;
            const dest=preview?{type:"button",onClick:()=>setDemo("Pratonton sahaja: "+name)}:{to:`/study/${subjectId}/${topicId}?lessonId=${encodeURIComponent(lesson.id)}${addSub&&done?"&ulang=1":""}`};
            const theme=(stop-1)%3;
            return <li key={lesson.id} value={stop} className="sq-adventure-card" data-theme={theme} data-featured={next||undefined}>
              <div className="sq-adventure-art"><img src={trailArt(stop,groups.indexOf(active)+1,addSub)} alt="" loading={page===0?"eager":"lazy"} />
               <span className="sq-adventure-badge">Misi {stop}</span>
              </div>
              <div className="sq-adventure-card-copy">
               {done?<span className="sq-adventure-state"><Check size={14} aria-hidden="true"/> Selesai</span>:
                <span className="sq-adventure-state">{resume?"Sedang belajar":next?"Cadangan Suku":unknown?"Misi tersedia":"Belum mula"}</span>}
               <h4>{name}</h4>
               <Act {...dest} className="sq-adventure-start" aria-label={verb+": "+name}>
                {done?<RotateCcw size={18} aria-hidden="true"/>:<Footprints size={18} aria-hidden="true"/>}
                {verb}<ArrowRight size={17} aria-hidden="true"/>
               </Act>
              </div>
            </li>;
          })}
        </ol>
        {last>0&&<div className="sq-adventure-paging">
          {page>0&&<button type="button" onClick={()=>choose(active.min,page-1)}><ArrowLeft size={18} aria-hidden="true"/> Sebelumnya</button>}
          {page<last&&<button type="button" onClick={()=>choose(active.min,page+1)}>Misi lain <ArrowRight size={18} aria-hidden="true"/></button>}
        </div>}
        {demo&&<p className="sq-adventure-demo" role="status">{demo}</p>}
      </div>}
    </div>
  );
}
