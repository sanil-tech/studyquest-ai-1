// base44/functions/saveGeneratedLesson/entry.ts
// Converts AI generated lesson package from AdminContentStudio into schema-compliant database records
// (Subject, Topic, Lesson, LessonVersion, LessonBlock, Assessment, QuestionBank, QuestionOption).

import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";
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


const IDENTITY_PAGE_SIZE = 200;
const IDENTITY_MAX_PAGES = 100;

function canonicalName(value: unknown): string {
  return String(value ?? "").normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleLowerCase("ms");
}

function canonicalDisplayName(value: unknown): string {
  return canonicalName(value).replace(/\s*[–—]\s*/g, " — ");
}

function canonicalYear(value: unknown): string {
  const match = canonicalName(value).match(/^(tahun|year|y|tingkatan|form|f)\s*([1-6])$/);
  if (!match) return "";
  const level = (["tahun", "year", "y"].includes(match[1]) ? "Tahun " : "Tingkatan ") + match[2];
  return VALID_FORM_LEVELS.has(level) ? level : "";
}

class IdentityError extends Error {
  constructor(message: string, readonly status = 409) {
    super(message);
  }
}

async function allIdentityRows(fetchPage: (skip: number) => Promise<any[]>): Promise<any[]> {
  const rows: any[] = [];
  const ids = new Set<string>();
  for (let page = 0; page < IDENTITY_MAX_PAGES; page++) {
    const batch = await fetchPage(page * IDENTITY_PAGE_SIZE);
    if (!Array.isArray(batch)) throw new Error("Carian identiti pelajaran tidak memulangkan senarai.");
    for (const row of batch) {
      if (!row?.id || ids.has(row.id)) throw new IdentityError("Carian identiti memulangkan rekod bertindih.");
      ids.add(row.id);
      rows.push(row);
    }
    if (batch.length < IDENTITY_PAGE_SIZE) return rows;
  }
  throw new IdentityError("Carian identiti terlalu besar; simpanan disekat untuk elak rekod bertindih.");
}

async function getIdentityRecord(entity: any, id: string): Promise<any> {
  try {
    return await entity.get(id);
  } catch (error: any) {
    if (Number(error?.response?.status ?? error?.status ?? error?.statusCode) === 404) return null;
    throw error;
  }
}

async function readTopicYear(topic: any, getLevel: (id: string) => Promise<any>): Promise<string> {
  const formYear = canonicalYear(topic?.form_level);
  if (!topic?.level_id) return formYear;
  const level = await getLevel(topic.level_id);
  const linkedYear = canonicalYear(level?.name) || canonicalYear(level?.short_label);
  if ((formYear && linkedYear && formYear !== linkedYear) || !linkedYear) return "";
  return linkedYear;
}

function chooseLessonIdentity(
  rows: any[],
  { subjectName, topicName, subtopicName, targetDisplayName, subtopicId, spCode }: {
    subjectName: string; topicName: string; subtopicName: string; targetDisplayName: string; subtopicId: string; spCode: string;
  }
): any {
  const display = canonicalDisplayName(targetDisplayName);
  const scopedPrefix = canonicalDisplayName(topicName) + " — ";
  const exact = rows.filter((row) => canonicalDisplayName(row.topic_name) === display);
  const linked = subtopicId ? rows.filter((row) => row.subtopic_id === subtopicId) : [];
  const combined = [...new Map([...linked, ...exact].map((row) => [row.id, row])).values()];
  if (combined.length > 1) {
    throw new IdentityError("Lebih daripada satu rekod pelajaran sepadan. Semak rekod sebelum menyimpan.");
  }
  const matched = combined[0];
  if (matched) {
    if ((matched.subject_name && canonicalName(matched.subject_name) !== canonicalName(subjectName)) ||
        (matched.subtopic_id && matched.subtopic_id !== subtopicId) ||
        (matched.subtopic_id && !subtopicName) ||
        (matched.subtopic_id === subtopicId && subtopicId &&
          canonicalDisplayName(matched.topic_name).startsWith(scopedPrefix) &&
          canonicalDisplayName(matched.topic_name) !== display)) {
      throw new IdentityError("Rekod pelajaran sepadan mempunyai identiti subjek atau subtopik bercanggah.");
    }
    return matched;
  }

  // An old, unlinked row sharing the SP but lacking the composite name is
  // ambiguous. Never attach a new version to it or silently create a duplicate.
  const ambiguousLegacy = !!subtopicName && rows.some((row) => {
    if (row.subtopic_id) return false;
    const name = canonicalDisplayName(row.topic_name);
    const sameSp = !!spCode && canonicalName(row.sp_code) === canonicalName(spCode);
    return name === canonicalDisplayName(subtopicName) ||
      ((!name || sameSp) && !name.startsWith(scopedPrefix));
  });
  if (ambiguousLegacy) {
    throw new IdentityError("Rekod lama tidak mengenal pasti subtopik dengan jelas. Semak rekod sebelum menyimpan.");
  }
  return null;
}

function validateKenaliSifarPackage(pkg: any): void {
  if (pkg.is_fallback || pkg.lesson?.is_fallback || pkg.lesson?.metadata?.is_fallback || pkg.lesson?.meta?.is_fallback) {
    throw new IdentityError("Draf luar talian Kenali Sifar tidak boleh disimpan untuk terbitan.", 422);
  }
  const blocks = pkg.version === "2.0" || pkg.lesson?.blocks ? pkg.lesson?.blocks || pkg.blocks : null;
  const quizBlocks = Array.isArray(blocks)
    ? blocks.filter((block) => ["QUIZ", "KNOWLEDGE_CHECK"].includes(String(block?.block_type || block?.type || "").toUpperCase()))
    : [];
  const persistedQuizPayload = quizBlocks[0]?.content || quizBlocks[0]?.payload || quizBlocks[0];
  const questions = persistedQuizPayload?.questions;
  const extras = (Array.isArray(pkg.quiz?.questions) && pkg.quiz.questions.length > 0) ||
    (Array.isArray(pkg.assessments) && pkg.assessments.some((assessment: any) => Array.isArray(assessment?.questions) && assessment.questions.length > 0));
  if (extras || quizBlocks.length !== 1 || !Array.isArray(questions) || questions.length !== 10) {
    throw new IdentityError("Kenali Sifar mesti mempunyai tepat 10 soalan dalam satu blok kuiz.", 422);
  }

  for (let index = 0; index < questions.length; index++) {
    const question = questions[index];
    const stem = question?.stem || question?.question_text || question?.question;
    const values = Array.isArray(question?.options) ? question.options.map((option: any) =>
      typeof option === "string" ? option : option?.text || option?.option_text,
    ) : [];
    const options = values.map((value: unknown) => typeof value === "string" ? canonicalName(value) : "");
    const answer = question?.correct_index;
    const explanation = question?.explanation;
    if (typeof stem !== "string" || !stem.trim() || options.length !== 4 ||
        options.some((option: string) => !option) || new Set(options).size !== 4 ||
        !Number.isInteger(answer) || answer < 0 || answer >= options.length ||
        typeof explanation !== "string" || !explanation.trim()) {
      throw new IdentityError(`Soalan Kenali Sifar ${index + 1} perlu ada teks, empat pilihan unik, indeks jawapan sah dan penerangan.`, 422);
    }
    // The persisted records otherwise prioritize alternate answer aliases.
    const storedAnswer = question.correct_answer || question.answer || question.correctAnswer;
    if (storedAnswer !== undefined && storedAnswer !== null && storedAnswer !== "" &&
        canonicalName(storedAnswer) !== canonicalName(String.fromCharCode(65 + answer)) &&
        canonicalName(storedAnswer) !== options[answer]) {
      throw new IdentityError(`Jawapan bagi soalan Kenali Sifar ${index + 1} bercanggah dengan indeks pilihan.`, 422);
    }
  }
}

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
      subtopic_id: providedSubtopicId,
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
    const metadata = pkg.lesson?.metadata || pkg.lesson?.meta || pkg.metadata || pkg.meta || {};
    const subjectName = String(subject || pkg.subject || metadata.subject || "").trim();
    const yearLevel = canonicalYear(year_level || year || pkg.year_level || pkg.grade || metadata.year_level || metadata.grade);
    const topicName = String(topic || pkg.topic || metadata.topic || "").trim();
    const subtopicName = String(subtopic || pkg.subtopic || metadata.subtopic || metadata.subtopic_name || "").trim();
    const skCode = String(sk_code || pkg.sk_code || metadata.sk_code || "").trim();
    const spCode = String(sp_code || pkg.sp_code || metadata.sp_code || "").trim();
    const lessonTitle = String(pkg.title || pkg.lesson?.title || subtopicName || topicName).trim();
    const curriculumRaw = String(curriculum || curriculum_type || pkg.admin_metadata?.curriculum || "KSSR Semakan").toUpperCase();
    const curriculumType = curriculumRaw.includes("KSSM") ? "KSSM" : "KSSR_SEMAKAN";
    const educationStage = yearLevel.startsWith("Tingkatan") || curriculumType === "KSSM" ? "SECONDARY" : "PRIMARY";

    step = "VALIDATE_LESSON_IDENTITY";
    if (!subjectName || !yearLevel || !topicName) {
      throw new IdentityError("Nama subjek, tahun atau tingkatan, dan topik mesti dinyatakan dengan jelas.", 400);
    }
    if (yearLevel === "Tahun 1" && canonicalName(subjectName) === "matematik" &&
        canonicalName(spCode) === "1.2.1" &&
        /^(?:nombor\s+hingga\s+100\s*[:–—-]\s*)?kenali\s+sifar(?:\s*(?:[:–—-].*|\(1\.2\.1\)))?$/.test(canonicalName(subtopicName))) {
      step = "VALIDATE_KENALI_SIFAR";
      validateKenaliSifarPackage(pkg);
    }

    step = "RESOLVE_SUBJECT_AND_TOPIC";
    const levelById = new Map<string, Promise<any>>();
    const getLevel = (id: string) => {
      if (!levelById.has(id)) levelById.set(id, getIdentityRecord(db.entities.Level, id));
      return levelById.get(id)!;
    };

    let subjectId = "";
    let topicId = String(providedTopicId || "").trim();
    const explicitSubtopicId = String(providedSubtopicId || pkg.subtopic_id || metadata.subtopic_id || "").trim();
    const explicitSubtopic = explicitSubtopicId
      ? await getIdentityRecord(db.entities.Subtopic, explicitSubtopicId)
      : null;
    if (explicitSubtopicId) {
      if (!explicitSubtopic?.topic_id || !subtopicName ||
          canonicalName(explicitSubtopic.title) !== canonicalName(subtopicName) ||
          (topicId && topicId !== explicitSubtopic.topic_id)) {
        throw new IdentityError("ID subtopik tidak sepadan dengan nama atau topik pelajaran.");
      }
      topicId = explicitSubtopic.topic_id;
    }

    if (topicId) {
      const existingTopic = await getIdentityRecord(db.entities.Topic, topicId);
      if (!existingTopic?.subject_id ||
          canonicalName(existingTopic.name) !== canonicalName(topicName) ||
          await readTopicYear(existingTopic, getLevel) !== yearLevel) {
        throw new IdentityError("ID topik tidak sepadan dengan nama atau tahun pelajaran.");
      }
      const existingSubject = await getIdentityRecord(db.entities.Subject, existingTopic.subject_id);
      if (!existingSubject || canonicalName(existingSubject.name) !== canonicalName(subjectName)) {
        throw new IdentityError("ID topik tidak sepadan dengan subjek pelajaran.");
      }
      subjectId = existingTopic.subject_id;
    }

    if (!subjectId) {
      const allSubjects = await allIdentityRows((skip) => db.entities.Subject.list("id", IDENTITY_PAGE_SIZE, skip));
      const matches = allSubjects.filter((row) => canonicalName(row.name) === canonicalName(subjectName));
      if (matches.length > 1) throw new IdentityError("Nama subjek sepadan dengan beberapa rekod.");
      if (matches.length === 1) subjectId = matches[0].id;
      else {
        const createdSubject = await db.entities.Subject.create({ name: subjectName, is_active: true });
        subjectId = createdSubject.id;
      }
    }

    if (!topicId) {
      const candidateTopics = await allIdentityRows((skip) =>
        db.entities.Topic.filter({ subject_id: subjectId }, "id", IDENTITY_PAGE_SIZE, skip)
      );
      const namedTopics = candidateTopics.filter((row) => canonicalName(row.name) === canonicalName(topicName));
      const namedYears = await Promise.all(namedTopics.map(async (row) => ({ row, year: await readTopicYear(row, getLevel) })));
      const exactTopics = namedYears.filter((entry) => entry.year === yearLevel);
      if (exactTopics.length > 1 || (exactTopics.length === 0 && namedYears.some((entry) => !entry.year))) {
        throw new IdentityError("Tahun bagi rekod topik lama tidak jelas atau rekodnya bertindih.");
      }
      if (exactTopics.length === 1) topicId = exactTopics[0].row.id;
      else {
        const createdTopic = await db.entities.Topic.create({
          name: topicName, subject_id: subjectId, form_level: yearLevel
        });
        topicId = createdTopic.id;
      }
    }

    // Lesson identity is grade + subject + exact topic + exact subtopic.
    // An SP code can refer to several siblings and is never a positive match.
    step = "LESSON_RECORD";
    let subtopicId = explicitSubtopicId;
    if (subtopicName && !subtopicId) {
      const knownSubtopics = await allIdentityRows((skip) =>
        db.entities.Subtopic.filter({ topic_id: topicId }, "id", IDENTITY_PAGE_SIZE, skip)
      );
      const matches = knownSubtopics.filter((row) => canonicalName(row.title) === canonicalName(subtopicName));
      if (matches.length > 1) throw new IdentityError("Nama subtopik sepadan dengan beberapa rekod.");
      if (matches.length === 1) subtopicId = matches[0].id;
    }

    const targetDisplayName = subtopicName ? `${topicName} — ${subtopicName}` : lessonTitle || topicName;
    const existingLessons = await allIdentityRows((skip) =>
      db.entities.Lesson.filter({ topic_id: topicId }, "id", IDENTITY_PAGE_SIZE, skip)
    );
    const existingLesson = chooseLessonIdentity(existingLessons, {
      subjectName, topicName, subtopicName, targetDisplayName, subtopicId, spCode
    });
    let lessonId = existingLesson?.id || "";
    if (!lessonId) {
      const newLesson = await db.entities.Lesson.create({
        topic_id: topicId,
        ...(subtopicId ? { subtopic_id: subtopicId } : {}),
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
    const existingVersions = await allIdentityRows((skip) =>
      db.entities.LessonVersion.filter({ lesson_id: lessonId }, "id", IDENTITY_PAGE_SIZE, skip)
    );
    if (existingVersions && existingVersions.length > 0) {
      const maxVer = Math.max(...existingVersions.map((v: any) => Number(v.version_number) || 1));
      versionNumber = maxVer + 1;
    }

    const lessonVersion = await db.entities.LessonVersion.create({
      lesson_id: lessonId,
      version_number: versionNumber,
      status: "draft",
      review_status: "approved",
      curriculum_type: curriculumType,
      education_stage: educationStage,
      year_level: yearLevel,
      sk_code: skCode,
      sp_code: spCode,
      quality_score: Number(pkg.lesson?.quality_score || pkg.quality_score) || 95,
      content_completion_percentage: 100,
      preview_status: "APPROVED",
      previewed_by: user.id,
      previewed_at: new Date().toISOString(),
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
    }, { status: err instanceof IdentityError ? err.status : 500 });
  }
}
