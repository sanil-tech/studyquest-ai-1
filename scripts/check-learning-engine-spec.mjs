#!/usr/bin/env node
// scripts/check-learning-engine-spec.mjs
// Preflight gate for Learning Engine v1 specs (Pilot A Susunan + Pilot B Ikatan S327).
import fs from "node:fs";
import path from "node:path";
import {
  validateMissionSpec,
  assertClientSpecClean,
  computeAudioManifestDigest,
  ALLOWED_AUDIO_HOSTS,
} from "../base44/shared/learningEngineSpec.mjs";
import { ikatanVoiceScripts } from "../base44/shared/kp2027IkatanModel.mjs";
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
import { ikatanRecorded } from "../src/data/kp2027IkatanRecorded.mjs";
import {
  IKATAN_FEEDBACK_AUDIO,
  IKATAN_HINT2_AUDIO,
} from "../base44/shared/engineGraders/ikatanFeedbackAudio.mjs";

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

// Load build-time exported public JSON for Pilot B directly (zero runtime sanitization)
const pilotBPublic = JSON.parse(
  fs.readFileSync(path.resolve("src/data/engine/ikatanNomborPublicSpec.json"), "utf8")
);
const pilotBAudioPlan = JSON.parse(
  fs.readFileSync(path.resolve("docs/studyquest/ikatan-pilot-b-audio-plan.json"), "utf8")
);

const resA = validateMissionSpec(pilotASpec, { audioManifest: susunanRecorded, requireAllAudio: true });
const leakA = assertClientSpecClean(pilotASpec);
const digestA = await computeAudioManifestDigest(susunanRecorded);

// Validate Pilot B structure + ALL 109 client recorded Leda clips (requireAllAudio: true on public requiredAudioTexts!)
const resB = validateMissionSpec(pilotBPublic, { audioManifest: ikatanRecorded, requireAllAudio: true });
const leakB = assertClientSpecClean(pilotBPublic, { strictPengukuhan: true });
const digestB = await computeAudioManifestDigest(ikatanRecorded);

// Strict 137/137 complete audio coverage gate (fails if ANY canonical script is missing or invalid)
const canonicalIkatanScripts = ikatanVoiceScripts();
const completeCoverageErrors = [];
for (const s of canonicalIkatanScripts) {
  let clip = null;
  if (s.group === "pengukuhan-feedback") {
    clip = IKATAN_FEEDBACK_AUDIO[s.id.replace(/-ok$/, "")];
  } else if (s.group === "pengukuhan-hint" && s.id.endsWith("-h2")) {
    clip = IKATAN_HINT2_AUDIO[s.id.replace(/-h2$/, "")];
  } else {
    clip = ikatanRecorded[s.text];
  }
  if (!clip?.url || !ALLOWED_AUDIO_HOSTS.some((p) => String(clip.url).startsWith(p))) {
    completeCoverageErrors.push(`Missing or disallowed audio for ${s.id}`);
  } else if (!/^[a-f0-9]{64}$/.test(String(clip.sha256 || "")) || !(clip.seconds > 0)) {
    completeCoverageErrors.push(`Invalid hash/duration for ${s.id}`);
  }
}

const planTextSet = new Set(pilotBAudioPlan.clips.map((c) => c.text));
const missingFromAudioPlan = (pilotBPublic.requiredAudioTexts || []).filter((t) => !planTextSet.has(t));

if (
  !resA.valid ||
  !leakA.clean ||
  !resB.valid ||
  !leakB.clean ||
  missingFromAudioPlan.length > 0 ||
  completeCoverageErrors.length > 0
) {
  console.error("Learning Engine Preflight FAILED:");
  for (const e of [...resA.errors, ...resB.errors]) console.error("  - [SPEC]", e);
  for (const l of [...leakA.leaks, ...leakB.leaks]) console.error("  - [LEAK]", l);
  for (const m of missingFromAudioPlan) console.error("  - [AUDIO_PLAN_MISSING]", m);
  for (const c of completeCoverageErrors) console.error("  - [AUDIO_INCOMPLETE]", c);
  process.exit(1);
}

const totalRecordedClips =
  resB.clipCount + Object.keys(IKATAN_FEEDBACK_AUDIO).length + Object.keys(IKATAN_HINT2_AUDIO).length;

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
          missionId: pilotBPublic.meta.missionId,
          requiredAudioTextsCount: pilotBPublic.requiredAudioTexts.length,
          clientRecordedClipCount: resB.clipCount,
          serverOnlyFeedbackAudioCount: Object.keys(IKATAN_FEEDBACK_AUDIO).length,
          serverOnlyHint2AudioCount: Object.keys(IKATAN_HINT2_AUDIO).length,
          totalRecordedClips,
          canonicalScriptCount: canonicalIkatanScripts.length,
          audioPlanClips: pilotBAudioPlan.uniqueClips,
          recordedAudioSha256: digestB,
          missingFromAudioPlan: missingFromAudioPlan.length,
          strictPengukuhanClientLeaks: leakB.leaks.length,
          audioStatus: pilotBPublic.meta.audioStatus,
        },
      ],
    },
    null,
    2
  )
);
