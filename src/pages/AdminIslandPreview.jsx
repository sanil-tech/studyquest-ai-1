import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import NumberAdventureTrail, { AdventureIslandPicker } from "@/components/student/NumberAdventureTrail";
import { timeIslandCatalog,TIME_ISLAND_TOPIC } from "@/lib/adventureIslandMaps.mjs";
import { numberLiveCatalog } from "@/lib/numberLiveCatalog.mjs";
import { NUMBER_PRODUCTION_TOPIC } from "../../base44/shared/reviewedNumberRelease.mjs";
import { ADD_SUB_SUBJECT, ADD_SUB_TOPIC, addSubLiveCatalog } from "../../base44/shared/reviewedAddSubRelease.mjs";

const PATH="/admin/content-studio/peta-pulau";

export default function AdminIslandPreview() {
  const [params] = useSearchParams();
  const [rows,setRows] = useState(null);
  const [error,setError] = useState(false);
  useEffect(()=>{
    let active=true;
    Promise.all([NUMBER_PRODUCTION_TOPIC,ADD_SUB_TOPIC,"6a67751abb108f8219842e85",TIME_ISLAND_TOPIC].map(topic_id=>
      base44.entities.Lesson.filter({content_status:"published",topic_id})
    )).then(([number,operations,money,time])=>{
      if(active)setRows({number:numberLiveCatalog(number),operations:addSubLiveCatalog(operations),money,time});
    }).catch(()=>{if(active)setError(true);});
    return ()=>{active=false;};
  },[]);
  const chapter=params.get("bab");
  const addSub=chapter==="2", time=chapter==="5";
  const currentRows=rows?(time?timeIslandCatalog(rows.time).map(x=>x.lesson):addSub?rows.operations:rows.number):[];
  const currentTopic=time?TIME_ISLAND_TOPIC:addSub?ADD_SUB_TOPIC:NUMBER_PRODUCTION_TOPIC;
  return <main className="mx-auto max-w-5xl space-y-3 px-3 py-4 sm:px-6">
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-950">
      <p><strong>Pratonton guru</strong> · Status contoh sahaja. Rekod murid tidak digunakan.</p>
      <Link className="underline" to="/admin/content-studio">Admin Studio</Link>
    </div>
    {error?<p role="alert">Senarai misi belum dapat dimuatkan. Muat semula halaman.</p>:!rows?<p role="status">Sedang membuka peta…</p>:
    chapter==="1"||addSub||time?
      <NumberAdventureTrail chapter={time?"time":addSub?"add-sub":"number"} lessons={currentRows} subjectId={ADD_SUB_SUBJECT}
        topicId={currentTopic} mapTo={PATH}
        previewDestination={({lesson,mission})=>addSub?"/admin/content-studio/tambah-dan-tolak?"+new URLSearchParams({misi:mission,"ujian-murid":"1"}):
          "/study/"+ADD_SUB_SUBJECT+"/"+currentTopic+"?"+new URLSearchParams({lessonId:lesson.id,lesson_version_id:lesson.published_version_id,published_preview:"1",asal:"peta-admin"})}
        statusForLesson={lesson=>lesson.id===currentRows[0]?.id?"completed":lesson.id===currentRows[1]?.id?"in_progress":"not_started"} />:
      <AdventureIslandPicker links={{number:rows.number.length?PATH+"?bab=1":null,"add-sub":rows.operations.length?PATH+"?bab=2":null,
        fraction:"/study/pecahan",time:timeIslandCatalog(rows.time).length?PATH+"?bab=5":null,money:rows.money.filter(r=>r.source_textbook_version==="wang-tahun1-leda-1"&&r.published_version_id).length===5?"/admin/content-studio/wang?paparan=peta":null}}/>}
  </main>;
}
