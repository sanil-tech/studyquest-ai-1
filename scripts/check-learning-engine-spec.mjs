#!/usr/bin/env node
// scripts/check-learning-engine-spec.mjs
// Preflight gate for Learning Engine v1 specs: validates schema, S309 audio manifest
// host/SHA-256/monotonic cues, and zero client-side answer-key leaks.
import {
  validateMissionSpec,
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
import { susunanRecorded } from "../src/data/kp2027SusunanRecorded.mjs";

const pilotSpecForCli = {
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

const result = validateMissionSpec(pilotSpecForCli, {
  audioManifest: susunanRecorded,
  requireAllAudio: true,
});
const leakCheck = assertClientSpecClean(pilotSpecForCli);
const digest = await computeAudioManifestDigest(susunanRecorded);

if (!result.valid || !leakCheck.clean) {
  console.error("Learning Engine Preflight FAILED:");
  for (const err of result.errors) console.error("  - [SPEC]", err);
  for (const leak of leakCheck.leaks) console.error("  - [LEAK]", leak);
  process.exit(1);
}

console.log(
  JSON.stringify(
    {
      ok: true,
      missionId: pilotSpecForCli.meta.missionId,
      schemaVersion: pilotSpecForCli.meta.schemaVersion,
      clipCount: result.clipCount,
      audioManifestSha256: digest,
      clientLeaks: leakCheck.leaks.length,
    },
    null,
    2
  )
);
