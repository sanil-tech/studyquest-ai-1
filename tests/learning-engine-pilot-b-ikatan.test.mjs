// tests/learning-engine-pilot-b-ikatan.test.mjs
// Contract, pedagogical math invariant, strict zero-key client separation, admin route,
// and server-authoritative reward fixture tests for Pilot B (Ikatan Nombor KP2027 · SP 1.2.1).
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
  IKATAN_BONUS,
  IKATAN_FINISH_QUESTION,
  validBondPairs,
  ikatanVoiceScripts,
} from "../base44/shared/kp2027IkatanModel.mjs";
import {
  validateMissionSpec,
  sanitizeClientMissionSpec,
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

const reusedAudio = {
  [IKATAN_COPY.wrong]: susunanRecorded[IKATAN_COPY.wrong],
  [IKATAN_COPY.bonusInterlude]: susunanRecorded[IKATAN_COPY.bonusInterlude],
};

const rawSpec = {
  meta: {
    schemaVersion: "1.0",
    missionId: "kp2027-ikatan-nombor",
    curriculum: "KP2027",
    year: IKATAN_SCOPE.year,
    spCode: IKATAN_SCOPE.sp,
    title: IKATAN_SCOPE.title,
  },
  storyArt: {
    opening: { src: "https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/opening.webp", alt: "Pembuka kebun" },
    closing: { src: "https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/closing.webp", alt: "Penutup kebun" },
  },
  copy: { wrong: IKATAN_COPY.wrong, partial: IKATAN_COPY.partial, promptRecall: IKATAN_COPY.promptRecall },
  stops: {
    sapaan: { title: "Kenali misi hari ini", text: IKATAN_MISSION.greeting },
    misi: { title: "Bahagikan 8 benih Suku", text: IKATAN_MISSION.story },
    teroka: IKATAN_EXPLORE,
    cuba: IKATAN_CUBA,
    ingat: IKATAN_INGAT,
    pengukuhan: { core: IKATAN_CORE, bonus: IKATAN_BONUS, bonusInterlude: IKATAN_COPY.bonusInterlude },
    misiAkhir: { title: "Lengkapkan dua bekas Suku", question: IKATAN_FINISH_QUESTION },
    penutup: { finishText: IKATAN_MISSION.finish, physicalTransferText: IKATAN_MISSION.transfer },
  },
  requiredAudioTexts: [IKATAN_COPY.wrong, IKATAN_COPY.bonusInterlude],
};

test("SP 1.2.1 math invariants: parts 0-9, wholes 1-18, zero pairs, conservation, no formal +/-/= equations", () => {
  assert.equal(IKATAN_SCOPE.sk, "1.2");
  assert.equal(IKATAN_SCOPE.sp, "1.2.1");
  assert.equal(validBondPairs(1).length, 2); // [0,1],[1,0]
  assert.equal(validBondPairs(18).length, 1); // [9,9]
  assert.throws(() => validBondPairs(0));
  assert.throws(() => validBondPairs(19));

  // Verify every Teroka frame obeys 0<=partA,partB<=9, 1<=whole<=18, partA+partB===whole
  for (const d of IKATAN_EXPLORE) {
    for (const f of d.frames) {
      assert.ok(f.partA >= 0 && f.partA <= 9 && f.partB >= 0 && f.partB <= 9, d.id);
      assert.ok(f.whole >= 1 && f.whole <= 18, d.id);
      assert.equal(f.partA + f.partB, f.whole, d.id);
      assert.ok(!/[+=]/.test(f.lead) && !/[+=]/.test(f.reason), `No formal +/= in SP 1.2.1: ${d.id}`);
    }
  }

  // Verify all Pengukuhan core (10) + bonus (3) + finish (1) have unique IDs, valid bonds, unique choices, balanced answer indices
  const allMcq = [...IKATAN_CORE, ...IKATAN_BONUS, IKATAN_FINISH_QUESTION];
  assert.equal(new Set(allMcq.map((q) => q.id)).size, allMcq.length);
  const posCounts = [0, 0, 0];
  for (const q of allMcq) {
    assert.ok(q.bond.partA >= 0 && q.bond.partA <= 9 && q.bond.partB >= 0 && q.bond.partB <= 9, q.id);
    assert.ok(q.bond.whole >= 1 && q.bond.whole <= 18, q.id);
    assert.equal(q.bond.partA + q.bond.partB, q.bond.whole, q.id);
    assert.equal(new Set(q.choices.map((c) => c.value)).size, q.choices.length, q.id);
    const matches = q.choices.filter((c) => c.value === q.answer[0]);
    assert.equal(matches.length, 1, `Strictly one valid choice required: ${q.id}`);
    assert.ok(!/[+=]/.test(q.title) && !/[+=]/.test(q.reason), `No formal +/= in ${q.id}`);
    if (IKATAN_CORE.includes(q)) {
      const idx = q.choices.findIndex((c) => c.value === q.answer[0]);
      posCounts[idx]++;
    }
  }
  // Varied answer positions across all 3 slots (0, 1, 2)
  assert.ok(posCounts.every((c) => c >= 3), `Balanced answer positions expected, got ${JSON.stringify(posCounts)}`);

  // Concept matrix coverage check (zero pair, equal pair, conservation, crossing 10, max 18, application)
  const skills = new Set(IKATAN_CORE.map((q) => q.skill));
  for (const required of ["pasangan_sifar", "pasangan_sama", "jumlah_kekal", "cari_jumlah_melebihi_10", "pasangan_maksimum", "aplikasi_kebun"]) {
    assert.ok(skills.has(required), `Missing concept coverage: ${required}`);
  }
});

test("Client spec has ZERO Pengukuhan answer keys or exclusive reasons (strictPengukuhan)", () => {
  const sanitized = sanitizeClientMissionSpec(rawSpec, { stripReasons: true });
  const specCheck = validateMissionSpec(sanitized, { audioManifest: reusedAudio, requireAllAudio: true });
  assert.equal(specCheck.valid, true, specCheck.errors.join("; "));
  const leakCheck = assertClientSpecClean(sanitized, { strictPengukuhan: true });
  assert.equal(leakCheck.clean, true, `Leaks found: ${leakCheck.leaks.join(", ")}`);
  for (const q of [...sanitized.stops.pengukuhan.core, ...sanitized.stops.pengukuhan.bonus]) {
    assert.equal(q.answer, undefined);
    assert.equal(q.reason, undefined);
    assert.equal(q.answerLength, 1);
  }
});

test("Audio script inventory & AdminRoute gating", () => {
  const scripts = ikatanVoiceScripts();
  assert.ok(scripts.length >= 60);
  assert.equal(new Set(scripts.map((s) => s.id)).size, scripts.length);
  // Both reused Leda clips exist in susunanRecorded with verified SHA-256
  assert.match(reusedAudio[IKATAN_COPY.wrong].sha256, /^[a-f0-9]{64}$/);
  assert.match(reusedAudio[IKATAN_COPY.bonusInterlude].sha256, /^[a-f0-9]{64}$/);

  const appSrc = fs.readFileSync(path.resolve("src/App.jsx"), "utf8");
  const adminBlock = appSrc.match(/<Route element=\{<AdminRoute \/>\}>([\s\S]*?)<\/Route>/);
  assert.ok(adminBlock && adminBlock[1].includes('path="/admin/content-studio/engine-pilot/ikatan-kp2027"'));
  assert.equal(appSrc.split("/admin/content-studio/engine-pilot/ikatan-kp2027").length - 1, 1);
});

test("Server-authoritative check, completion, atomic reward fixture, skip-bonus, and fail-closed security", async () => {
  const coreAnswers = IKATAN_CORE.map((q) => ({ answer: [...q.answer], independent: true }));
  const bonusAnswers = IKATAN_BONUS.map((q) => ({ answer: [...q.answer], independent: true }));
  const hook = {
    ikatan_revision: IKATAN_MARKER,
    curriculum_edition: "KP2027",
    core_count: IKATAN_CORE.length,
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

  // 1. Server-side mode: "check" returns reason ONLY on correct answer
  const f = makeFixture();
  const wrongCheck = await f.invoke({ mode: "check", question_id: "ik-k1", choice_value: 6 });
  assert.equal(wrongCheck.status, 200);
  assert.equal(wrongCheck.body.correct, false);
  assert.equal(wrongCheck.body.reason, null);

  const rightCheck = await f.invoke({ mode: "check", question_id: "ik-k1", choice_value: 7 });
  assert.equal(rightCheck.status, 200);
  assert.equal(rightCheck.body.correct, true);
  assert.match(rightCheck.body.reason, /3 dan 4 membentuk 7/);
  assert.equal(checkIkatanSingleAnswer("non-existent", 1).valid, false);

  // 2. Bonus before core rejected (409), wrong core rejected (422)
  assert.equal((await f.invoke({ mode: "bonus", answers: bonusAnswers })).status, 409);
  const badCore = structuredClone(coreAnswers);
  badCore[0].answer = [6];
  assert.equal((await f.invoke({ mode: "complete", answers: badCore })).status, 422);

  // 3. Parallel core completion awards once (15 XP, 5 coins, zero TP/score)
  const coreReplies = await Promise.all([
    f.invoke({ mode: "complete", answers: coreAnswers }),
    f.invoke({ mode: "complete", answers: coreAnswers }),
  ]);
  assert.deepEqual(coreReplies.map((r) => r.body.reward.status), ["awarded", "already_completed"]);
  assert.equal(f.rows.Wallet[0].balance, 5);
  assert.equal(f.rows.Progress[0].total_xp, 15);
  assert.equal(f.rows.LessonProgress[0].score, undefined);

  // 4. Bonus once-only after core (+5 coins => total 10)
  const bonusReplies = await Promise.all([
    f.invoke({ mode: "bonus", answers: bonusAnswers }),
    f.invoke({ mode: "bonus", answers: bonusAnswers }),
  ]);
  assert.deepEqual(bonusReplies.map((r) => r.body.reward.status), ["awarded", "already_claimed"]);
  assert.equal(f.rows.Wallet[0].balance, 10);
  assert.equal(f.rows.CoinTransaction.length, 2);

  // 5. Unsettled failure retryable without double-credit + tamper fail closed
  const f2 = makeFixture();
  f2.failCoinTx();
  assert.equal((await f2.invoke({ mode: "complete", answers: coreAnswers })).body.reward.status, "pending_review");
  assert.equal((await f2.invoke({ mode: "complete", answers: coreAnswers })).body.reward.status, "pending_review");
  assert.equal(f2.rows.Wallet[0].balance, 5);

  const f3 = makeFixture();
  f3.rows.QuestionBank[0].correct_answer = "99";
  assert.equal((await f3.invoke({ mode: "complete", answers: coreAnswers })).status, 503);
  assert.equal(f3.rows.CoinTransaction.length, 0);
});
