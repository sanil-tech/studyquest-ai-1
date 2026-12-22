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
import { susunanRecorded } from "../src/data/kp2027SusunanRecorded.mjs";

const publicSpec = JSON.parse(
  fs.readFileSync(path.resolve("src/data/engine/ikatanNomborPublicSpec.json"), "utf8")
);
const audioPlan = JSON.parse(
  fs.readFileSync(path.resolve("docs/studyquest/ikatan-pilot-b-audio-plan.json"), "utf8")
);
const reusedAudio = {
  [IKATAN_COPY.wrong]: susunanRecorded[IKATAN_COPY.wrong],
  [IKATAN_COPY.bonusInterlude]: susunanRecorded[IKATAN_COPY.bonusInterlude],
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
