// tests/learning-engine-pilot-b-ikatan.test.mjs
// Sequence 327 comprehensive contract, build-time zero-key separation, import-graph audit,
// 100% runtime audio coverage, phased pedagogy, split bounds, and server reward fixture tests.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  IKATAN_SCOPE,
  IKATAN_COPY,
  IKATAN_MISSION,
  IKATAN_EXPLORE,
  IKATAN_CUBA,
  IKATAN_INGAT,
  IKATAN_CORE,
  IKATAN_CORE_WITH_FINISH,
  IKATAN_BONUS,
  IKATAN_FINISH_QUESTION,
  validBondPairs,
  ikatanVoiceScripts,
} from "../base44/shared/kp2027IkatanModel.mjs";
import {
  validateMissionSpec,
  assertClientSpecClean,
} from "../base44/shared/learningEngineSpec.mjs";
import {
  enginePracticeOperation,
  resolveEngineGrader,
} from "../base44/shared/learningEngineProgress.mjs";
import {
  IKATAN_DRAFT_LESSON,
  IKATAN_DRAFT_VERSION,
  IKATAN_DRAFT_TOPIC,
  IKATAN_DRAFT_NAME,
  IKATAN_MARKER,
  ikatanCanonicalBank,
  ikatanNomborKp2027Grader,
  checkIkatanSingleAnswer,
} from "../base44/shared/engineGraders/ikatanNomborKp2027Grader.mjs";
import {
  handleEngineAdminPreviewCheck,
  isAuthorizedPreviewAdmin,
} from "../base44/shared/engineAdminPreviewCheck.mjs";
import { susunanRecorded } from "../src/data/kp2027SusunanRecorded.mjs";
import { ikatanRecorded } from "../src/data/kp2027IkatanRecorded.mjs";
import {
  IKATAN_FEEDBACK_AUDIO,
  IKATAN_HINT2_AUDIO,
} from "../base44/shared/engineGraders/ikatanFeedbackAudio.mjs";

const publicSpec = JSON.parse(
  fs.readFileSync(path.resolve("src/data/engine/ikatanNomborPublicSpec.json"), "utf8")
);
const audioPlan = JSON.parse(
  fs.readFileSync(path.resolve("docs/studyquest/ikatan-pilot-b-audio-plan.json"), "utf8")
);
// S328: Reuse ONLY byte-identical Leda clips whose text, context, voice, and tempo match 100%.
const reusedAudio = {
  [IKATAN_COPY.wrong]: susunanRecorded[IKATAN_COPY.wrong],
};

test("P0 Zero-Key: Build-time public JSON has ZERO answer/bond/reason/hint2/resolved/unmasked diagram leaks", () => {
  const valid = validateMissionSpec(publicSpec, { audioManifest: reusedAudio, requireAllAudio: false });
  assert.equal(valid.valid, true, valid.errors.join("; "));
  const clean = assertClientSpecClean(publicSpec, { strictPengukuhan: true });
  assert.equal(clean.clean, true, `Leaks detected: ${clean.leaks.join(", ")}`);

  // Verify every Pengukuhan core, bonus, and Misi Akhir item in public JSON
  const protectedItems = [
    ...publicSpec.stops.pengukuhan.core,
    ...publicSpec.stops.pengukuhan.bonus,
    publicSpec.stops.misiAkhir.question,
  ];
  assert.equal(protectedItems.length, 14);
  for (const q of protectedItems) {
    assert.equal(q.answer, undefined, `answer leaked in ${q.id}`);
    assert.equal(q.bond, undefined, `bond leaked in ${q.id}`);
    assert.equal(q.reason, undefined, `reason leaked in ${q.id}`);
    assert.equal(q.hint2, undefined, `hint2 leaked in ${q.id}`);
    assert.equal(q.answerLength, 1, `answerLength missing in ${q.id}`);
    if (q.diagram) {
      assert.equal(q.diagram.resolvedWhole, undefined);
      assert.equal(q.diagram.resolvedPartA, undefined);
      assert.equal(q.diagram.resolvedPartB, undefined);
      if (q.diagram.unknown === "whole") assert.equal(q.diagram.whole, null);
      if (q.diagram.unknown === "partA") assert.equal(q.diagram.partA, null);
      if (q.diagram.unknown === "partB") assert.equal(q.diagram.partB, null);
    }
  }
});

test("P0 Import Graph: Client spec, engine shell, and AdminEnginePilotIkatan never import canonical model or server grader", () => {
  const checkedFiles = [
    "src/data/engine/ikatanNomborKp2027Spec.mjs",
    "src/pages/AdminEnginePilotIkatan.jsx",
    "src/components/engine/LearningEngineShell.jsx",
    "src/components/engine/InteractionModes.jsx",
    "src/components/engine/EngineWidgetRegistry.jsx",
    "src/components/engine/SukuVoiceEngine.jsx",
  ];
  for (const rel of checkedFiles) {
    const src = fs.readFileSync(path.resolve(rel), "utf8");
    assert.ok(!src.includes("kp2027IkatanModel"), `${rel} must NOT import kp2027IkatanModel`);
    assert.ok(!src.includes("ikatanNomborKp2027Grader"), `${rel} must NOT directly import server grader`);
  }
  // Verify allowMissingClips is strictly disabled in student mode
  const shellSrc = fs.readFileSync(path.resolve("src/components/engine/LearningEngineShell.jsx"), "utf8");
  assert.ok(shellSrc.includes('mode === "preview" && Boolean(allowMissingClips)'));
});

test("P0 Audio Completeness & Phrase Cues: 100% of runtime scripts exist in audio plan (including split_collection success/swap)", () => {
  const planSet = new Set(audioPlan.clips.map((c) => c.text));
  const scripts = ikatanVoiceScripts();
  assert.equal(audioPlan.uniqueClips, scripts.length);
  // Public spec must NOT leak post-answer Pengukuhan feedback/hint2 strings inside requiredAudioTexts
  assert.ok(publicSpec.requiredAudioTexts.length < scripts.length);
  for (const text of publicSpec.requiredAudioTexts) {
    assert.ok(planSet.has(text), `Missing public runtime audio text in plan: "${text}"`);
  }
  for (const s of scripts) {
    assert.ok(planSet.has(s.text), `Missing canonical runtime audio text in plan: "${s.text}"`);
  }
  // Ensure NO Pengukuhan post-answer reason leaks anywhere in publicSpec JSON
  const rawPublicText = JSON.stringify(publicSpec);
  for (const q of [...IKATAN_CORE_WITH_FINISH, ...IKATAN_BONUS]) {
    assert.ok(!rawPublicText.includes(q.reason), `Post-answer reason leaked in publicSpec: ${q.id}`);
    assert.ok(!rawPublicText.includes(q.hint2), `Guided hint2 leaked in publicSpec: ${q.id}`);
  }
  // Verify all 3 split_collection tasks register read, hint, optional swapHint, and static successAudio
  for (const task of IKATAN_CUBA.filter((c) => c.interactionMode === "split_collection")) {
    assert.ok(planSet.has(task.read), `Missing split read: ${task.id}`);
    assert.ok(planSet.has(task.hint), `Missing split hint: ${task.id}`);
    assert.ok(planSet.has(task.successAudio), `Missing split successAudio: ${task.id}`);
    if (task.swapHint) assert.ok(planSet.has(task.swapHint), `Missing split swapHint: ${task.id}`);
  }
  // Verify Teroka phrase-level cue sequences highlight Bekas A and Bekas B separately
  assert.deepEqual(
    IKATAN_EXPLORE[0].frames[0].cueSequence.map((s) => s.focus),
    ["bond:partA", "bond:partB"]
  );
  // Verify Misi has 8-seed supply widget without spoiling 5 & 3
  assert.equal(publicSpec.stops.misi.widgetType, "part_whole_diagram");
  assert.equal(publicSpec.stops.misi.widgetProps.whole, 8);
  assert.equal(publicSpec.stops.misi.widgetProps.unknown, "bothParts");
  assert.equal(publicSpec.stops.misi.widgetProps.partA, null);
  assert.equal(publicSpec.stops.misi.widgetProps.partB, null);
});

test("P1 Pedagogy: Phased missing-part demo (zero spoiler), transfer indicator, all split pairs 0-9 & 12, varied missing directions", () => {
  // ik-teroka-4 frame 1 must NOT spoil answer 5
  const t4f1 = IKATAN_EXPLORE[3].frames[0];
  assert.equal(t4f1.partB, null);
  assert.ok(!/lima|5/.test(t4f1.lead + " " + t4f1.reason), "Teroka 4 frame 1 must not spoil missing part 5");
  assert.deepEqual(IKATAN_EXPLORE[3].frames[1].countingSteps, { from: 4, steps: [5, 6, 7, 8, 9] });
  assert.equal(IKATAN_EXPLORE[3].frames[2].partB, 5);

  // ik-teroka-2 frame 2 has explicit seed transfer conservation indicator
  assert.equal(IKATAN_EXPLORE[1].frames[1].transferIndicator.count, 1);

  // Validate new_unordered_pair rules for ik-c1 (total 6, initial 4&2) and ik-c3 (total 12, initial 6&6, maxPart 9)
  const isAcceptedUnordered = (task, a) => {
    const b = task.total - a;
    if (a < 0 || a > 9 || b < 0 || b > 9) return false;
    const initB = task.total - task.initialA;
    return !((a === task.initialA && b === initB) || (a === initB && b === task.initialA));
  };
  const c1Valid = validBondPairs(6).filter(([a]) => isAcceptedUnordered(IKATAN_CUBA[0], a));
  assert.deepEqual(c1Valid, [[0, 6], [1, 5], [3, 3], [5, 1], [6, 0]]); // 4&2 and swap 2&4 excluded!
  const c3Valid = validBondPairs(12).filter(([a]) => isAcceptedUnordered(IKATAN_CUBA[2], a));
  assert.deepEqual(c3Valid, [[3, 9], [4, 8], [5, 7], [7, 5], [8, 4], [9, 3]]); // all within 0-9, 6&6 excluded!

  // Varied missing directions in Core (whole, partA, partB) + alternative pair concept
  const unknowns = new Set(IKATAN_CORE.map((q) => q.diagram.unknown));
  assert.ok(unknowns.has("whole") && unknowns.has("partA") && unknowns.has("partB"));
  assert.ok(IKATAN_CORE.some((q) => q.skill === "pasangan_alternatif_sama_jumlah"));
  // Balanced answer indices across 10 core items
  const pos = [0, 0, 0];
  for (const q of IKATAN_CORE) {
    assert.ok(!/[+=]/.test(q.title + " " + q.reason));
    pos[q.choices.findIndex((c) => c.value === q.answer[0])]++;
  }
  assert.ok(pos.every((c) => c >= 3));
});

test("P0/P1 Server Grading: per-mode whitelist, strict scalar choice_value, staged hints, Misi Akhir in core settlement, atomic reward", async () => {
  const coreWithFinishAnswers = IKATAN_CORE_WITH_FINISH.map((q) => ({ answer: [...q.answer], independent: true }));
  const bonusAnswers = IKATAN_BONUS.map((q) => ({ answer: [...q.answer], independent: true }));
  const hook = {
    ikatan_revision: IKATAN_MARKER,
    curriculum_edition: "KP2027",
    core_count: IKATAN_CORE_WITH_FINISH.length, // 11 (10 Pengukuhan + 1 Misi Akhir)
    bonus_count: IKATAN_BONUS.length,
  };
  const lesson = {
    id: IKATAN_DRAFT_LESSON,
    topic_id: IKATAN_DRAFT_TOPIC,
    published_version_id: IKATAN_DRAFT_VERSION,
    content_status: "published",
    subject_name: "Matematik",
    sp_code: IKATAN_SCOPE.sp,
    topic_name: IKATAN_DRAFT_NAME,
  };
  const version = {
    id: IKATAN_DRAFT_VERSION,
    lesson_id: IKATAN_DRAFT_LESSON,
    status: "published",
    year_level: "Tahun 1",
    sp_code: IKATAN_SCOPE.sp,
  };

  function makeFixture() {
    let seq = 0;
    let failCoin = false;
    const rows = {
      User: [{ id: "qa-pupil-ik", is_child_account: true, app_role: "student", school_year: "Tahun 1" }],
      Lesson: [structuredClone(lesson)],
      LessonVersion: [structuredClone(version)],
      LessonBlock: [{ lesson_version_id: IKATAN_DRAFT_VERSION, block_type: "STORY_HOOK", status: "published", payload: hook }],
      QuestionBank: ikatanCanonicalBank("published"),
      LessonProgress: [],
      Wallet: [],
      Progress: [],
      CoinTransaction: [],
    };
    const matches = (r, q) => Object.entries(q).every(([k, v]) => (v === null ? r[k] == null : r[k] === v));
    const db = Object.fromEntries(
      Object.keys(rows).map((k) => [
        k,
        {
          async get(i) { return structuredClone(rows[k].find((r) => r.id === i)); },
          async filter(q) { return structuredClone(rows[k].filter((r) => matches(r, q))); },
          async create(p) {
            if (failCoin && k === "CoinTransaction") throw new Error("tx dropped");
            const r = { ...p, id: `ik-rec-${++seq}` };
            rows[k].push(r);
            return structuredClone(r);
          },
          async update(i, p) {
            const r = rows[k].find((x) => x.id === i);
            Object.assign(r, p);
            return structuredClone(r);
          },
          async updateMany(q, p) {
            const rs = rows[k].filter((r) => matches(r, q));
            for (const r of rs) {
              Object.assign(r, p.$set || {});
              for (const [fk, fv] of Object.entries(p.$inc || {})) r[fk] = (r[fk] || 0) + fv;
            }
            return { success: true, updated: rs.length };
          },
        },
      ])
    );
    const grader = resolveEngineGrader(IKATAN_DRAFT_VERSION, [ikatanNomborKp2027Grader]);
    return {
      rows,
      failCoinTx: () => { failCoin = true; },
      invoke: (payload) =>
        enginePracticeOperation(db, "qa-pupil-ik", { lesson_version_id: IKATAN_DRAFT_VERSION, ...payload }, grader),
    };
  }

  const f = makeFixture();
  // 1. Reject array choice_value and cross-mode keys (strict scalar + per-mode whitelist)
  assert.equal((await f.invoke({ mode: "check", question_id: "ik-k1", choice_value: [7] })).status, 400);
  assert.equal((await f.invoke({ mode: "read", question_id: "ik-k1" })).status, 400);
  assert.equal((await f.invoke({ mode: "complete", answers: coreWithFinishAnswers, question_id: "ik-k1" })).status, 400);
  assert.equal(checkIkatanSingleAnswer("ik-k1", [7]).valid, false);

  // 2. Staged server check: attempt 1 wrong -> hint1 (no helperDiagram), attempt 2 wrong -> hint2 + unsolved helperDiagram, right -> reason + resolvedDiagram
  const w1 = await f.invoke({ mode: "check", question_id: "ik-k7", choice_value: 12, attempt: 1 });
  assert.equal(w1.status, 200);
  assert.equal(w1.body.correct, false);
  assert.equal(w1.body.reason, null);
  assert.equal(w1.body.helperDiagram, null);

  const w2 = await f.invoke({ mode: "check", question_id: "ik-k7", choice_value: 14, attempt: 2 });
  assert.equal(w2.status, 200);
  assert.equal(w2.body.correct, false);
  assert.equal(w2.body.helperDiagram.whole, null); // unsolved!
  assert.equal(w2.body.helperDiagram.showTenFrame, true);

  const okCheck = await f.invoke({ mode: "check", question_id: "ik-k7", choice_value: 13, attempt: 3 });
  assert.equal(okCheck.status, 200);
  assert.equal(okCheck.body.correct, true);
  assert.equal(okCheck.body.resolvedDiagram.whole, 13);
  assert.match(okCheck.body.reason, /tiga belas/);

  // 3. Misi Akhir required in core (10 answers without Misi Akhir rejected with 422!)
  assert.equal((await f.invoke({ mode: "complete", answers: coreWithFinishAnswers.slice(0, 10) })).status, 422);
  assert.equal((await f.invoke({ mode: "bonus", answers: bonusAnswers })).status, 409);

  // 4. Parallel core (11 items incl. Misi Akhir) settles once (15 XP, 5 coins, 0 TP)
  const coreReplies = await Promise.all([
    f.invoke({ mode: "complete", answers: coreWithFinishAnswers }),
    f.invoke({ mode: "complete", answers: coreWithFinishAnswers }),
  ]);
  assert.deepEqual(coreReplies.map((r) => r.body.reward.status), ["awarded", "already_completed"]);
  assert.equal(f.rows.Wallet[0].balance, 5);
  assert.equal(f.rows.Progress[0].total_xp, 15);
  assert.equal(f.rows.LessonProgress[0].score, undefined);

  // 5. Bonus once-only after core (+5 coins => 10)
  const bonusReplies = await Promise.all([
    f.invoke({ mode: "bonus", answers: bonusAnswers }),
    f.invoke({ mode: "bonus", answers: bonusAnswers }),
  ]);
  assert.deepEqual(bonusReplies.map((r) => r.body.reward.status), ["awarded", "already_claimed"]);
  assert.equal(f.rows.Wallet[0].balance, 10);

  // 6. Unsettled retry + tamper fail-closed
  const f2 = makeFixture();
  f2.failCoinTx();
  assert.equal((await f2.invoke({ mode: "complete", answers: coreWithFinishAnswers })).body.reward.status, "pending_review");
  assert.equal((await f2.invoke({ mode: "complete", answers: coreWithFinishAnswers })).body.reward.status, "pending_review");
  assert.equal(f2.rows.Wallet[0].balance, 5);

  const f3 = makeFixture();
  f3.rows.QuestionBank[0].correct_answer = "99";
  assert.equal((await f3.invoke({ mode: "complete", answers: coreWithFinishAnswers })).status, 503);
  assert.equal(f3.rows.CoinTransaction.length, 0);
});

test("P0 S328 Server-Authoritative Admin Preview Check: auth/role enforcement, zero DB mutations, fail-closed", () => {
  const graders = [ikatanNomborKp2027Grader];
  const validInput = { mission_id: "kp2027-ikatan-nombor", question_id: "ik-k7", choice_value: 13, attempt: 1 };

  // Unauthenticated -> 401
  assert.equal(handleEngineAdminPreviewCheck({ user: null, input: validInput, graders }).status, 401);
  assert.equal(handleEngineAdminPreviewCheck({ user: {}, input: validInput, graders }).status, 401);

  // Non-admin / student / parent / teacher / self-assigned custom flags / conflicting roles -> 403
  const forbiddenUsers = [
    { id: "u-stu", role: "user", app_role: "student", is_child_account: true },
    { id: "u-stu-spoof", role: "user", app_role: "student", is_child_account: true, is_admin: true },
    { id: "u-par", app_role: "parent", role: "user" },
    { id: "u-tch", app_role: "teacher", role: "user" },
    { id: "u-self-approle", role: "user", app_role: "admin", status: "active" },
    { id: "u-self-flag", role: "user", is_admin: true, status: "active" },
    { id: "u-conflict-stu", role: "admin", app_role: "student", status: "active" },
    { id: "u-conflict-par", role: "admin", app_role: "parent", status: "active" },
    { id: "u-conflict-tch", role: "admin", app_role: "teacher", status: "active" },
    { id: "u-conflict-flag", role: "admin", is_admin: false, status: "active" },
    { id: "u-child-admin", role: "admin", is_child_account: true, status: "active" },
    { id: "u-adm-locked", role: "admin", account_locked: true },
    { id: "u-adm-off", role: "admin", status: "disabled" },
  ];
  for (const u of forbiddenUsers) {
    assert.equal(isAuthorizedPreviewAdmin(u), false, `Must reject ${u.id}`);
    assert.equal(handleEngineAdminPreviewCheck({ user: u, input: validInput, graders }).status, 403);
  }

  // Authorized platform admin checks (built-in role === "admin" with no conflicting app_role)
  const admin = { id: "qa-admin-1", role: "admin", status: "active" };
  const adminWithMatchingAppRole = { id: "qa-admin-2", role: "admin", app_role: "admin", status: "active" };
  assert.equal(isAuthorizedPreviewAdmin(admin), true);
  assert.equal(isAuthorizedPreviewAdmin(adminWithMatchingAppRole), true);

  // Strict key whitelist & scalar choice validation
  assert.equal(
    handleEngineAdminPreviewCheck({ user: admin, input: { ...validInput, extra: 1 }, graders }).status,
    400
  );
  assert.equal(
    handleEngineAdminPreviewCheck({ user: admin, input: { ...validInput, choice_value: [13] }, graders }).status,
    400
  );
  assert.equal(
    handleEngineAdminPreviewCheck({ user: admin, input: { ...validInput, mission_id: "unknown" }, graders }).status,
    404
  );

  // Attempt 1 wrong -> hint1, no helperDiagram, no reason, mutated=false
  const w1 = handleEngineAdminPreviewCheck({
    user: admin,
    input: { mission_id: "kp2027-ikatan-nombor", question_id: "ik-k7", choice_value: 12, attempt: 1 },
    graders,
  });
  assert.equal(w1.status, 200);
  assert.equal(w1.body.preview_only, true);
  assert.equal(w1.body.mutated, false);
  assert.equal(w1.body.correct, false);
  assert.equal(w1.body.reason, null);
  assert.equal(w1.body.helperDiagram, null);

  // Attempt 2 wrong -> hint2 + unsolved helperDiagram
  const w2 = handleEngineAdminPreviewCheck({
    user: admin,
    input: { mission_id: "kp2027-ikatan-nombor", question_id: "ik-k7", choice_value: 14, attempt: 2 },
    graders,
  });
  assert.equal(w2.status, 200);
  assert.equal(w2.body.correct, false);
  assert.equal(w2.body.helperDiagram.whole, null);
  assert.equal(w2.body.helperDiagram.showTenFrame, true);

  // Correct answer -> reason + resolvedDiagram
  const right = handleEngineAdminPreviewCheck({ user: admin, input: validInput, graders });
  assert.equal(right.status, 200);
  assert.equal(right.body.preview_only, true);
  assert.equal(right.body.mutated, false);
  assert.equal(right.body.correct, true);
  assert.equal(right.body.resolvedDiagram.whole, 13);
  assert.match(right.body.reason, /tiga belas/);

  // Architectural zero-DB-mutation check on Deno entry.ts & hosted call on AdminEnginePilotIkatan.jsx
  const entrySrc = fs.readFileSync(path.resolve("base44/functions/engineAdminPreviewCheck/entry.ts"), "utf8");
  assert.ok(entrySrc.includes("base44.auth.me()"), "entry.ts must verify caller via base44.auth.me()");
  assert.ok(!entrySrc.includes("asServiceRole"), "preview endpoint must NEVER touch asServiceRole");
  assert.ok(!entrySrc.includes(".entities"), "preview endpoint must NEVER touch entities");
  assert.ok(!entrySrc.includes("../"), "Deno entry.ts must not use parent-directory relative imports");

  // Exact parity between base44/shared/ and self-contained Deno function bundle copies (.js)
  assert.equal(
    fs.readFileSync(path.resolve("base44/functions/engineAdminPreviewCheck/engineAdminPreviewCheck.js"), "utf8"),
    fs.readFileSync(path.resolve("base44/shared/engineAdminPreviewCheck.mjs"), "utf8")
  );
  assert.equal(
    fs.readFileSync(path.resolve("base44/functions/engineAdminPreviewCheck/kp2027IkatanModel.js"), "utf8"),
    fs.readFileSync(path.resolve("base44/shared/kp2027IkatanModel.mjs"), "utf8")
  );

  const pageSrc = fs.readFileSync(path.resolve("src/pages/AdminEnginePilotIkatan.jsx"), "utf8");
  assert.ok(pageSrc.includes('base44.functions.invoke("engineAdminPreviewCheck"'));
  assert.ok(pageSrc.includes("Draf QA · Audio S329C Lengkap"));
  assert.ok(pageSrc.includes("allowMissingClips={false}"), "QA preview must run strict allowMissingClips={false}");
  assert.ok(pageSrc.includes("hintAudio: data.hintAudio ?? null"));
  assert.ok(pageSrc.includes("Tiada ganjaran"));
});

test("S329C Complete 137/137 Recorded Leda Audio Gate: 109 public + 14 feedback + 14 hint2, zero leaks, <= 32.46 cap", () => {
  // 1. All 95 public requiredAudioTexts + 14 hint1 = 109 verified Leda clips pass requireAllAudio: true
  const res = validateMissionSpec(publicSpec, { audioManifest: ikatanRecorded, requireAllAudio: true });
  assert.equal(res.valid, true, res.errors.join("; "));
  assert.equal(Object.keys(ikatanRecorded).length, 109);

  // 2. Zero post-answer reasons OR server-only hint2 texts leaked into client recorded manifest
  for (const q of [...IKATAN_CORE_WITH_FINISH, ...IKATAN_BONUS]) {
    assert.equal(ikatanRecorded[q.reason], undefined, `Post-answer reason must NOT be in client manifest: ${q.id}`);
    assert.equal(ikatanRecorded[q.hint2], undefined, `Server-only hint2 must NOT be in client manifest: ${q.id}`);
    assert.ok(IKATAN_FEEDBACK_AUDIO[q.id]?.url, `Server-only feedback audio missing for ${q.id}`);
    assert.ok(IKATAN_HINT2_AUDIO[q.id]?.url, `Server-only hint2 audio missing for ${q.id}`);
  }
  assert.equal(Object.keys(IKATAN_FEEDBACK_AUDIO).length, 14);
  assert.equal(Object.keys(IKATAN_HINT2_AUDIO).length, 14);

  // 3. Strict 137/137 completeness check helper (must FAIL if even 1 hint2/feedback/public clip is missing!)
  const checkComplete137 = (pubMap, fbMap, h2Map) => {
    const missing = [];
    for (const s of ikatanVoiceScripts()) {
      const clip =
        s.group === "pengukuhan-feedback"
          ? fbMap[s.id.replace(/-ok$/, "")]
          : s.group === "pengukuhan-hint" && s.id.endsWith("-h2")
            ? h2Map[s.id.replace(/-h2$/, "")]
            : pubMap[s.text];
      if (!clip?.url || !/^[a-f0-9]{64}$/.test(String(clip.sha256 || "")) || !(clip.seconds > 0)) {
        missing.push(s.id);
      }
    }
    return missing;
  };
  assert.deepEqual(checkComplete137(ikatanRecorded, IKATAN_FEEDBACK_AUDIO, IKATAN_HINT2_AUDIO), []);
  // Negative test: missing even 1 hint2 clip (e.g., 136/137 or 123/137) MUST fail completeness gate!
  const incompleteH2 = { ...IKATAN_HINT2_AUDIO };
  delete incompleteH2["ik-k7"];
  assert.deepEqual(checkComplete137(ikatanRecorded, IKATAN_FEEDBACK_AUDIO, incompleteH2), ["ik-k7-h2"]);

  // 4. Server check returns hintAudio ONLY on wrong attempt >= 2, and reasonAudio ONLY on correct
  const w1 = checkIkatanSingleAnswer("ik-k7", 12, 1);
  assert.equal(w1.correct, false);
  assert.equal(w1.reasonAudio, null);
  assert.equal(w1.hintAudio, null);
  const w2 = checkIkatanSingleAnswer("ik-k7", 14, 2);
  assert.equal(w2.correct, false);
  assert.equal(w2.reasonAudio, null);
  assert.ok(w2.hintAudio?.url?.startsWith("https://media.base44.com/files/public/6b2a36c57f3e8627a3520ab5/"));
  const right = checkIkatanSingleAnswer("ik-k7", 13, 3);
  assert.equal(right.correct, true);
  assert.equal(right.hintAudio, null);
  assert.ok(right.reasonAudio?.url?.startsWith("https://media.base44.com/files/public/6b2a36c57f3e8627a3520ab5/"));

  // 5. Exact parity of synced server feedback+hint2 audio file inside Deno function folder
  assert.equal(
    fs.readFileSync(path.resolve("base44/functions/engineAdminPreviewCheck/ikatanFeedbackAudio.js"), "utf8"),
    fs.readFileSync(path.resolve("base44/shared/engineGraders/ikatanFeedbackAudio.mjs"), "utf8")
  );

  // 6. Verification JSON confirms 137/137 complete, cumulative cost <= 32.46, 0 held, 0 waveform outliers
  const verif = JSON.parse(
    fs.readFileSync(path.resolve("docs/studyquest/ikatan-s329c-audio-verification.json"), "utf8")
  );
  assert.ok(verif.cumulativeSpentCredits <= 32.46, `Budget cap exceeded: ${verif.cumulativeSpentCredits}`);
  assert.equal(verif.recordedTotal, 137);
  assert.equal(verif.missingCount, 0);
  assert.equal(verif.heldDueToBudgetCapClips, 0);
  assert.equal(verif.waveformOutliers, 0);
});

test("P1 S328 Paired Story Art, Stepped 4->9 Counting-On Cues & Year-1 BM Script Hygiene", () => {
  // 1. Distinct paired opening/closing art files exist and are wired separately
  const loaderSrc = fs.readFileSync(path.resolve("src/data/engine/ikatanNomborKp2027Spec.mjs"), "utf8");
  assert.ok(loaderSrc.includes("ikatan-kebun-pembukaan.webp"));
  assert.ok(loaderSrc.includes("ikatan-kebun-penutup.webp"));
  assert.ok(!loaderSrc.includes("kedudukan-kebun-pintu.webp"));
  assert.ok(fs.existsSync(path.resolve("src/assets/images/ikatan-kebun-pembukaan.webp")));
  assert.ok(fs.existsSync(path.resolve("src/assets/images/ikatan-kebun-penutup.webp")));
  assert.ok(!/5|lima|3|tiga/i.test(publicSpec.storyArt.opening.alt), "Opening alt text must not spoil 5 & 3");
  assert.match(publicSpec.storyArt.closing.alt, /lima.*tiga/i);

  // 2. ik-teroka-4 Frame 2 has explicit per-step phrase cues (4 is start, steps 1..5 highlight 5..9 individually)
  const t4f2 = IKATAN_EXPLORE[3].frames[1];
  assert.deepEqual(
    t4f2.cueSequence.map((s) => s.focus),
    ["step:start", "step:1", "step:2", "step:3", "step:4", "step:5", "bond:partB"]
  );
  assert.match(t4f2.cueSequence[0].text, /titik mula/i);

  // 3. Year-1 friendly BM: zero confusing division terminology ("membahagi", "pembahagian", "bahagikan")
  const allRuntimeTexts = [
    ...ikatanVoiceScripts().map((s) => s.text),
    JSON.stringify(publicSpec),
  ].join("\n");
  assert.ok(
    !/membahagi|pembahagian|bahagikan/i.test(allRuntimeTexts),
    "Year-1 Ikatan Nombor scripts/UI must avoid division wording (membahagi/pembahagian/bahagikan)"
  );

  // 4. Updated bonus interlude reflects Misi Akhir already completed and matches button labels
  assert.ok(!/kembali selesaikan misi/i.test(IKATAN_COPY.bonusInterlude));
  assert.match(IKATAN_COPY.bonusInterlude, /Misi utama sudah selesai/i);
  assert.match(IKATAN_COPY.bonusInterlude, /tamatkan misi hari ini/i);
  assert.equal(publicSpec.stops.pengukuhan.bonusChooseLabel, "Cuba tiga soalan bonus");
  assert.equal(publicSpec.stops.pengukuhan.bonusSkipLabel, "Tamatkan misi hari ini");

  // 5. Only genuine byte-identical match (IKATAN_COPY.wrong) is reused; bonusInterlude is new
  assert.equal(audioPlan.reusedClips, 1);
  const bonusClip = audioPlan.clips.find((c) => c.id === "ik-interlude");
  assert.equal(bonusClip.status, "awaiting-owner-approval");
});


test("S329D: recall compares two conserved arrangements, Cuba guides without revealing a new pair, final uses masked diagram", () => {
  const [first, second] = publicSpec.stops.ingat[0].comparisonModels;
  assert.deepEqual([first.partA, first.partB], [4, 2]);
  assert.deepEqual([second.partA, second.partB], [3, 3]);
  for (const m of [first, second]) assert.equal(m.partA + m.partB, m.whole);
  assert.deepEqual(publicSpec.stops.cuba[0].visualSteps, IKATAN_CUBA[0].visualSteps);
  assert.ok(publicSpec.stops.cuba[0].read.includes("selain empat dan dua"));
  assert.equal(publicSpec.stops.misiAkhir.showOpeningArt, false);
  assert.equal(publicSpec.stops.misiAkhir.question.diagram.partB, null);
});
