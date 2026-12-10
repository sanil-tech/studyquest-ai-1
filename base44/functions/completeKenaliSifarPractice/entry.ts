import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";
import { verifyChildSessionToken } from "../../shared/authGuard.ts";
import { finishValidatedSubtopic, finishValidatedSubtopicBonus, withSubtopicPupilLock } from "../../shared/subtopicCompletionReward.mjs";
// Grade the same published question sequence that the learner sees.
import { getPublishedKenaliSifarJourney } from "../../shared/kenaliSifarPublishedJourney.mjs";

import { readJourneyCheckpoint, mergeJourneyCheckpoint } from "../../shared/zeroJourneyCheckpoint.mjs";

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const normalize = (s: unknown) => String(s ?? "").trim().toLowerCase().replace(/\s+/g, " ");
const validId = (s: unknown) => typeof s === "string" && /^[a-z\d_-]{1,80}$/i.test(s);

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return json({ success: false }, 405);
  const input = await req.json().catch(() => null);
  if (!input || typeof input !== "object" || Object.keys(input).some(k => !["lesson_version_id","child_session_token","mode","answers","checkpoint"].includes(k)) ||
      !validId(input.lesson_version_id) || !["read","checkpoint","complete","bonus"].includes(input.mode) ||
      typeof input.child_session_token !== "string" || input.child_session_token.length > 1024 ||
      (["read","checkpoint"].includes(input.mode) && input.answers !== undefined) ||
      (input.mode !== "checkpoint" && input.checkpoint !== undefined) ||
      (input.mode === "checkpoint" && (!input.checkpoint || JSON.stringify(input.checkpoint).length > 950)) ||
      (["complete","bonus"].includes(input.mode) && (!Array.isArray(input.answers) || input.answers.length !== 5 ||
        input.answers.some((answer: unknown) => typeof answer !== "number" || !Number.isInteger(answer) || answer < 0 || answer > 15)))) {
    return json({ success: false, error: "Permintaan kemajuan tidak sah." }, 400);
  }
  // Do not authorize new writes on the historical public/default signing fallback.
  if ((Deno.env.get("CHILD_SESSION_SECRET")?.trim().length ?? 0) < 32) {
    return json({ success: false, error: "Simpanan murid PIN belum tersedia." }, 503);
  }
  const session = await verifyChildSessionToken(input.child_session_token);
  if (!session || session.role !== "student" || !validId(session.sub)) {
    return json({ success: false, error: "Sesi murid telah tamat. Sila log masuk semula." }, 401);
  }

  try {
    const db = createClientFromRequest(req).asServiceRole.entities;
    const [student, version] = await Promise.all([
      db.User.get(session.sub).catch(() => null), db.LessonVersion.get(input.lesson_version_id).catch(() => null),
    ]);
    if (!student || normalize(student.app_role) !== "student" || student.is_child_account !== true ||
        !["1", "tahun 1"].includes(normalize(student.school_year || student.year_level || student.form_level)) ||
        student.account_locked || ["inactive","suspended","disabled"].includes(normalize(student.status))) {
      return json({ success: false, error: "Akses tidak tersedia untuk profil ini." }, 403);
    }
    const lesson = version?.status === "published" ? await db.Lesson.get(version.lesson_id).catch(() => null) : null;
    if (!lesson || lesson.content_status !== "published" || lesson.published_version_id !== version.id ||
        normalize(lesson.subject_name) !== "matematik" || normalize(version.sp_code) !== "1.2.1" ||
        !["1", "tahun 1"].includes(normalize(version.year_level)) ||
        !/^(?:nombor hingga 100\s*[\u2013\u2014-]\s*)?kenali sifar$/.test(normalize(lesson.topic_name))) {
      return json({ success: false, error: "Versi Kenali Sifar yang diterbitkan tidak dijumpai." }, 404);
    }

    const findRows = () => db.LessonProgress.filter({ student_id:session.sub, lesson_id:lesson.id });
    if (input.mode === "read") {
      const rows = await findRows();
      const row = rows.find((r: any)=>r.completion_status==="completed") || rows[0];
      return json({success:true, completed:row?.completion_status==="completed",
        checkpoint:readJourneyCheckpoint(row, version.id), bonus_state:row?.bonus_reward_state ?? null});
    }

    const blocks = await db.LessonBlock.filter({ lesson_version_id: version.id, status: "published" });
    const journey = getPublishedKenaliSifarJourney({ lesson_version_id: version.id, blocks });
    if (!journey) return json({success:false,error:"Versi kenali sifar tidak lengkap."},503);
    if (input.mode === "checkpoint") {
      return await withSubtopicPupilLock(session.sub, async () => {
        const rows = await findRows();
        const row = rows.find((r: any)=>r.completion_status==="completed") || rows[0];
        const old = readJourneyCheckpoint(row,version.id);
        const checkpoint = mergeJourneyCheckpoint(old,input.checkpoint,journey);
        if (!checkpoint) return json({success:false,error:"Titik sambung tidak sah."},422);
        if (old === checkpoint) return json({success:true,checkpoint});
        const patch={journey_checkpoint_version:version.id,journey_checkpoint_json:JSON.stringify(checkpoint)};
        const saved = row
          ? await db.LessonProgress.update(row.id,patch)
          : await db.LessonProgress.create({student_id:session.sub,lesson_id:lesson.id,sp_code:version.sp_code,completion_status:"in_progress",...patch});
        if (saved?.journey_checkpoint_json!==patch.journey_checkpoint_json) return json({success:false,error:"Titik sambung belum disahkan."},503);
        return json({success:true,checkpoint});
      });
    }
    const questions=input.mode==="bonus"?journey.optionalQuestions:journey.coreQuestions;
    if (questions.length !== 5 || !questions.every((q: any, i: number) => q.correct === input.answers[i])) {
      return json({ success: false, error: "Lengkapkan kelima-lima soalan yang dipilih dahulu." }, 422);
    }
    if (input.mode==="bonus") {
      const {celebration,...reward}=await finishValidatedSubtopicBonus({db,studentId:session.sub,lessonId:lesson.id,title:lesson.topic_name});
      return reward.status==="core_required" ? json({success:false,error:"Tamatkan Pengukuhan teras dahulu."},422) : json({success:true,completed:true,reward,celebration});
    }
    return json(await finishValidatedSubtopic({
      db, studentId: session.sub, lessonId: lesson.id, sp: version.sp_code, title: lesson.topic_name,
    }));
  } catch {
    return json({ success:false, error:"Kemajuan belum disimpan. Sila cuba lagi." }, 503);
  }
});