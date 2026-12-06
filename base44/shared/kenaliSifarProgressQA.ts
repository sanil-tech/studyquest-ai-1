// QA lock: require the exact synthetic pupil and isolated lesson even if a preview
// accidentally resolves to the production data environment.
export const QA_STUDENT = '6b15252462601b532f25bbd1';
export const QA_LESSON = '6b151e9049bd8e176fb53bb2';
const QA_TOPIC = '6b151e90e37d81c8912552ee';

export function gradeRound(quiz: any, answers: unknown): number | null {
  const bank = quiz?.questions;
  if (!Array.isArray(bank) || bank.length < 1 || bank.length > 100 || !Array.isArray(answers)) return null;
  const roundSize = Number(quiz.quiz_round_size) || 5;
  if (!Number.isSafeInteger(roundSize) || roundSize < 1 ||
      ![Math.min(roundSize, bank.length), bank.length].includes(answers.length)) return null;
  const seen = new Set<number>();
  let correct = 0;
  for (const answer of answers) {
    const question = answer?.question_index;
    const option = answer?.option_index;
    if (!Number.isSafeInteger(question) || question < 0 || question >= bank.length || seen.has(question)) return null;
    const item = bank[question];
    if (!Array.isArray(item?.options) || !Number.isSafeInteger(option) || option < 0 || option >= item.options.length) return null;
    if (!['string', 'number'].includes(typeof item.correct_index) || String(item.correct_index).trim() === '') return null;
    const key = Number(item.correct_index);
    if (!Number.isSafeInteger(key) || key < 0 || key >= item.options.length) return null;
    seen.add(question);
    if (option === key) correct++;
  }
  return Math.round(correct * 100 / answers.length);
}

export async function persistKenaliSifarQA(db: any, studentId: string, input: any, onStage: (stage: string) => void = () => {}) {
  if (studentId !== QA_STUDENT) return { status: 403 } as const;
  if (input?.lesson_id !== QA_LESSON || typeof input?.lesson_version_id !== 'string' ||
      !/^[a-f0-9]{24}$/.test(input.lesson_version_id)) return { status: 404 } as const;
  onStage('read-student-lesson');
  const [student, lesson] = await Promise.all([db.User.get(studentId), db.Lesson.get(QA_LESSON)]);
  if (student?.id !== studentId || student.app_role !== 'student' || student.is_child_account !== true ||
      student.school_year !== 'Tahun 1') return { status: 403 } as const;
  if (lesson?.id !== QA_LESSON || lesson.topic_id !== QA_TOPIC || lesson.content_status !== 'published' ||
      lesson.published_version_id !== input.lesson_version_id) return { status: 404 } as const;
  onStage('read-version');
  const version = await db.LessonVersion.get(lesson.published_version_id);
  if (version?.id !== lesson.published_version_id || version.lesson_id !== lesson.id || version.status !== 'published') {
    return { status: 404 } as const;
  }
  onStage('read-quiz');
  const blocks = await db.LessonBlock.filter({ lesson_version_id: version.id });
  const matches = blocks.filter((b: any) => b.lesson_version_id === version.id &&
    b.status === 'published' && b.block_type === 'KNOWLEDGE_CHECK');
  if (matches.length !== 1) return { status: 422 } as const;
  const rawQuiz = matches[0].payload ?? matches[0].content;
  let quiz;
  try { quiz = typeof rawQuiz === 'string' ? JSON.parse(rawQuiz) : rawQuiz; }
  catch { return { status: 422 } as const; }
  const score = gradeRound(quiz, input.answers);
  if (score === null) return { status: 422 } as const;
  const scope = { student_id: studentId, lesson_id: lesson.id };
  onStage('lookup-progress');
  let existing;
  try {
    existing = await db.LessonProgress.filter(scope);
  } catch (error) {
    const e = error as { status?: number; response?: { status?: number } };
    if ((e?.status ?? e?.response?.status) !== 400) throw error;
    // The legacy attributes schema rejects custom filters. Only after verifying
    // the exact Test-only lesson and synthetic pupil, probe at most two rows.
    // Fail closed if the QA table is not empty or owned entirely by this fixture.
    onStage('lookup-isolated-fixture');
    existing = await db.LessonProgress.list('-created_date', 2, 0);
  }
  if (!Array.isArray(existing) || existing.length > 1 || existing.some((row: any) =>
    row.student_id !== studentId || row.lesson_id !== lesson.id || !row.id)) throw new Error('Unexpected progress rows');
  if (existing[0]?.completion_status === 'completed' && existing[0]?.score === score) return { score } as const;
  const data = { completion_status: 'completed', score, sp_code: '1.2.1', completed_at: new Date().toISOString() };
  onStage('write-progress');
  const row = existing[0]
    ? await db.LessonProgress.update(existing[0].id, data)
    : await db.LessonProgress.create({ ...scope, ...data });
  onStage('verify-write');
  if (!row?.id || row.student_id !== studentId || row.lesson_id !== lesson.id ||
      row.score !== score || row.completion_status !== data.completion_status) throw new Error('Unexpected save result');
  return { score } as const;
}
