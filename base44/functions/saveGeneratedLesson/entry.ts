import { bab5ReleaseForKind, bab5ReleaseForName } from "../../shared/bab5Release.mjs";
// base44/functions/saveGeneratedLesson/entry.ts
// Converts AI generated lesson package from AdminContentStudio into schema-compliant database records
// (Subject, Topic, Lesson, LessonVersion, LessonBlock, Assessment, QuestionBank, QuestionOption).

import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";
import { ZERO_ACCESS_SOURCE, ZERO_ACCESS_REVIEW } from "../../shared/kenaliSifarAccessibleReview.mjs";
import { requireRole } from "../../shared/authGuard.ts";

const VALID_FORM_LEVELS = new Set([
  "Tahun 1", "Tahun 2", "Tahun 3", "Tahun 4", "Tahun 5", "Tahun 6",
  "Tingkatan 1", "Tingkatan 2", "Tingkatan 3", "Tingkatan 4", "Tingkatan 5"
]);

const VALID_BLOCK_TYPES = new Set([
  "TEXT_MARKDOWN", "VIDEO_EMBED", "MIND_MAP", "AUDIO_TTS", "FLASHCARD_DECK", "INTERACTIVE_GAME",
  "STORY_HOOK", "LEARNING_OBJECTIVE", "CONCEPT_CPA", "WORKED_EXAMPLE",
  "INTERACTIVE_PRACTICE", "KNOWLEDGE_CHECK", "KEY_TAKEAWAY", "MISSION_COMPLETE",
  "INTRO", "CONCEPT", "PRACTICE", "QUIZ", "REWARD"
]);

const VALID_COGNITIVE_LEVELS = new Set([
  "remember", "understand", "apply", "analyze", "evaluate", "create"
]);

function normalizePedagogicalPhase(rawPhase?: string, blockType?: string): string {
  const p = String(rawPhase || "").toUpperCase();
  if (["INDUCTION", "CONCEPT", "WORKED_EXAMPLE", "PBD_ASSESSMENT", "REFLECTION"].includes(p)) {
    return p;
  }
  const bt = String(blockType || "").toUpperCase();
  if (bt === "STORY_HOOK" || bt === "INTRO" || bt === "LEARNING_OBJECTIVE" || p === "ENGAGE") {
    return "INDUCTION";
  }
  if (bt === "WORKED_EXAMPLE" || bt === "INTERACTIVE_PRACTICE" || bt === "PRACTICE") {
    return "WORKED_EXAMPLE";
  }
  if (bt === "KNOWLEDGE_CHECK" || bt === "QUIZ" || p === "EVALUATE") {
    return "PBD_ASSESSMENT";
  }
  if (bt === "KEY_TAKEAWAY" || bt === "MISSION_COMPLETE" || bt === "REWARD") {
    return "REFLECTION";
  }
  return "CONCEPT";
}

function normalizeBlockType(rawType?: string): string {
  const bt = String(rawType || "CONCEPT").toUpperCase();
  return VALID_BLOCK_TYPES.has(bt) ? bt : "TEXT_MARKDOWN";
}

import {SUKATAN_SCOPE,STUDIO_VERIFIED_FORMAT,STUDIO_VERIFIED_COMPLETION} from "../../shared/studioVerifiedContracts.mjs";
export default async function(req: Request): Promise<Response> {
  let step = "INITIALIZATION";
  try {
    const base44 = createClientFromRequest(req);

    // 1. Strict authentication & role enforcement (admin or teacher only)
    const { user, errorResponse } = await requireRole(base44, ["admin", "teacher"]);
    if (errorResponse) return errorResponse;

    step = "PARSING_REQUEST";
    const body = await req.json().catch(() => ({}));
    const {
      curriculum,
      curriculum_type,
      subject,
      year_level,
      year,
      topic,
      subtopic,
      sp_code,
      sk_code,
      target_tp,
      topic_id: providedTopicId,
      package: rawPkg
    } = body;

    const pkg =
      rawPkg && typeof rawPkg === "object"
        ? rawPkg
        : body && typeof body === "object" && (body.lesson || Array.isArray(body.blocks) || Array.isArray(body.steps))
          ? body
          : null;

    if (!pkg) {
      return Response.json(
        { success: false, error: "Pakej pelajaran (package) tidak dibekalkan." },
        { status: 400 }
      );
    }

    const db = base44.asServiceRole;
    const incomingBlocks = pkg.lesson?.blocks || pkg.blocks;
    const incomingStory = Array.isArray(incomingBlocks) && incomingBlocks.find((b: any) => b.block_type === "STORY_HOOK");
    const incomingFormat=(incomingStory?.content||incomingStory?.payload)?.suku_journey?.format;
    const declaredDisplay=String(topic||pkg.topic||"").trim()+" — "+String(subtopic||"").trim();
    const incomingKind=(incomingStory?.content||incomingStory?.payload)?.suku_journey?.kind;
    // These drafts stay in isolated Studio preview until an approved private staging path exists.
    if (bab5ReleaseForKind(incomingKind)||bab5ReleaseForName(declaredDisplay))
      return Response.json({success:false,error:"Draf Bab 5 kekal di Studio sementara akses data pratonton disahkan."},{status:422});
    if(incomingFormat===STUDIO_VERIFIED_FORMAT||incomingFormat==="studio-suku-draft-v1"||
      Object.values(SUKATAN_SCOPE).some(s=>s.displayName===declaredDisplay)) {
      return Response.json({success:false,error:"Gunakan laluan semakan dan audio misi yang disahkan."},{status:422});
    }
    const accessCopy = (incomingStory?.content || incomingStory?.payload)?.zero_access_revision === ZERO_ACCESS_REVIEW;
    if (accessCopy) {
      const original = await db.entities.Lesson.get("6b0f56ff80badfbfdf2a8fbf").catch(() => null);
      if (!original || original.published_version_id !== ZERO_ACCESS_SOURCE ||
        original.topic_id !== providedTopicId || original.sp_code !== "1.2.1" ||
        topic !== "Nombor hingga 100" || subtopic !== "Kenali Sifar" || year_level !== "Tahun 1") {
        return Response.json({success:false,error:"Versi sumber Kenali Sifar tidak sepadan."},{status:409});
      }
    }
    const subjectName = String(subject || pkg.subject || "Matematik").trim();
    const yearLevel = String(year_level || year || pkg.year_level || pkg.grade || "Tahun 1").trim();
    const topicName = String(topic || pkg.topic || "Pelajaran AI").trim();
    const skCode = String(sk_code || pkg.sk_code || pkg.lesson?.metadata?.sk_code || pkg.lesson?.meta?.sk_code || "").trim();
    const spCode = String(sp_code || pkg.sp_code || pkg.lesson?.metadata?.sp_code || pkg.lesson?.meta?.sp_code || "").trim();
    const lessonTitle = String(pkg.title || pkg.lesson?.title || `Pelajaran ${subjectName}: ${topicName}`).trim();
    const curriculumRaw = String(curriculum || curriculum_type || pkg.admin_metadata?.curriculum || "KSSR Semakan").toUpperCase();
    const curriculumType = curriculumRaw.includes("KSSM") ? "KSSM" : "KSSR_SEMAKAN";
    const educationStage = yearLevel.startsWith("Tingkatan") || curriculumType === "KSSM" ? "SECONDARY" : "PRIMARY";

    // 2. Resolve or create Subject & Topic so Lesson always has a valid required topic_id
    step = "RESOLVE_SUBJECT_AND_TOPIC";
    let subjectId = "";
    let topicId = providedTopicId ? String(providedTopicId).trim() : "";

    if (topicId) {
      const existingTopic = await db.entities.Topic.get(topicId).catch(() => null);
      if (existingTopic) {
        subjectId = existingTopic.subject_id || "";
      } else {
        topicId = "";
      }
    }

    if (!subjectId) {
      const allSubjects = await db.entities.Subject.list().catch(() => []);
      const normalizedTarget = subjectName.toLowerCase();
      const matchedSubject = (allSubjects || []).find(
        (s: any) => String(s?.name || "").trim().toLowerCase() === normalizedTarget
      );

      if (matchedSubject?.id) {
        subjectId = matchedSubject.id;
      } else {
        const createdSubject = await db.entities.Subject.create({
          name: subjectName,
          is_active: true
        });
        subjectId = createdSubject.id;
      }
    }

    if (!topicId) {
      const candidateTopics = await db.entities.Topic.filter({ subject_id: subjectId }).catch(() => []);
      const normalizedTopic = topicName.toLowerCase();
      const matchedTopic = (candidateTopics || []).find((t: any) => {
        const nameMatch = String(t?.name || "").trim().toLowerCase() === normalizedTopic;
        const levelMatch = !t.form_level || t.form_level === yearLevel;
        return nameMatch && levelMatch;
      });

      if (matchedTopic?.id) {
        topicId = matchedTopic.id;
      } else {
        const topicPayload: Record<string, any> = {
          name: topicName,
          subject_id: subjectId
        };
        if (VALID_FORM_LEVELS.has(yearLevel)) {
          topicPayload.form_level = yearLevel;
        }
        const createdTopic = await db.entities.Topic.create(topicPayload);
        topicId = createdTopic.id;
      }
    }

    // 3. Create or Reuse Lesson record per (topic_id + subtopic/sp_code) so subtopics under the same topic never overwrite each other
    step = "LESSON_RECORD";
    let lessonId = "";
    const existingLessons = await db.entities.Lesson.filter({ topic_id: topicId }).catch(() => []);
    const targetDisplayName = subtopic ? `${topicName} — ${subtopic}` : lessonTitle || topicName;
    if (existingLessons && existingLessons.length > 0) {
      const exactMatch = accessCopy ? existingLessons.find((l: any) => l.id === "6b0f56ff80badfbfdf2a8fbf") : existingLessons.find((l: any) => {
        const sameName = String(l.topic_name || "").toLowerCase() === targetDisplayName.toLowerCase();
        const sameSp = spCode && String(l.sp_code || "") === String(spCode);
        return l.source_textbook_version!==STUDIO_VERIFIED_COMPLETION && (sameSp || sameName);
      });
      if (exactMatch) {
        lessonId = exactMatch.id;
        if ((spCode && exactMatch.sp_code !== spCode) || (targetDisplayName && exactMatch.topic_name !== targetDisplayName)) {
          await db.entities.Lesson.update(lessonId, {
            topic_name: targetDisplayName,
            ...(spCode ? { sp_code: spCode } : {}),
            subject_name: subjectName
          }).catch(() => {});
        }
      }
    }

    if (accessCopy && !lessonId) return Response.json({success:false,error:"Rekod Kenali Sifar asal tidak dijumpai."},{status:409});
    if (!lessonId) {
      const newLesson = await db.entities.Lesson.create({
        topic_id: topicId,
        subject_name: subjectName,
        topic_name: targetDisplayName,
        sp_code: spCode || undefined,
        version: 1,
        content_status: "draft",
        generated_by: user.id
      });
      lessonId = newLesson.id;
    }

    // 4. Determine version number & Create LessonVersion record (schema-compliant with LessonVersion.jsonc)
    step = "LESSON_VERSION_RECORD";
    let versionNumber = 1;
    const existingVersions = await db.entities.LessonVersion.filter({ lesson_id: lessonId }).catch(() => []);
    if (existingVersions && existingVersions.length > 0) {
      const maxVer = Math.max(...existingVersions.map((v: any) => Number(v.version_number) || 1));
      versionNumber = maxVer + 1;
    }

    const lessonVersion = await db.entities.LessonVersion.create({
      lesson_id: lessonId,
      version_number: versionNumber,
      status: "draft",
      review_status: lessonId === "6b0f56ff80badfbfdf2a8fbf" ? "draft" : "approved",
      curriculum_type: curriculumType,
      education_stage: educationStage,
      year_level: yearLevel,
      sk_code: skCode,
      sp_code: spCode,
      quality_score: Number(pkg.lesson?.quality_score || pkg.quality_score) || 95,
      content_completion_percentage: 100,
      preview_status: lessonId === "6b0f56ff80badfbfdf2a8fbf" ? "NOT_VIEWED" : "APPROVED",
      ...(lessonId === "6b0f56ff80badfbfdf2a8fbf" ? {} : { previewed_by: user.id, previewed_at: new Date().toISOString() }),
      created_by: user.id
    });
    const lessonVersionId = lessonVersion.id;

    // 5. Extract & Create LessonBlocks (schema-compliant with LessonBlock.jsonc)
    step = "LESSON_BLOCKS_RECORD";
    let rawBlocks: any[] = [];

    if (pkg.version === "2.0" || pkg.lesson?.blocks) {
      rawBlocks = pkg.lesson?.blocks || pkg.blocks || [];
    } else if (Array.isArray(pkg.steps)) {
      if (pkg.student_ui?.mascot_dialogue) {
        rawBlocks.push({
          block_type: "INTRO",
          title: "Pengenalan",
          pedagogical_phase: "INDUCTION",
          cognitive_level: "remember",
          content: {
            mascot_dialogue: pkg.student_ui.mascot_dialogue,
            intro_title: lessonTitle
          }
        });
      }

      pkg.steps.forEach((st: any, idx: number) => {
        let blockType = st.step_type || "CONCEPT";
        if (blockType === "STORY") blockType = "STORY_HOOK";
        rawBlocks.push({
          block_type: blockType,
          title: st.title || `Langkah ${idx + 1}`,
          pedagogical_phase: st.pedagogical_phase,
          cognitive_level: st.cognitive_level || "understand",
          content: st.payload || st.content || st
        });
      });

      rawBlocks.push({
        block_type: "REWARD",
        title: "Ganjaran",
        pedagogical_phase: "REFLECTION",
        cognitive_level: "remember",
        content: { reward_xp: 50, reward_coins: 20 }
      });
    }

    let blocksCreated = 0;
    const questionsExtracted: any[] = [];

    for (let i = 0; i < rawBlocks.length; i++) {
      const b = rawBlocks[i];
      const blockType = normalizeBlockType(b.block_type || b.type || "CONCEPT");
      const orderNumber = Number(b.order || b.order_number) || (i + 1);
      const rawContent = b.content || b.payload || b;
      const payloadObj =
        typeof rawContent === "object" && rawContent !== null
          ? rawContent
          : { markdown: String(rawContent || "") };

      if (lessonId === "6b0f56ff80badfbfdf2a8fbf") delete payloadObj.suku_audio;

      if ((blockType === "QUIZ" || blockType === "KNOWLEDGE_CHECK") && Array.isArray(payloadObj.questions)) {
        questionsExtracted.push(...payloadObj.questions);
      }

      const cogLevel = String(b.cognitive_level || "understand").toLowerCase();

      await db.entities.LessonBlock.create({
        lesson_version_id: lessonVersionId,
        sp_code: spCode || undefined,
        block_type: blockType,
        title: b.title || subtopic || blockType,
        order_number: orderNumber,
        payload: payloadObj,
        pedagogical_phase: normalizePedagogicalPhase(b.pedagogical_phase, blockType),
        cognitive_level: VALID_COGNITIVE_LEVELS.has(cogLevel) ? cogLevel : "understand",
        status: "draft"
      });
      blocksCreated++;
    }

    // 6. Create Assessments & Question Records
    step = "ASSESSMENT_RECORDS";
    let assessmentsCreated = 0;

    if (pkg.quiz?.questions && Array.isArray(pkg.quiz.questions)) {
      questionsExtracted.push(...pkg.quiz.questions);
    }
    if (Array.isArray(pkg.assessments)) {
      pkg.assessments.forEach((asm: any) => {
        if (Array.isArray(asm.questions)) {
          questionsExtracted.push(...asm.questions);
        }
      });
    }

    if (questionsExtracted.length > 0) {
      const assessment = await db.entities.Assessment.create({
        lesson_id: lessonId,
        topic_id: topicId,
        subject_id: subjectId,
        title: `Penilaian Pelajaran: ${topicName}`,
        assessment_type: "practice",
        number_of_questions: questionsExtracted.length,
        passing_score: 80,
        status: "draft",
        created_by: user.id
      });
      assessmentsCreated++;

      for (let qIdx = 0; qIdx < questionsExtracted.length; qIdx++) {
        const qData = questionsExtracted[qIdx];
        const questionIdStr = `q_${Date.now()}_${qIdx + 1}`;
        const qText = qData.question || qData.question_text || qData.stem || `Soalan ${qIdx + 1}`;
        const optsArr = Array.isArray(qData.options || qData.choices) ? (qData.options || qData.choices) : [];
        let resolvedCorrectAns = qData.correct_answer || qData.answer || qData.correctAnswer;
        if (resolvedCorrectAns === undefined || resolvedCorrectAns === null || resolvedCorrectAns === "") {
          const idxNum = typeof qData.correct_index === "number" ? qData.correct_index : Number(qData.correct_index);
          if (!Number.isNaN(idxNum) && idxNum >= 0 && idxNum < optsArr.length) {
            resolvedCorrectAns = String.fromCharCode(65 + idxNum);
          } else {
            resolvedCorrectAns = "A";
          }
        }
        const explanationStr = qData.explanation || qData.rationale || "";
        const diffStr = String(qData.difficulty || "medium").toLowerCase();
        const cogStr = String(qData.cognitive_level || "understand").toLowerCase();

        const qbRecord = await db.entities.QuestionBank.create({
          question_id: questionIdStr,
          assessment_id: assessment.id,
          lesson_id: lessonId,
          topic_id: topicId,
          subject_id: subjectId,
          lesson_version_id: lessonVersionId,
          question: qText,
          correct_answer: String(resolvedCorrectAns),
          explanation: explanationStr,
          difficulty: ["easy", "medium", "hard"].includes(diffStr) ? diffStr : "medium",
          quiz_type: "lesson_quiz",
          question_type: "mcq",
          options_json: JSON.stringify(optsArr),
          hint: qData.hint || "",
          tp_code: String(qData.tp_level || target_tp || "TP3"),
          standard_pembelajaran: spCode,
          cognitive_level: VALID_COGNITIVE_LEVELS.has(cogStr) ? cogStr : "understand",
          created_by: user.id,
          status: "draft",
          created_source:
            pkg.is_curated_kssr || pkg.lesson?.metadata?.curated_kssr || pkg.lesson?.is_curated_kssr
              ? "manual"
              : "ai_generated"
        });

        for (let oIdx = 0; oIdx < optsArr.length; oIdx++) {
          const opt = optsArr[oIdx];
          const label =
            typeof opt === "object" && opt !== null
              ? (opt.label || String.fromCharCode(65 + oIdx))
              : String.fromCharCode(65 + oIdx);
          const text =
            typeof opt === "object" && opt !== null
              ? (opt.text || opt.option_text || "")
              : String(opt);

          if (text) {
            await db.entities.QuestionOption.create({
              question_id: qbRecord.question_id || qbRecord.id,
              label,
              text,
              sort_order: oIdx
            });
          }
        }
      }
    }

    return Response.json({
      success: true,
      topic_id: topicId,
      subject_id: subjectId,
      lesson_id: lessonId,
      lesson_version_id: lessonVersionId,
      blocks_created: blocksCreated,
      assessments_created: assessmentsCreated
    });

  } catch (err: any) {
    console.error(`saveGeneratedLesson Failed at step [${step}]:`, err);
    return Response.json({
      success: false,
      step_failed: step,
      error: err?.message || "Gagal menyimpan modul pelajaran."
    }, { status: 500 });
  }
}
