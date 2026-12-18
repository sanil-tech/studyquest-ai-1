import {productionBentukEnvironment,productionBentukPinMatches,productionBentukCohort} from "../../shared/bentukProductionCohort.mjs";
// base44/functions/publishLessonVersion/entry.ts
// Validates lesson completeness using modular architecture and publishes a LessonVersion.
// Students can ONLY access published LessonVersions.
//
// AI CONTENT SAFETY RULE:
//   Publishing a new version NEVER overwrites existing published content.
//   The previously published LessonVersion is preserved as "archived".
//   Example: v1 published → generate v2 draft → approve → publish v2 → v1 archived.

import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";
import { evaluateLessonCompleteness } from "../../shared/lessonCompletenessEvaluator.ts";
import { zeroAudioPlan, readZeroAudioManifest, validZeroAudioAsset } from "../../shared/kenaliSifarAudioPlan.mjs";
import { reviewedNumberMissionForLesson, reviewedNumberPublishProblems } from "../../shared/reviewedNumberRelease.mjs";
import { requireRole } from "../../shared/authGuard.ts";
import {lessonMatchesStudioScope,validateStudioPublishedBlocks,verifiedRule,verifiedScopeByDisplay,versionMatchesStudioScope} from "../../shared/studioVerifiedAuthority.mjs";
import {isBentukReleaseRecord,bentukScopeFor,validateBentukBlocks,BENTUK_MARKER,bentukReleaseEnvironment,bentukReleaseOpen} from "../../shared/bentuk3dReleaseAuthority.mjs";
import {STUDIO_VERIFIED_COMPLETION} from "../../shared/studioVerifiedContracts.mjs";
import { TWENTY_NAME, readTwentyJourney } from "../../shared/kenaliTwentyLearning.mjs";
import { twentyAudioPlan, twentyAsset } from "../../shared/kenaliTwentyAudio.mjs";
import { TULIS_LIVE_NAME, TULIS_LIVE_TOPIC, readTulisRows, completeTulisAudio, tulisBankRows } from "../../shared/tulisTwentyRelease.mjs";
import { tenAudioPlan } from "../../shared/kenaliTenAudio.mjs";
import { readStudioDraftVersion, TEN_LESSON_NAME } from "../../shared/studioSubtopicDraft.mjs";

const zeroNormalize = (value: unknown) => String(value ?? "").trim().toLowerCase().replace(/\s+/g, " ");

function validateStoredZeroBank(blocks: any[], questions: any[]): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  // This pilot uses eight interactive blocks, not the general library's video/teacher-guide package.
  const required = ["STORY_HOOK","LEARNING_OBJECTIVE","CONCEPT_CPA","WORKED_EXAMPLE",
    "INTERACTIVE_PRACTICE","KNOWLEDGE_CHECK","KEY_TAKEAWAY","MISSION_COMPLETE"];
  const missingOrDup = required.filter(type => blocks.filter(b => b.block_type === type).length !== 1);
  if (missingOrDup.length > 0) {
    errors.push(`Blok tidak lengkap atau bertindih: ${missingOrDup.join(", ")}.`);
  }
  const data = (type: string) => {
    const b = blocks.find(x => x.block_type === type);
    const raw = b?.payload || b?.content || {};
    if (typeof raw === "string") {
      try { return JSON.parse(raw); } catch { return {}; }
    }
    return raw;
  };
  const story = data("STORY_HOOK");
  const cpa = data("CONCEPT_CPA");
  const practice = data("INTERACTIVE_PRACTICE");
  const flashcards = data("KEY_TAKEAWAY").flashcards;
  if (zeroNormalize(story.story_text) !== "di beranda rumah, aina dan adam meletakkan bakul masing-masing di atas meja. adam menjenguk ke dalam bakulnya." ||
    zeroNormalize(story.help_continuation) !== "berapakah bilangan epal di dalam bakul adam?") {
    errors.push("Kisah atau soalan pembuka bercanggah dengan cerita Kenali Sifar yang diluluskan.");
  }
  if (!!zeroNormalize(story.image_url)) {
    errors.push("Ilustrasi pembuka tidak boleh digantikan dengan URL gambar luar yang bercanggah.");
  }
  if (!zeroNormalize(data("LEARNING_OBJECTIVE").i_can_statement)) {
    errors.push("Objektif pembelajaran kosong.");
  }
  if (!["concrete","pictorial","abstract"].every(phase => zeroNormalize(cpa[phase]?.explanation))) {
    errors.push("Nota CPA tidak lengkap bagi fasa Konkrit, Bergambar atau Abstrak.");
  }
  if (!zeroNormalize(data("WORKED_EXAMPLE").problem_statement)) {
    errors.push("Contoh penyelesaian belum lengkap.");
  }
  if (!zeroNormalize(practice.instruction) || !Array.isArray(practice.seed_data?.items) || practice.seed_data.items.length < 4) {
    errors.push("Latihan interaktif memerlukan sekurang-kurangnya 4 item.");
  }
  if (!Array.isArray(flashcards) || flashcards.length !== 3) {
    errors.push(`Kad imbas mesti tepat 3 kad (ditemui ${Array.isArray(flashcards) ? flashcards.length : 0}).`);
  }
  const quizBlocks = blocks.filter(b => b.block_type === "KNOWLEDGE_CHECK");
  const quiz = data("KNOWLEDGE_CHECK");
  const entries = quiz?.questions;
  const blockCount = Array.isArray(entries) ? entries.length : 0;
  if (quizBlocks.length !== 1 || blockCount !== 10 || questions.length !== 10) {
    errors.push(`Bank soalan Kenali Sifar mesti mempunyai tepat 10 soalan (ditemui ${blockCount} dalam blok kuiz, ${questions.length} dalam QuestionBank).`);
  }
  if (Array.isArray(entries)) {
    const stems = new Set<string>();
    entries.forEach((q, idx) => {
      const stem = zeroNormalize(q?.question || q?.question_text || q?.stem);
      const options = Array.isArray(q?.options) ? q.options.map(zeroNormalize) : [];
      const answer = q?.correct_index;
      if (!stem || /^soalan\s*\d+$/.test(stem)) {
        errors.push(`Soalan ${idx + 1}: teks soalan kosong atau teks contoh.`);
      } else if (stems.has(stem)) {
        errors.push(`Soalan ${idx + 1}: soalan berulang.`);
      }
      if (stem) stems.add(stem);
      if (options.length !== 4 || options.some((o: string) => !o || /^pilihan\s*(?:[a-d]|[1-4])$/.test(o)) || new Set(options).size !== 4) {
        errors.push(`Soalan ${idx + 1}: mesti mempunyai 4 pilihan berbeza yang sah.`);
      }
      if (!Number.isInteger(answer) || answer < 0 || answer > 3) {
        errors.push(`Soalan ${idx + 1}: indeks jawapan tidak sah.`);
      }
      if (!zeroNormalize(q?.explanation)) {
        errors.push(`Soalan ${idx + 1}: maklum balas pendek diperlukan.`);
      }
    });
  }
  return { valid: errors.length === 0, errors };
}

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);

    // 1. Strictly authenticate — allow admin or teacher only
    const { user, errorResponse } = await requireRole(base44, ["admin", "teacher"]);
    if (errorResponse) return errorResponse;

    const body = await req.json().catch(() => ({}));
    const { lesson_version_id } = body;

    if (!lesson_version_id) {
      return Response.json({ success: false, error: "lesson_version_id diperlukan." }, { status: 400 });
    }

    // 2. Evaluate completeness metrics and publishing readiness for target LessonVersion ONLY
    const evaluation = await evaluateLessonCompleteness(base44, lesson_version_id);
    const { lessonVersion, publishingReadiness, completionPercentage, checks, counts } = evaluation;
    const lessonId = lessonVersion?.lesson_id;

    if (!lessonVersion) {
      return Response.json({ success: false, error: "LessonVersion tidak dijumpai." }, { status: 404 });
    }

    // The Kenali Sifar pilot cannot use force_publish to bypass validation.
    const strictZero = lessonId === "6b0f56ff80badfbfdf2a8fbf";
    if (strictZero) {
      {
        const [blocks, bank] = await Promise.all([
          base44.asServiceRole.entities.LessonBlock.filter({ lesson_version_id }),
          base44.asServiceRole.entities.QuestionBank.filter({ lesson_version_id }),
        ]);
        const zeroCheck = validateStoredZeroBank(blocks, bank);
        if (!zeroCheck.valid) {
          return Response.json({
            success: false,
            error: "Penerbitan Kenali Sifar disekat: " + zeroCheck.errors.slice(0, 3).join(" "),
            errors: zeroCheck.errors,
          }, { status: 400 });
        }
        const audioPlan = await zeroAudioPlan(blocks);
        const manifest = readZeroAudioManifest(blocks);
        const appId = Deno.env.get("BASE44_APP_ID") || "6a3f271e41dc4ee0d0d5abdf";
        const pending = audioPlan ? Object.entries(audioPlan).filter(([clip, hash]) =>
          !validZeroAudioAsset(manifest[clip], hash, appId)).map(([clip]) => clip) : ["skrip-draf"];
        if (pending.length) {
          return Response.json({
            success: false, error: "Penerbitan disekat: lengkapkan audio asal Suku Penyu untuk versi draf ini.",
            pending_audio: pending,
          }, { status: 422 });
        }
      }
    }
    const parent = !strictZero ? await base44.asServiceRole.entities.Lesson.get(lessonId).catch(() => null) : null;
    const isBentuk=isBentukReleaseRecord(parent);
    const bentukTopic=isBentuk&&parent?.topic_id?await base44.asServiceRole.entities.Topic.get(parent.topic_id).catch(()=>null):null;
    const bentukEnvironment=isBentuk?await bentukReleaseEnvironment(base44.asServiceRole.entities):null;
    const strictStudio=isBentuk&&bentukEnvironment?bentukScopeFor(bentukTopic,bentukEnvironment):verifiedScopeByDisplay(parent?.topic_name);
    const productionBentuk=isBentuk&&productionBentukEnvironment(bentukEnvironment)&&
      productionBentukPinMatches(bentukTopic?.id,parent?.id,lesson_version_id);
    if(isBentuk&&((!bentukReleaseOpen(bentukEnvironment)&&!productionBentuk)||!strictStudio||parent?.source_textbook_version!==BENTUK_MARKER||body.force_publish||body.confirm_environment!==bentukEnvironment?.mode))
      return Response.json({success:false,error:"Penerbitan Bentuk 3D memerlukan laluan semakan rasmi."},{status:422});
    const validStudio=(rows:any[],status:"draft"|"published")=>isBentuk?
      validateBentukBlocks(rows,lesson_version_id,status):validateStudioPublishedBlocks(rows,strictStudio,verifiedRule(strictStudio?.key));
    if (strictStudio) {
      const publishedId=parent?.published_version_id;
      if (!user?.id || (user?.role!=="admin"&&user?.app_role!=="admin") ||
          !lessonMatchesStudioScope(parent,strictStudio)||!versionMatchesStudioScope(lessonVersion,strictStudio,"draft",lessonId)||
          lessonVersion.id!==lesson_version_id||publishedId===lesson_version_id||
          lessonVersion.preview_status!=="APPROVED"||lessonVersion.preview_checklist_completed!==true||!lessonVersion.previewed_by) {
        return Response.json({success:false,error:"Kelulusan admin dan identiti versi misi diperlukan."},{status:422});
      }
      const db=base44.asServiceRole.entities;
      const [blocks,exposedBank]=await Promise.all([
        db.LessonBlock.filter({lesson_version_id,status:"draft"}),
        db.QuestionBank.filter({lesson_version_id}),
      ]);
      if(exposedBank.length!==0||!await validStudio(blocks,"draft")) {
        return Response.json({success:false,error:"Skrip, rajah, audio atau soalan misi tidak sepadan."},{status:422});
      }
    }
    if(productionBentuk){
      if(parent?.content_status!=="draft"||parent.published_version_id)
        return Response.json({success:false,error:"Draf Bentuk 3D bukan versi pertama yang ditetapkan."},{status:422});
      const {tally}=await productionBentukCohort(base44.asServiceRole.entities,{fresh:true});
      if(!tally.eligible||tally.ready!==tally.eligible)return Response.json({success:false,
        error:"Rekod awal semua murid Tahun 1 yang layak belum disediakan."},{status:422});
    }
    const reviewedNumberMission = reviewedNumberMissionForLesson(parent);
    if (reviewedNumberMission) {
      const [blocks,bank] = await Promise.all([
        base44.asServiceRole.entities.LessonBlock.filter({lesson_version_id}),
        base44.asServiceRole.entities.QuestionBank.filter({lesson_version_id}),
      ]);
      const problems=reviewedNumberPublishProblems(parent,lessonVersion,blocks,bank);
      if(problems.length)return Response.json({success:false,
        error:"Calon Nombor hingga 100 belum sedia untuk terbit.",missing:problems},{status:422});
    }
    const strictTen = parent?.topic_name === TEN_LESSON_NAME;
    if (strictTen) {
      if (parent?.topic_id !== "6a67751abb108f8219842e83" || parent?.subject_name !== "Matematik" ||
          lessonVersion.year_level !== "Tahun 1" || parent?.sp_code !== "1.2.1" || lessonVersion.sp_code !== "1.2.1") {
        return Response.json({ success: false, error: "Identiti Kenali 1 hingga 10 tidak sepadan." }, { status: 422 });
      }
      const [blocks, bank] = await Promise.all([
        base44.asServiceRole.entities.LessonBlock.filter({ lesson_version_id, status: "draft" }),
        base44.asServiceRole.entities.QuestionBank.filter({ lesson_version_id, status: "draft" }),
      ]);
      try {
        readStudioDraftVersion(lessonVersion, blocks, bank);
        const plan = await tenAudioPlan(blocks);
        const manifest = readZeroAudioManifest(blocks);
        const appId = Deno.env.get("BASE44_APP_ID") || "6a3f271e41dc4ee0d0d5abdf";
        if (!plan || Object.keys(plan).length !== 46 ||
            Object.entries(plan).some(([clip, hash]) => !validZeroAudioAsset(manifest[clip], hash, appId))) throw new Error("Audio Leda tidak lengkap.");
      } catch (err) {
        return Response.json({ success: false, error: err instanceof Error ? err.message : "Draf Kenali 1 hingga 10 belum lengkap." }, { status: 422 });
      }
    }
    const strictTwenty = lessonId === "6b1809819764159d77cc0d40" || parent?.topic_name === TWENTY_NAME;
    if (strictTwenty) {
      if (lessonId !== "6b1809819764159d77cc0d40" || parent?.topic_name !== TWENTY_NAME || parent?.topic_id !== "6a67751abb108f8219842e83" || parent?.subject_name !== "Matematik" || lessonVersion.year_level !== "Tahun 1" || parent?.sp_code !== "1.2.1" || lessonVersion.sp_code !== "1.2.1" || lessonVersion.status !== "draft") {
        return Response.json({success:false,error:"Identiti draf Kenali 11 hingga 20 tidak sepadan."},{status:422});
      }
      const [blocks, bank] = await Promise.all([
        base44.asServiceRole.entities.LessonBlock.filter({lesson_version_id,status:"draft"}),
        base44.asServiceRole.entities.QuestionBank.filter({lesson_version_id,status:"draft"}),
      ]);
      blocks.sort((a:any,b:any)=>a.order_number-b.order_number);
      const lesson = readTwentyJourney(blocks);
      const questions = lesson?.blocks.find((b:any)=>b.block_type==="KNOWLEDGE_CHECK")?.content?.questions;
      const plan = lesson ? await twentyAudioPlan(lesson.blocks) : null;
      const audio = lesson?.blocks[0]?.content?.suku_audio;
      const stored = new Map(bank.map((q:any)=>[q.question_id,q]));
      const matches = questions?.every((q:any,i:number)=>{
        const row:any=stored.get("kenali-twenty-6b1785feeb9626a5e521f752-"+(i+1));
        if(!row||row.lesson_id!==lessonId||row.question!==q.stem||row.correct_answer!==String.fromCharCode(65+q.correct_index)||row.explanation!==q.explanation)return false;
        try {return JSON.stringify(JSON.parse(row.options_json))===JSON.stringify(q.options);} catch {return false;}
      });
      if (!lesson || blocks.some((b:any,i:number)=>b.order_number!==i+1) || !plan || Object.keys(plan).length!==66 || Object.entries(plan).some(([k,h])=>!twentyAsset(audio?.[k],h)) || bank.length!==10 || stored.size!==10 || questions?.length!==10 || !matches) {
        return Response.json({success:false,error:"Lapan blok, 10 soalan dan 66 klip Leda mesti sepadan."},{status:422});
      }
    }
    const strictTulis=parent?.topic_name===TULIS_LIVE_NAME;
    if (strictTulis) {
      if (parent?.topic_id!==TULIS_LIVE_TOPIC || parent?.sp_code!=="1.3.1" || parent?.subject_name!=="Matematik" ||
          lessonVersion.sp_code!=="1.3.1" || lessonVersion.year_level!=="Tahun 1" || lessonVersion.status!=="draft") {
        return Response.json({success:false,error:"Identiti draf Tulis 11 hingga 20 tidak sepadan."},{status:422});
      }
      const [blocks,bank]=await Promise.all([
        base44.asServiceRole.entities.LessonBlock.filter({lesson_version_id,status:"draft"}),
        base44.asServiceRole.entities.QuestionBank.filter({lesson_version_id,status:"draft"})
      ]);
      const lesson=readTulisRows(blocks);
      if(!lesson || !await completeTulisAudio(lesson) || bank.length!==10 ||
        !tulisBankRows(lesson,lessonId,lesson_version_id).every((expected:any)=>bank.some((actual:any)=>
          Object.entries(expected).every(([key,value])=>actual[key]===value)))) {
        return Response.json({success:false,error:"Tulis 11 hingga 20 memerlukan 8 blok, 10 soalan tulisan dan 51 klip Leda yang sepadan."},{status:422});
      }
    }
    const allowForce = !!body.force_publish && !reviewedNumberMission && !strictZero && !strictTen && !strictTwenty && !strictTulis && !strictStudio;

    // 3. Validate publishing readiness
    if (!strictZero && !strictTen && !strictTwenty && !strictTulis && !strictStudio && !publishingReadiness.isReadyToPublish && !allowForce) {
      return Response.json(
        {
          success: false,
          error: "Pakej pelajaran tidak lengkap.",
          missing: publishingReadiness.missingRequirements,
          counts: {
            notes: counts.notes,
            flashcards: counts.flashcards,
            questions: counts.questions,
            activities: counts.activities,
            teacher_guide: counts.teacher_guide,
          },
        },
        { status: 400 }
      );
    }

    // QUALITY SHIELD CHECK: Enforce Quality Score >= 80 (Good / Excellent tier) for DSKP publishing
    const qualityScore = lessonVersion.quality_score || 0;
    if (qualityScore > 0 && qualityScore < 80 && !allowForce) {
      return Response.json(
        {
          success: false,
          error: `Skor kualiti DSKP (${qualityScore}%) berada dalam status Perlu Semakan (<80%). Sila kemaskini atau audit semula sebelum menerbit.`,
          quality_score: qualityScore,
          publication_tier: qualityScore >= 70 ? "NEEDS_REVIEW" : "REJECTED",
        },
        { status: 400 }
      );
    }

    // PREVIEW APPROVAL SHIELD CHECK: Enforce preview approval (preview_status === APPROVED) before publishing
    const previewStatus = lessonVersion.preview_status || "NOT_VIEWED";
    if (previewStatus !== "APPROVED" && !allowForce) {
      return Response.json(
        {
          success: false,
          error: "Pelajaran mestilah melengkapkan audit kualiti AI (>=80%) dan kelulusan pratonton admin (APPROVED) sebelum diterbitkan.",
          preview_status: previewStatus,
        },
        { status: 400 }
      );
    }

    // 4. LEGACY RECORD HANDLING:
    //    Attach unassigned legacy content (where lesson_version_id is null/undefined, lesson_id matches, AND status is not published/archived)
    //    NEVER touch or move existing published/archived records belonging to another version!
    const legacyAttachedCounts: Record<string, number> = {
      LessonContent: 0,
      LessonBlock: 0,
      LessonMediaAsset: 0,
      Flashcard: 0,
      QuestionBank: 0,
      LearningActivity: 0,
      TeacherGuide: 0,
      AIExplanation: 0,
      CommonMistake: 0,
    };

    const entityNames = [
      "LessonContent",
      "LessonBlock",
      "LessonMediaAsset",
      "Flashcard",
      "QuestionBank",
      "LearningActivity",
      "TeacherGuide",
      "AIExplanation",
      "CommonMistake",
    ] as const;

    for (const entityName of strictStudio ? [] : entityNames) {
      try {
        const unassignedRecords = await base44.asServiceRole.entities[entityName].filter({ lesson_id: lessonId });
        const eligibleLegacy = unassignedRecords.filter(
          (item: any) =>
            !item.lesson_version_id &&
            item.status !== "published" &&
            item.status !== "archived"
        );

        if (eligibleLegacy.length > 0) {
          await base44.asServiceRole.entities[entityName].bulkUpdate(
            eligibleLegacy.map((item: any) => ({
              id: item.id,
              lesson_version_id,
              status: "draft",
            }))
          );
          legacyAttachedCounts[entityName] = eligibleLegacy.length;
        }
      } catch (err) {
        console.error(`Legacy attach error for ${entityName}:`, err);
      }
    }

    // 5. ARCHIVING PREVIOUS PUBLISHED VERSION (Safety Rule)
    //    AI content must never overwrite existing published content.
    //    The old published version is preserved as "archived"; the new version becomes published.
    const archivedAt = new Date().toISOString();
    const previousPublished = await base44.asServiceRole.entities.LessonVersion.filter({
      lesson_id: lessonId,
      status: "published",
    });
    const toArchive = previousPublished.filter((v: any) => v.id !== lesson_version_id);

    const archivedCounts: Record<string, number> = {
      LessonVersion: toArchive.length,
      LessonContent: 0,
      LessonBlock: 0,
      LessonMediaAsset: 0,
      Flashcard: 0,
      QuestionBank: 0,
      LearningActivity: 0,
      TeacherGuide: 0,
      AIExplanation: 0,
      CommonMistake: 0,
    };

    if (toArchive.length > 0) {
      const archivedVersionIds = toArchive.map((v: any) => v.id);

      // Archive previous LessonVersion records
      await base44.asServiceRole.entities.LessonVersion.bulkUpdate(
        toArchive.map((v: any) => ({
          id: v.id,
          status: "archived",
          review_status: "archived",
        }))
      );

      // Archive child content across ALL 8 learning entities for previously published versions
      for (const entityName of entityNames) {
        try {
          const recordsToArchive = await base44.asServiceRole.entities[entityName].filter({
            lesson_version_id: { $in: archivedVersionIds },
            status: "published",
          });
          if (recordsToArchive.length > 0) {
            await base44.asServiceRole.entities[entityName].bulkUpdate(
              recordsToArchive.map((item: any) => ({
                id: item.id,
                status: "archived",
              }))
            );
            archivedCounts[entityName] = recordsToArchive.length;
          }
        } catch (err) {
          console.error(`Archive child error for ${entityName}:`, err);
        }
      }
    }

    // 6. PUBLISH THE NEW LESSONVERSION
    await base44.asServiceRole.entities.LessonVersion.update(lesson_version_id, {
      status: "published",
      review_status: "published",
      published_at: archivedAt,
      content_completion_percentage: strictTulis ? 100 : completionPercentage,
      last_reviewed_by: user?.id || "system_admin",
      last_reviewed_at: archivedAt,
    });

    // 7. PROMOTION: Draft → Published for ALL 8 Learning Entities
    const promotedCounts: Record<string, number> = {
      LessonContent: 0,
      LessonBlock: 0,
      LessonMediaAsset: 0,
      Flashcard: 0,
      QuestionBank: 0,
      LearningActivity: 0,
      TeacherGuide: 0,
      AIExplanation: 0,
      CommonMistake: 0,
    };

    for (const entityName of entityNames) {
      try {
        const draftRecords = await base44.asServiceRole.entities[entityName].filter({
          lesson_version_id,
        });
        const eligibleToPromote = draftRecords.filter((item: any) => item.status !== "published" && item.status !== "archived");

        if (eligibleToPromote.length > 0) {
          await base44.asServiceRole.entities[entityName].bulkUpdate(
            eligibleToPromote.map((item: any) => ({
              id: item.id,
              status: "published",
            }))
          );
          promotedCounts[entityName] = eligibleToPromote.length;
        }
      } catch (err) {
        console.error(`Promote error for ${entityName}:`, err);
      }
    }

    // 8. Update parent Lesson pointer
    if (lessonId) {
      await base44.asServiceRole.entities.Lesson.update(lessonId, {
        content_status: "published",
        published_version_id: lesson_version_id,
        published_version: lessonVersion.version_number,
        ...(strictStudio ? {source_textbook_version:isBentuk?BENTUK_MARKER:STUDIO_VERIFIED_COMPLETION} : {}),
        video_url: lessonVersion.video_url || "",
      }).catch((err: any) => console.warn("Error updating parent Lesson:", err));
    }

    if(strictStudio){
      const db=base44.asServiceRole.entities;
      const [current,blocks]=await Promise.all([db.Lesson.get(lessonId),db.LessonBlock.filter({lesson_version_id,status:"published"})]);
      if(current?.published_version_id!==lesson_version_id||current?.content_status!=="published"||
        !await validStudio(blocks,"published")) {
        return Response.json({success:false,error:"Versi tidak dapat disahkan pada paparan murid."},{status:503});
      }
    }
    // 9. Return structured response with defensive logging breakdown
    return Response.json({
      success: true,
      message: "LessonVersion berjaya diterbitkan!",
      lesson_version_id,
      lesson_id: lessonId,
      completion_percentage: completionPercentage,
      published_at: archivedAt,
      archived_versions: toArchive.map((v: any) => v.id),
      checks,
      counts: {
        notes: counts.notes,
        flashcards: counts.flashcards,
        questions: counts.questions,
        activities: counts.activities,
        teacher_guide: counts.teacher_guide,
      },
      promoted_counts: promotedCounts,
      archived_counts: archivedCounts,
      legacy_attached_counts: legacyAttachedCounts,
    });
  } catch (error: any) {
    console.error("publishLessonVersion error:", error);
    return Response.json({ success: false, error: error.message || "Ralat sistem." }, { status: 500 });
  }
}