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
const models=lesson?.blocks[2]?.content.models;
const reordered=workedOrder.map(n=>models?.find(model=>model.number===n));
const previewBlocks=lesson&&reordered.every(Boolean)?lesson.blocks.map((block,i)=>
 i===2?{...block,content:{...block.content,models:reordered}}:block
):null;

export default function Kp2027TulisTwentyReview(){
 return <main className="mx-auto max-w-3xl space-y-4 p-3 sm:p-5" data-review-slot={entry.id}>
   <Link to="/admin/content-studio/kenali-11-20" className="inline-flex min-h-12 items-center rounded-xl border border-teal-700 px-3 font-bold text-teal-950">Kembali ke Kenali 11–20</Link>
   <p className="rounded-xl bg-teal-50 p-3 text-sm text-teal-950">Draf untuk semakan: Teroka kini bermula dengan 11, kemudian 13 dan 20. Klip sedia ada boleh dimainkan; rakaman sapaan yang menyebut tajuk belum dibuat.</p>
   {previewBlocks?<TulisTwentyJourney blocks={previewBlocks} sukuAudio={lesson.sukuAudio} preview/>:<p role="alert">Nota Tulis 11–20 tidak dapat dimuatkan.</p>}
 </main>;
}
