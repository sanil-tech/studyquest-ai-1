export function addSubCatalogStatuses(pinned,rows,studentId){
  return Object.fromEntries(Object.entries(pinned).map(([lessonId,{versionId}])=>{
    const own=rows.filter(r=>r.student_id===studentId&&r.lesson_id===lessonId);
    const status=own.some(r=>r.completion_status==="completed")?"completed":
      own.some(r=>r.journey_checkpoint_version===versionId&&typeof r.journey_checkpoint_json==="string")?"in_progress":"new";
    return [versionId,status];
  }));
}
