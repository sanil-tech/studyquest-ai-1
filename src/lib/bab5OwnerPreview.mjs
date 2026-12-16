import ownerLeda from "../data/kssr/bab5OwnerPreviewLeda.json" with {type:"json"};

// Owner QA only. Keep the published package and signed audio manifest unchanged.
const solveChanges = [
 ["teroka-0-0", "Aina mengisi bekas air. Apakah waktu pada jam?", "Aina menyiram bunga. Apakah waktu pada jam?"],
 ["cuba-1-stem", "Pukul berapa Adam memilih buku cerita?", "Bilakah Adam membaca buku?"],
 ["soalan-0-stem", "Pukul berapa Aina menyiram pokok di sekolah?", "Bilakah Aina menyiram bunga?"],
];
export function applyBab5OwnerPreview(parts, preview, recordings=ownerLeda) {
 const story=parts.STORY_HOOK, media=story?.suku_journey;
 if(!preview || !["hari-minggu-bulan","selesaikan-masa"].includes(media?.kind))return parts;
 const practice=parts.INTERACTIVE_PRACTICE;
 const items=practice.seed_data.items;
 const withItems=items=>({...parts,INTERACTIVE_PRACTICE:{...practice,seed_data:{...practice.seed_data,items}}});
 if(media.kind==="hari-minggu-bulan"){
  return withItems(items.map((task,i)=>i===1&&task.steps?.length===2?{...task,revealOnArrival:[2]}:task));
 }
 const quiz=parts.KNOWLEDGE_CHECK, questions=quiz.questions;
 const first=media.explore[0].beats[0];
 // Match original wording, so later authored variants are not overwritten.
 if([first.copy,items[1]?.prompt,questions[0]?.stem].some((value,i)=>value!==solveChanges[i][2]))return parts;
 const clips={...media.clips}, scripts={...media.scripts}, pending=[];
 for(const [slot,copy,old] of solveChanges){
  delete clips[slot];
  scripts[slot]=scripts[slot].replace(old,copy);
  const recording=recordings[slot];
  if(recording?.script===scripts[slot]&&recording.voice==="Leda"&&recording.model==="gemini_3_8_flash_tts"&&/^https:\/\/media\.base44\.com\/files\/public\/6a3f271e41dc4ee0d0d5abdf\/[^/?#]+\.audio$/.test(recording.url))clips[slot]=recording.url;
  else pending.push(slot);
 }
 const explore=media.explore.map((scene,i)=>i===0?{...scene,beats:scene.beats.map((beat,j)=>j===0?{...beat,copy:solveChanges[0][1]}:beat)}:scene);
 return {...withItems(items.map((task,i)=>i===1?{...task,prompt:solveChanges[1][1]}:task)),
  STORY_HOOK:{...story,suku_journey:{...media,explore,clips,scripts,releaseState:"review-only",previewPendingNarration:pending}},
  KNOWLEDGE_CHECK:{...quiz,questions:questions.map((q,i)=>i===0?{...q,stem:solveChanges[2][1]}:q)}};
}
export function calendarPracticeDay(task, index, position) {
 return task.revealOnArrival?.includes(index)&&position<index ? null : task.visual.items[index];
}
