import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Compass, Flag, FlagTriangleRight, Footprints, Leaf, Mountain, RotateCcw, Waves } from "lucide-react";
import {ADD_SUB_RELEASE_ORDER,addSubTitle,reviewedAddSubMission} from "../../../base44/shared/reviewedAddSubRelease.mjs";
import { NUMBER_LESSON_TOTAL, numberTextbookStop } from "@/lib/numberLiveCatalog.mjs";
import sukuPortrait from "@/assets/images/suku_penyu_mascot_1785919182374.jpg";
import islandArt from "@/assets/images/subject_matematik_art_1796042293773.jpg";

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
export default function NumberAdventureTrail({ lessons, subjectId, topicId, statusForLesson, chapter="number" }) {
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

      <div className="mt-5 space-y-6 sm:space-y-7">
        {waypoints.map(({ min, max, name, hint, Icon, tint }) => {
          const segment = stops.filter(({ stop }) => stop >= min && stop <= max);
          if (!segment.length) return null;
          return (
            <section key={min} aria-labelledby={`${chapter}-trail-${min}`}>
              <div className={`mb-3 flex items-center gap-3 rounded-xl border p-3 sm:px-4 ${tint}`}>
                <Icon aria-hidden="true" className="size-6 shrink-0" />
                <div>
                  <h3 id={`${chapter}-trail-${min}`} className="font-heading text-base font-extrabold sm:text-lg">{name}</h3>
                  <p className="text-sm leading-snug">{hint}</p>
                </div>
              </div>

              <ol start={min} className="relative space-y-2.5 before:absolute before:bottom-8 before:left-[19px] before:top-7 before:w-px before:border-l-2 before:border-dashed before:border-[#A9BFA7] sm:before:left-[23px]">
                {segment.map(({ lesson, stop, name: title, status }) => {
                  const done = status === "completed";
                  const resume = status === "in_progress";
                  const action=done?(addSub?"Ulang Kaji":"Buka semula"):resume?"Sambung Pengembaraan":addSub&&(status==="loading"||status==="unknown")?"Buka Pengembaraan":"Mulakan Pengembaraan";
                  return (
                    <li key={lesson.id} value={stop} className="relative grid grid-cols-[40px_minmax(0,1fr)] items-center gap-2.5 sm:grid-cols-[48px_minmax(0,1fr)] sm:gap-4">
                      <span aria-hidden="true" className={`mx-auto grid size-9 place-items-center rounded-full border-2 border-white text-sm font-extrabold tabular-nums shadow-sm sm:size-10 ${done ? "bg-[#245839] text-white" : "bg-[#F5CD7D] text-[#442A15]"}`}>{stop}</span>
                      <Link to={`/study/${subjectId}/${topicId}?lessonId=${encodeURIComponent(lesson.id)}${addSub&&done?"&ulang=1":""}`}
                        className={`group grid min-h-16 min-w-0 items-center gap-2.5 rounded-xl border px-3 py-2.5 shadow-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#245839] sm:grid-cols-[minmax(0,1fr)_auto] sm:px-4 ${resume ? "border-[#B38527] bg-[#FFFBED]" : "border-[#CFE0CC] bg-white hover:bg-[#F0F7ED]"}`}>
                        <div className="min-w-0">
                          <span className="sr-only">Hentian {stop}: </span>
                          <p className="break-words font-heading text-base font-bold leading-snug text-[#17382A]">{title}</p>
                          {done && <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-[#205C3D]">
                            <Check aria-hidden="true" className="size-4" /> Selesai
                          </span>}
                        </div>
                        <span className={`flex min-h-10 w-fit max-w-full items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-bold ${done ? "bg-[#E8F2E8] text-[#22513B]" : "bg-[#17523D] text-white group-hover:bg-[#1D6249]"}`}>
                          {done?(addSub?<RotateCcw aria-hidden="true" className="size-4 shrink-0"/>:<FlagTriangleRight aria-hidden="true" className="size-4 shrink-0"/>):<Footprints aria-hidden="true" className="size-4 shrink-0"/>}
                          {action}
                          <ArrowRight aria-hidden="true" className="hidden size-4 shrink-0 sm:block" />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </div>
  );
}
