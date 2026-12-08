import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";
import { verifyChildSessionToken } from "../../shared/authGuard.ts";
import { studioBlockContent } from "../../shared/studioSubtopicDraft.mjs";
import { TEN_REVISION } from "../../shared/kenaliTenLearning.mjs";

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const normalize = (s: unknown) => String(s ?? "").trim().toLowerCase().replace(/\s+/g, " ");
const validId = (s: unknown) => typeof s === "string" && /^[a-z\d_-]{1,80}$/i.test(s);
const ttlLocks = new Map<string, Promise<unknown>>();

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return json({ success: false }, 405);
  const input = await req.json().catch(() => null);
  if (!input || typeof input !== "object" || Object.keys(input).some(k => !["lesson_version_id","child_session_token","mode","answers"].includes(k)) ||
      !validId(input.lesson_version_id) || !["read","complete"].includes(input.mode) ||
      typeof input.child_session_token !== "string" || input.child_session_token.length > 1024 ||
      (input.mode === "read" && input.answers !== undefined) ||
      (input.mode === "complete" && (!Array.isArray(input.answers) || input.answers.length !== 5 ||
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
    const lesson = version?.status === "published" ? await db.Lesson.get(version.lesson_id).catch(() => null) : null;
    if (!lesson || lesson.content_status !== "published" || lesson.published_version_id !== version.id ||
        normalize(lesson.subject_name) !== "matematik" || normalize(version.sp_code) !== "1.2.1" ||
        !["1", "tahun 1"].includes(normalize(version.year_level)) ||
        lesson.id !== "6b17fb6747998697494cbba2" || lesson.topic_id !== "6a67751abb108f8219842e83" ||
        normalize(lesson.topic_name) !== "nombor hingga 100 — kenali 1 hingga 10") {
      return json({ success: false, error: "Versi Kenali 1 hingga 10 yang diterbitkan tidak dijumpai." }, 404);
    }

    const findRows = () => db.LessonProgress.filter({ student_id:session.sub, lesson_id:lesson.id });
    if (input.mode === "read") {
      const rows = await findRows();
      return json({success:true, completed:rows.some((r: any)=>r.completion_status==="completed")});
    }

    const blocks = await db.LessonBlock.filter({ lesson_version_id:version.id, status:"published" });
    const story = blocks.filter((b: any) => b.block_type === "STORY_HOOK");
    const checks = blocks.filter((b: any) => b.block_type === "KNOWLEDGE_CHECK");
    const questions = studioBlockContent(checks[0]).questions;
    if (story.length !== 1 || studioBlockContent(story[0]).ten_revision !== TEN_REVISION ||
        checks.length !== 1 || !Array.isArray(questions) || questions.length !== 10 ||
        !questions.slice(0, 5).every((q: any, i: number) => q.round === "core" &&
          Number.isInteger(q.correct_index) && q.correct_index === input.answers[i])) {
      return json({success:false, error:"Lengkapkan kelima-lima soalan teras dahulu."}, 422);
    }

    // Serialize repeat submissions for this pupil and lesson within this worker.
    const key = session.sub + ":" + lesson.id;
    const prev = ttlLocks.get(key) || Promise.resolve();
    const task = prev.catch(() => {}).then(async () => {
      const rows = await findRows();
      if (rows.some((r: any)=>r.completion_status==="completed")) return;
      const patch = { completion_status:"completed", completed_at:new Date().toISOString() };
      const updated = rows[0] ? await db.LessonProgress.update(rows[0].id,patch) :
        await db.LessonProgress.create({ student_id:session.sub,lesson_id:lesson.id,sp_code:"1.2.1",...patch });
      if (!updated?.id) throw Error("Kemajuan tidak disahkan.");
    });
    ttlLocks.set(key, task);
    try {
      await task;
    } finally {
      if (ttlLocks.get(key) === task) ttlLocks.delete(key);
    }
    return json({ success:true, completed:true });
  } catch {
    return json({ success:false, error:"Kemajuan belum disimpan. Sila cuba lagi." }, 503);
  }
});