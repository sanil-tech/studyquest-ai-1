#!/usr/bin/env node
// scripts/check-learning-engine-spec.mjs
// Preflight gate for Learning Engine v1 specs (Pilot A Susunan + Pilot B Ikatan).
import {
  validateMissionSpec,
  sanitizeClientMissionSpec,
  assertClientSpecClean,
  computeAudioManifestDigest,
} from "../base44/shared/learningEngineSpec.mjs";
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
} from "../base44/shared/kp2027IkatanModel.mjs";
import { susunanRecorded } from "../src/data/kp2027SusunanRecorded.mjs";

const pilotASpec = {
  meta: {
    schemaVersion: "1.0",
    missionId: "kp2027-susunan-nombor",
    curriculum: "KP2027",
    year: SCOPE.year,
    spCode: SCOPE.sp,
    title: SCOPE.title,
  },
  storyArt: {
    opening: {
      src: "https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/susunan-opening-placeholder",
      alt: "Suku di laluan kebun dengan papan 29, papan kosong dan 31.",
    },
    closing: {
      src: "https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/susunan-closing-placeholder",
      alt: "Laluan kebun selepas papan tanda dilengkapkan.",
    },
  },
  copy: { wrong, partial, promptRecall },
  stops: {
    sapaan: { title: "Kenali misi hari ini", text: mission.greeting },
    misi: { title: "Cari papan tanda yang hilang", text: mission.story },
    teroka: explore,
    cuba: practice,
    ingat: recall,
    pengukuhan: { core: review, bonus, bonusInterlude: interlude },
    misiAkhir: { title: "Selesaikan papan tanda Suku", question: finishQuestion },
    penutup: { finishText: finish, physicalTransferText: extra },
  },
  requiredAudioTexts: [
    ...voiceScripts().map((s) => s.text),
    ...[...practice, ...review, ...bonus, finishQuestion].map((q) => q.hint),
  ],
};

const pilotBRaw = {
  meta: {
    schemaVersion: "1.0",
    missionId: "kp2027-ikatan-nombor",
    curriculum: "KP2027",
    year: IKATAN_SCOPE.year,
    spCode: IKATAN_SCOPE.sp,
    title: IKATAN_SCOPE.title,
  },
  storyArt: {
    opening: {
      src: "https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/ikatan-opening-placeholder",
      alt: "Suku di tepi bangku kebun sedia membahagikan benih.",
    },
    closing: {
      src: "https://media.base44.com/images/public/6a3f271e41dc4ee0d0d5abdf/ikatan-closing-placeholder",
      alt: "Dua bekas benih Suku telah lengkap disusun.",
    },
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

const pilotBClient = sanitizeClientMissionSpec(pilotBRaw, { stripReasons: true });
const pilotBReusedAudio = {
  [IKATAN_COPY.wrong]: susunanRecorded[IKATAN_COPY.wrong],
  [IKATAN_COPY.bonusInterlude]: susunanRecorded[IKATAN_COPY.bonusInterlude],
};

const resA = validateMissionSpec(pilotASpec, { audioManifest: susunanRecorded, requireAllAudio: true });
const leakA = assertClientSpecClean(pilotASpec);
const digestA = await computeAudioManifestDigest(susunanRecorded);

const resB = validateMissionSpec(pilotBClient, { audioManifest: pilotBReusedAudio, requireAllAudio: true });
const leakB = assertClientSpecClean(pilotBClient, { strictPengukuhan: true });
const digestB = await computeAudioManifestDigest(pilotBReusedAudio);

if (!resA.valid || !leakA.clean || !resB.valid || !leakB.clean) {
  console.error("Learning Engine Preflight FAILED:");
  for (const e of [...resA.errors, ...resB.errors]) console.error("  - [SPEC]", e);
  for (const l of [...leakA.leaks, ...leakB.leaks]) console.error("  - [LEAK]", l);
  process.exit(1);
}

console.log(
  JSON.stringify(
    {
      ok: true,
      pilots: [
        {
          missionId: pilotASpec.meta.missionId,
          clipCount: resA.clipCount,
          audioManifestSha256: digestA,
          clientLeaks: leakA.leaks.length,
        },
        {
          missionId: pilotBClient.meta.missionId,
          reusedClipCount: resB.clipCount,
          reusedAudioSha256: digestB,
          strictPengukuhanClientLeaks: leakB.leaks.length,
          audioStatus: "pending_owner_approval",
        },
      ],
    },
    null,
    2
  )
);
