import { readTulisDraft, buildTulisDraft, TULIS_META } from "../../base44/shared/tulisTwenty.mjs";
const TWENTY_NAME=TULIS_META.subtopic;
const TWENTY_REVISION="tulis-11-20-v1";

const draftOnly = v => v.status === "draft" && v.review_status === "draft" && v.preview_status === "NOT_VIEWED" && !v.published_at;
const versionMarker = "studio-writing-twenty-reviewed";
const phase = ["INDUCTION","INDUCTION","CONCEPT","WORKED_EXAMPLE","WORKED_EXAMPLE","REFLECTION","REFLECTION","REFLECTION"];
const stable = v => Array.isArray(v) ? v.map(stable) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map(k => [k,stable(v[k])])) : v;
const equal = (a,b) => JSON.stringify(stable(a)) === JSON.stringify(stable(b));

async function scope(client) {
  const user = await client.auth.me();
  if (user?.role !== "admin") throw new Error("Simpanan ini untuk pentadbir sahaja.");
  const e=client.entities;
  const subjects=await e.Subject.filter({name:TULIS_META.subject},undefined,2);
  if (subjects.length !== 1) throw new Error("Subjek Matematik belum dapat dikenal pasti dengan tepat dalam Test Data.");
  const matches=await e.Topic.filter({subject_id:subjects[0].id,name:TULIS_META.topic,form_level:TULIS_META.grade},undefined,2);
  if (matches.length !== 1) throw new Error("Topik Nombor hingga 100 Tahun 1 belum dapat dikenal pasti dengan tepat dalam Test Data.");
  const t=matches[0];
  const lessons=await e.Lesson.filter({topic_id:t.id,topic_name:TWENTY_NAME,subject_name:TULIS_META.subject,sp_code:TULIS_META.sp_code},undefined,2);
  if (lessons.length > 1) throw new Error("Lebih daripada satu rekod Tulis 11 hingga 20 dijumpai. Tiada perubahan dibuat.");
  return {e,user,t,lesson:lessons[0]};
}

const cleanPayload = row => { const raw=typeof row.payload==="string"?JSON.parse(row.payload):row.payload; if(row.block_type!=="STORY_HOOK")return raw;const core={...raw};delete core.suku_audio;return core; };
const markerOf = row => { try { return JSON.parse(row.quality_feedback || "{}"); } catch { return {}; } };
async function versions(e,lessonId) {
  return e.LessonVersion.filter({lesson_id:lessonId},"-version_number",100);
}

async function loadVersion(e,lesson,version) {
  if (version.lesson_id!==lesson.id || !draftOnly(version) || markerOf(version).kind!==versionMarker) return null;
  const rows=await e.LessonBlock.filter({lesson_version_id:version.id},"order_number",9);
  if (rows.length!==8 || rows.some((r,i)=>r.status!=="draft" || r.order_number!==i+1)) return null;
  const marker=markerOf(version);
  if(marker.revision!==TWENTY_REVISION)return null;
  let blocks;
  try { blocks=buildTulisDraft(marker.plan); } catch { return null; }
  if (!rows.every((r,i)=>r.block_type===blocks[i].block_type&&equal(cleanPayload(r),blocks[i].content)))return null;
  return {blocks,sukuAudio:rows[0].payload?.suku_audio??{}, lesson_id:lesson.id, lesson_version_id:version.id};
}

export async function reopenTulisDraft(client) {
  const {e,lesson}=await scope(client);
  if (!lesson) throw new Error("Belum ada draf Tulis 11 hingga 20 dalam Test Data.");
  for (const version of await versions(e,lesson.id)) {
    const opened=await loadVersion(e,lesson,version);
    if(opened) return opened;
  }
  throw new Error("Tiada versi lengkap yang boleh dibuka. Draf yang tidak lengkap tidak akan dipaparkan.");
}

export async function saveTulisDraft(client, source) {
  const canonical=readTulisDraft(source?.blocks);
  if (!canonical) throw new Error("Kandungan mesti lulus semakan 8 blok sebelum boleh disimpan.");
  const {e,user,t,lesson:existing}=await scope(client);
  const lesson=existing || await e.Lesson.create({
    topic_id:t.id, topic_name:TWENTY_NAME, subject_name:TULIS_META.subject, sp_code:TULIS_META.sp_code,
    content_status:"draft",generated_by:user.id,version:1
  });
  const list=await versions(e,lesson.id);
  const plan=canonical[0].content.plan;
  const marker={kind:versionMarker,revision:TWENTY_REVISION,plan};
  const prior=list.find(v=>draftOnly(v) && equal(markerOf(v),marker));
  const version=prior || await e.LessonVersion.create({
    lesson_id:lesson.id,version_number:(Number(list[0]?.version_number)||0)+1,
    status:"draft",review_status:"draft",preview_status:"NOT_VIEWED",preview_checklist_completed:false,
    year_level:TULIS_META.grade,sk_code:"1.3",sp_code:TULIS_META.sp_code,
    curriculum_type:"KSSR_SEMAKAN",education_stage:"PRIMARY",quality_feedback:JSON.stringify(marker)
  });
  const payload=canonical.map((b,i)=>({lesson_version_id:version.id,order_number:i+1,block_type:b.block_type,
    title:b.block_type,sp_code:TULIS_META.sp_code,payload:b.content,status:"draft",pedagogical_phase:phase[i]}));
  const saved=await e.LessonBlock.filter({lesson_version_id:version.id},"order_number",9);
  const map=new Map(saved.map(r=>[r.order_number,r]));
  if (map.size!==saved.length || saved.some(r=>{
    const p=payload[r.order_number-1]; return !p || r.status!=="draft" || r.block_type!==p.block_type || !equal(cleanPayload(r),p.payload);
  })) throw new Error("Versi ini mempunyai blok lain. Tiada blok ditulis ganti.");
  const remaining=payload.filter(p=>!map.has(p.order_number));
  if (remaining.length) await e.LessonBlock.bulkCreate(remaining);
  const reloaded=(await versions(e,lesson.id)).find(v=>v.id===version.id);
  const opened=reloaded&&await loadVersion(e,lesson,reloaded);
  if (!opened) throw new Error("Base44 belum mengesahkan kandungan versi selepas simpan.");
  return opened;
}