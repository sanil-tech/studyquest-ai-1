import React from "react";
import { Link } from "react-router-dom";
import TulisTwentyJourney from "./TulisTwentyJourney";
import snapshots from "@/data/numberPublishedReviewSnapshots.json";
import { NUMBER_REVIEW } from "@/lib/numberChapterReview.mjs";
import { readTulisRows } from "../../../base44/shared/tulisTwentyRelease.mjs";

const entry=NUMBER_REVIEW["Tulis 11 hingga 20"];
const lesson=readTulisRows(snapshots[entry.version]);
// Sequence 273: apply the reviewed order only to this admin preview.
const workedOrder=[11,13,20];
export default function Kp2027TulisTwentyReview(){
 return <main className="mx-auto max-w-3xl space-y-4 p-3 sm:p-5" data-review-slot={entry.id}>
   <Link to="/admin/content-studio/kenali-11-20" className="inline-flex min-h-12 items-center rounded-xl border border-teal-700 px-3 font-bold text-teal-950">Kembali ke Kenali 11–20</Link>
   <p className="rounded-xl bg-teal-50 p-3 text-sm text-teal-950">Draf untuk semakan. Sapaan dan Misi memaparkan skrip baharu tanpa rakaman. Di Teroka, semak urutan 11 → 13 → 20 dan cuba sorotan tulisan. Klip contoh sedia ada digunakan; pemasaan sorotan masih untuk semakan.</p>
   {lesson?<TulisTwentyJourney blocks={lesson.blocks} workedExampleOrder={workedOrder} sukuAudio={lesson.sukuAudio} guidedReview preview/>:<p role="alert">Nota Tulis 11–20 tidak dapat dimuatkan.</p>}
 </main>;
}
