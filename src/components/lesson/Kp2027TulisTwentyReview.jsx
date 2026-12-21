import React from "react";
import { Link } from "react-router-dom";
import TulisTwentyJourney from "./TulisTwentyJourney";
import snapshots from "@/data/numberPublishedReviewSnapshots.json";
import { NUMBER_REVIEW } from "@/lib/numberChapterReview.mjs";
import { readTulisRows } from "../../../base44/shared/tulisTwentyRelease.mjs";

const entry=NUMBER_REVIEW["Tulis 11 hingga 20"];
const lesson=readTulisRows(snapshots[entry.version]);

export default function Kp2027TulisTwentyReview(){
 return <main className="mx-auto max-w-3xl space-y-4 p-3 sm:p-5" data-review-slot={entry.id}>
   <Link to="/admin/content-studio/kenali-11-20" className="inline-flex min-h-12 items-center rounded-xl border border-teal-700 px-3 font-bold text-teal-950">Kembali ke Kenali 11–20</Link>
   <p className="rounded-xl bg-teal-50 p-3 text-sm text-teal-950">Ini pratonton nota Tulis 11–20 yang sedia ada. Semak cara menulis bersama Suku, kemudian cuba sendiri. Untuk menulis di kertas, buat 11–15 dahulu dan sambung 16–20 apabila sedia.</p>
   {lesson?<TulisTwentyJourney blocks={lesson.blocks} sukuAudio={lesson.sukuAudio} preview/>:<p role="alert">Nota Tulis 11–20 tidak dapat dimuatkan.</p>}
 </main>;
}
