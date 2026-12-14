import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";
import { bab5ReleaseForLesson, bab5PublishProblems } from "../../shared/bab5Release.mjs";
import { BAB5_HUMAN_REVIEWS, matchingBab5HumanReview } from "../../shared/bab5HumanReview.mjs";

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ success: false, error: "Sesi tidak sah." }, { status: 401 });
    }

    const role = String(user.app_role || user.role || "").toLowerCase();
    if (role !== "admin" && role !== "teacher" && user.is_admin !== true) {
      return Response.json({ success: false, error: "Hanya pentadbir/guru dibenarkan." }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const { lesson_version_id, preview_status, preview_checklist_completed } = body;

    if (!lesson_version_id || !preview_status) {
      return Response.json({ success: false, error: "lesson_version_id dan preview_status diperlukan." }, { status: 400 });
    }

    if (preview_status === "APPROVED") {
      const db=base44.asServiceRole.entities;
      const version=await db.LessonVersion.get(lesson_version_id);
      const parent=await db.Lesson.get(version.lesson_id);
      const profile=bab5ReleaseForLesson(parent);
      if(profile){
        const evidence=BAB5_HUMAN_REVIEWS[lesson_version_id];
        if(preview_checklist_completed!==true||!matchingBab5HumanReview(profile,version.id,user.id,evidence))
          return Response.json({success:false,error:"Bukti pendengaran dan semakan Bab 5 untuk versi ini belum disahkan."},{status:422});
        const [blocks,bank]=await Promise.all([
          db.LessonBlock.filter({lesson_version_id,status:"draft"}),db.QuestionBank.filter({lesson_version_id,status:"draft"})
        ]);
        const problems=await bab5PublishProblems(profile,{lesson:parent,version,blocks,bank});
        if(problems.length) return Response.json({success:false,error:problems.join(" ")},{status:422});
      }
    }
    const updateData: any = {
      preview_status,
    };

    if (preview_checklist_completed !== undefined) {
      updateData.preview_checklist_completed = preview_checklist_completed;
    }

    if (preview_status === "APPROVED") {
      updateData.previewed_by = user.id;
      updateData.previewed_at = new Date().toISOString();
    }

    await base44.asServiceRole.entities.LessonVersion.update(lesson_version_id, updateData);

    return Response.json({ success: true, preview_status });
  } catch (err: any) {
    console.error("approveLessonPreview error:", err);
    return Response.json({ success: false, error: err.message }, { status: 500 });
  }
}
