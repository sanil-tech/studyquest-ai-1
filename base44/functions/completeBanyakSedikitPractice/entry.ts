import { createClientFromRequest } from "npm:@base44/sdk@0.8.65";
import { verifyChildSessionToken } from "../../shared/authGuard.ts";
import { finishValidatedSubtopic, finishValidatedSubtopicBonus } from "../../shared/subtopicCompletionReward.mjs";
import { readReviewedNumberRelease, matchesReviewedComparisonBank, correctReviewedComparisonCore } from "../../shared/reviewedNumberRelease.mjs";

import {BANDING_VERSION,BANDING_NAME,BANDING_SP,BANDING_MARKER,correctBandingAnswers,matchesBandingBank} from "../../shared/kp2027CompareRelease.mjs";

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const normalize = (s: unknown) => String(s ?? "").trim().toLowerCase().replace(/\s+/g, " ");
const validId = (s: unknown) => typeof s === "string" && /^[a-z\d_-]{1,80}$/i.test(s);

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return json({ success: false }, 405);
  const input = await req.json().catch(() => null);
  if (!input || typeof input !== "object" || Object.keys(input).some(k => !["lesson_version_id","child_session_token","mode","answers"].includes(k)) ||
      !validId(input.lesson_version_id) || !["read","complete","bonus"].includes(input.mode) ||
      typeof input.child_session_token !== "string" || input.child_session_token.length > 1024 ||
      (input.mode === "read" && input.answers !== undefined) ||
      (input.mode !== "read" && (!Array.isArray(input.answers) || input.answers.length !== (input.lesson_version_id===BANDING_VERSION ? (input.mode==="bonus"?3:10) : 5) ||
        input.answers.some((a: unknown) => typeof a !== "number" || !Number.isInteger(a) || a < 0 || a > 3)))) {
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
    const kp2027=input.lesson_version_id===BANDING_VERSION;
    const lesson = version?.status === "published" ? await db.Lesson.get(version.lesson_id).catch(() => null) : null;
    if (!lesson || lesson.content_status !== "published" || lesson.published_version_id !== version.id ||
        normalize(lesson.subject_name) !== "matematik" || normalize(version.sp_code) !== (kp2027?BANDING_SP:"1.1.1") ||
        !["1", "tahun 1"].includes(normalize(version.year_level)) ||
        lesson.id !== "6b1a093fb3ec8e29c8a217a2" || lesson.topic_id !== "6a67751abb108f8219842e83" ||
        normalize(lesson.topic_name) !== (kp2027?normalize(BANDING_NAME):"nombor hingga 100 — banyak dan sedikit")) {
      return json({ success: false, error: "Versi Banyak dan Sedikit yang diterbitkan tidak dijumpai." }, 404);
    }

    const findRows = () => db.LessonProgress.filter({ student_id:session.sub, lesson_id:lesson.id });
    if (input.mode === "read") {
      const rows = await findRows();
      return json({success:true, completed:rows.some((r: any)=>r.completion_status==="completed"), bonusClaimed:rows.some((r:any)=>r.bonus_reward_state==="settled")});
    }

    const [blocks,bank]=await Promise.all([
      db.LessonBlock.filter({lesson_version_id:version.id,status:"published"}),
      db.QuestionBank.filter({lesson_version_id:version.id,status:"published"})
    ]);
    const hooks=blocks.filter((b:any)=>b.block_type==="STORY_HOOK");
    if(hooks.length!==1||(kp2027?hooks[0].payload?.banding_revision!==BANDING_MARKER||!matchesBandingBank(bank):
       !readReviewedNumberRelease(hooks[0].payload,{title:lesson.topic_name,sp:lesson.sp_code})||!matchesReviewedComparisonBank(lesson.id,version.id,bank,"published"))){
      return json({success:false,error:"Versi pembelajaran belum lengkap."},503);
    }
    if(!(kp2027?correctBandingAnswers(input.answers,input.mode):correctReviewedComparisonCore(input.answers,input.mode==="bonus"?5:0))){
      return json({success:false,error:input.mode==="bonus"?"Lengkapkan semua soalan bonus dahulu.":"Lengkapkan semua soalan teras dahulu."},422);
    }

    if(input.mode==="bonus"){
      const {celebration,...reward}=await finishValidatedSubtopicBonus({db,studentId:session.sub,lessonId:lesson.id,title:lesson.topic_name});
      return json({success:reward.status!=="core_required",reward,celebration},reward.status==="core_required"?409:200);
    }
    return json(await finishValidatedSubtopic({
      db, studentId: session.sub, lessonId: lesson.id, sp: version.sp_code, title: lesson.topic_name,
    }));
  } catch {
    return json({ success:false, error:"Kemajuan belum disimpan. Sila cuba lagi." }, 503);
  }
});