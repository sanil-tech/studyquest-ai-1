// tests/learning-engine-pilot-susunan.test.mjs
// Shadow Parity & Security test suite for Learning Engine v1 + Pilot A (Susunan Nombor S315).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  ENGINE_SCHEMA_VERSION,
  validateMissionSpec,
  sanitizeClientMissionSpec,
  assertClientSpecClean,
  computeAudioManifestDigest,
} from "../base44/shared/learningEngineSpec.mjs";
import {
  enginePracticeOperation,
  resolveEngineGrader,
} from "../base44/shared/learningEngineProgress.mjs";
import { susunanKp2027Grader } from "../base44/shared/engineGraders/susunanKp2027Grader.mjs";
import * as R from "../base44/shared/kp2027SusunanRelease.mjs";
import {
  SCOPE,
  mission,
  explore,
  practice,
  review,
  bonus,
  recall,
  finishQuestion,
  finish,
  extra,
  interlude,
  wrong,
  promptRecall,
  partial,
  voiceScripts,
} from "../base44/shared/kp2027SusunanModel.mjs";
import { susunanRecorded } from "../src/data/kp2027SusunanRecorded.mjs";
import { guidedCuba, retrySegments } from "../src/lib/kp2027SusunanVisual.mjs";

const pilotSpec = {
  meta: {
    schemaVersion: ENGINE_SCHEMA_VERSION,
    missionId: "kp2027-susunan-nombor",
    curriculum: "KP2027",
    year: SCOPE.year,
    spCode: SCOPE.sp,
    title: SCOPE.title,
  },
  storyArt: {
    opening: {
      src: "https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/susunan-opening.png",
      alt: "Suku di laluan kebun dengan papan 29, papan kosong dan 31.",
    },
    closing: {
      src: "https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/susunan-closing.png",
      alt: "Laluan kebun selepas papan tanda dilengkapkan.",
    },
  },
  copy: { wrong, partial, promptRecall },
  stops: {
    sapaan: { title: "Kenali misi hari ini", text: mission.greeting },
    misi: { title: "Cari papan tanda yang hilang", text: mission.story, trackValues: [29, null, 31] },
    teroka: explore,
    cuba: [...practice, ...guidedCuba.map((g) => ({ ...g, interactionMode: "guided_demo", demoId: g.demo }))],
    ingat: recall,
    pengukuhan: { core: review, bonus, bonusInterlude: interlude },
    misiAkhir: { title: "Selesaikan papan tanda Suku", question: finishQuestion },
    penutup: { finishText: finish, physicalTransferText: extra, trackValues: [29, 30, 31] },
  },
  requiredAudioTexts: [
    ...voiceScripts().map((s) => s.text),
    ...[...practice, ...review, ...bonus, finishQuestion].map((q) => q.hint),
  ],
};

test("MissionSpec v1 validator passes Pilot A with 65 byte-identical Leda clips and rejects S309 violations", async () => {
  const valid = validateMissionSpec(pilotSpec, {
    audioManifest: susunanRecorded,
    requireAllAudio: true,
  });
  assert.equal(valid.valid, true, valid.errors.join("; "));
  assert.equal(valid.clipCount, 65);

  const digest1 = await computeAudioManifestDigest(susunanRecorded);
  const digest2 = await computeAudioManifestDigest(susunanRecorded);
  assert.match(digest1, /^[a-f0-9]{64}$/);
  assert.equal(digest1, digest2);

  // Reject disallowed external audio host
  const badHost = structuredClone(susunanRecorded);
  const firstKey = Object.keys(badHost)[0];
  badHost[firstKey].url = "https://evil.example.com/clip.mp3";
  const hostRes = validateMissionSpec(pilotSpec, { audioManifest: badHost });
  assert.equal(hostRes.valid, false);
  assert.ok(hostRes.errors.some((e) => e.includes("disallowed")));

  // Reject overlapping / guessed timeline cues
  const badCue = structuredClone(susunanRecorded);
  const cueKey = Object.keys(badCue).find((k) => badCue[k].timeline?.length >= 2);
  badCue[cueKey].timeline[1].from = badCue[cueKey].timeline[0].from;
  const cueRes = validateMissionSpec(pilotSpec, { audioManifest: badCue });
  assert.equal(cueRes.valid, false);
  assert.ok(cueRes.errors.some((e) => e.includes("overlapping")));
});

test("Client spec leak guard and strict Pengukuhan sanitizer enforce answer separation", () => {
  assert.equal(assertClientSpecClean(pilotSpec).clean, true);
  // Raw Susunan interactive spec has 16 answer + 16 reason fields across core(12)+bonus(3)+misiAkhir(1) = 32 leaks;
  // strictPengukuhan flags all 32 unless sanitized.
  const rawStrict = assertClientSpecClean(pilotSpec, { strictPengukuhan: true });
  assert.equal(rawStrict.clean, false);
  assert.equal(rawStrict.leaks.length, 32);

  // sanitizeClientMissionSpec strips all 15 Pengukuhan answers & exclusive reasons while preserving answerLength
  const sanitized = sanitizeClientMissionSpec(pilotSpec, { stripReasons: true });
  assert.equal(assertClientSpecClean(sanitized, { strictPengukuhan: true }).clean, true);
  assert.equal(sanitized.stops.pengukuhan.core[0].answer, undefined);
  assert.equal(sanitized.stops.pengukuhan.core[0].reason, undefined);
  assert.equal(sanitized.stops.pengukuhan.core[0].answerLength, review[0].answer.length);

  const leaked = { ...pilotSpec, stops: { ...pilotSpec.stops, pengukuhan: { core: [{ id: "q1", correct_index: 2 }] } } };
  const check = assertClientSpecClean(leaked);
  assert.equal(check.clean, false);
  assert.deepEqual(check.leaks, ["stops.pengukuhan.core[0].correct_index"]);
});

test("Admin Pilot A preview route is strictly gated inside ProtectedRoute + AdminRoute", () => {
  const appSrc = fs.readFileSync(path.resolve("src/App.jsx"), "utf8");
  const adminRouteSrc = fs.readFileSync(path.resolve("src/components/AdminRoute.jsx"), "utf8");
  const adminBlockMatch = appSrc.match(/<Route element=\{<AdminRoute \/>\}>([\s\S]*?)<\/Route>/);
  assert.ok(adminBlockMatch, "AdminRoute wrapper block must exist in App.jsx");
  assert.ok(
    adminBlockMatch[1].includes('path="/admin/content-studio/engine-pilot/susunan-kp2027"'),
    "Pilot A preview route must live inside <AdminRoute>"
  );
  // Must appear only once in App.jsx (never duplicated in public/student routes)
  assert.equal(appSrc.split("/admin/content-studio/engine-pilot/susunan-kp2027").length - 1, 1);
  // AdminRoute must check authenticated admin privilege from AuthContext, never reading localStorage
  assert.ok(adminRouteSrc.includes("isAuthenticated") && !/localStorage\s*\./.test(adminRouteSrc));
});

test("Pilot A preserves 100% of S315 pedagogical counts and partial-retry cue trimming", () => {
  assert.equal(pilotSpec.stops.teroka.length, 6);
  assert.equal(pilotSpec.stops.cuba.length, 6);
  assert.equal(pilotSpec.stops.cuba.filter((c) => c.interactionMode === "guided_demo").length, 2);
  assert.equal(pilotSpec.stops.ingat.length, 4);
  assert.equal(pilotSpec.stops.pengukuhan.core.length, 12);
  assert.equal(pilotSpec.stops.pengukuhan.bonus.length, 3);
  assert.deepEqual(pilotSpec.stops.misiAkhir.question.answer, [30]);

  const sortQ = review.find((q) => q.kind === "sort");
  const segs = retrySegments(sortQ, susunanRecorded, [sortQ.answer[0]]);
  assert.ok(segs.length >= 2);
  assert.ok(segs.slice(1).every((s) => s.focus !== `option:${sortQ.choices.indexOf(sortQ.answer[0])}`));
});

test("Unified enginePracticeOperation matches Susunan server-authoritative security, atomic reward, and O(1) entity_list budget", async () => {
  const answers = (list) => list.map((q) => ({ answer: [...q.answer], independent: true }));
  const core = answers(review);
  const extraAnswers = answers(bonus);

  const hook = {
    susunan_revision: R.SUSUNAN_MARKER,
    curriculum_edition: "KP2027",
    core_count: 12,
    bonus_count: 3,
  };
  const lesson = {
    id: R.SUSUNAN_LESSON,
    topic_id: R.SUSUNAN_TOPIC,
    published_version_id: R.SUSUNAN_VERSION,
    content_status: "published",
    subject_name: "Matematik",
    sp_code: R.SUSUNAN_SP,
    topic_name: R.SUSUNAN_NAME,
  };
  const version = {
    id: R.SUSUNAN_VERSION,
    lesson_id: R.SUSUNAN_LESSON,
    status: "published",
    year_level: "Tahun 1",
    sp_code: R.SUSUNAN_SP,
  };

  function makeFixture() {
    let seq = 0;
    let filterCalls = 0;
    let failCoin = false;
    const rows = {
      User: [{ id: "pupil-1", is_child_account: true, app_role: "student", school_year: "Tahun 1" }],
      Lesson: [structuredClone(lesson)],
      LessonVersion: [structuredClone(version)],
      LessonBlock: [
        {
          lesson_version_id: R.SUSUNAN_VERSION,
          block_type: "STORY_HOOK",
          status: "published",
          payload: hook,
        },
      ],
      QuestionBank: R.susunanBank("published"),
      LessonProgress: [],
      Wallet: [],
      Progress: [],
      CoinTransaction: [],
    };
    const matches = (r, q) =>
      Object.entries(q).every(([k, v]) => (v === null ? r[k] == null : r[k] === v));
    const db = Object.fromEntries(
      Object.keys(rows).map((k) => [
        k,
        {
          async get(i) {
            return structuredClone(rows[k].find((r) => r.id === i));
          },
          async filter(q) {
            filterCalls++;
            return structuredClone(rows[k].filter((r) => matches(r, q)));
          },
          async create(p) {
            if (failCoin && k === "CoinTransaction") throw new Error("network lost");
            const r = { ...p, id: `rec-${++seq}` };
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
    const grader = resolveEngineGrader(R.SUSUNAN_VERSION, [susunanKp2027Grader]);
    return {
      rows,
      getFilterCalls: () => filterCalls,
      resetFilterCalls: () => {
        filterCalls = 0;
      },
      failCoinTx: () => {
        failCoin = true;
      },
      invoke: (mode, ans, patch = {}) =>
        enginePracticeOperation(
          db,
          "pupil-1",
          {
            mode,
            lesson_version_id: R.SUSUNAN_VERSION,
            ...(ans === undefined ? {} : { answers: ans }),
            ...patch,
          },
          grader
        ),
    };
  }

  // 1. Grader resolution & fail-closed checks
  assert.equal(resolveEngineGrader("unknown-ver", [susunanKp2027Grader]), null);
  const f = makeFixture();
  assert.equal((await f.invoke("bonus", extraAnswers)).status, 409);
  const wrongAns = structuredClone(core);
  wrongAns[0].answer.reverse();
  assert.equal((await f.invoke("complete", wrongAns)).status, 422);

  // 2. Parallel double-submit idempotency + zero mastery/TP claim + O(1) entity_list budget
  f.resetFilterCalls();
  const singleRead = await f.invoke("read");
  assert.equal(singleRead.status, 200);
  assert.ok(f.getFilterCalls() <= 3, `read must stay O(1) <=3 filter calls, got ${f.getFilterCalls()}`);

  const parallelCore = await Promise.all([
    f.invoke("complete", core),
    f.invoke("complete", core),
    f.invoke("complete", core),
  ]);
  assert.deepEqual(
    parallelCore.map((x) => x.body.reward.status),
    ["awarded", "already_completed", "already_completed"]
  );
  assert.equal(f.rows.Wallet[0].balance, 5);
  assert.equal(f.rows.Progress[0].total_xp, 15);
  assert.equal(f.rows.LessonProgress[0].score, undefined);

  // 3. Bonus once-only atomic settlement
  const parallelBonus = await Promise.all([
    f.invoke("bonus", extraAnswers),
    f.invoke("bonus", extraAnswers),
  ]);
  assert.deepEqual(
    parallelBonus.map((x) => x.body.reward.status),
    ["awarded", "already_claimed"]
  );
  assert.equal(f.rows.Wallet[0].balance, 10);
  assert.equal(f.rows.CoinTransaction.length, 2);

  // 4. Unsettled retry does not double-credit
  const f2 = makeFixture();
  f2.failCoinTx();
  assert.equal((await f2.invoke("complete", core)).body.reward.status, "pending_review");
  assert.equal((await f2.invoke("complete", core)).body.reward.status, "pending_review");
  assert.equal(f2.rows.Wallet[0].balance, 5);

  // 5. Eligibility & tamper fail closed
  const f3 = makeFixture();
  f3.rows.User[0].school_year = "Tahun 2";
  assert.equal((await f3.invoke("complete", core)).status, 403);
  f3.rows.User[0].school_year = "Tahun 1";
  f3.rows.LessonBlock[0].payload = { ...hook, susunan_revision: "tampered" };
  assert.equal((await f3.invoke("complete", core)).status, 503);
  assert.equal(f3.rows.CoinTransaction.length, 0);
});
