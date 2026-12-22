#!/usr/bin/env node
// scripts/export-ikatan-public-spec.mjs
// Build-time exporter: generates BOTH
//   1. src/data/engine/ikatanNomborPublicSpec.json (100% zero-key client payload)
//   2. docs/studyquest/ikatan-pilot-b-audio-plan.json (complete runtime audio & phrase-cue plan)
// from the canonical server-only base44/shared/kp2027IkatanModel.mjs.
import fs from "node:fs";
import path from "node:path";
import {
  ENGINE_SCHEMA_VERSION,
  sanitizeClientMissionSpec,
  assertClientSpecClean,
} from "../base44/shared/learningEngineSpec.mjs";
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
  ikatanVoiceScripts,
} from "../base44/shared/kp2027IkatanModel.mjs";
import { susunanRecorded } from "../src/data/kp2027SusunanRecorded.mjs";

const scripts = ikatanVoiceScripts();
const HIDDEN_AUDIO_GROUPS = new Set(["pengukuhan-feedback", "pengukuhan-hint"]);
const publicAudioTexts = scripts.filter((s) => !HIDDEN_AUDIO_GROUPS.has(s.group)).map((s) => s.text);

const rawPublic = {
  meta: {
    schemaVersion: ENGINE_SCHEMA_VERSION,
    missionId: "kp2027-ikatan-nombor",
    curriculum: IKATAN_SCOPE.curriculum,
    year: IKATAN_SCOPE.year,
    skCode: IKATAN_SCOPE.sk,
    spCode: IKATAN_SCOPE.sp,
    title: IKATAN_SCOPE.title,
    source: IKATAN_SCOPE.sourceNote,
    revision: "pilot-b-s327-audio-pending",
    audioStatus: "pending_owner_approval",
    includeMisiAkhirInCore: true,
  },
  theme: {
    worldHeader: "Kebun Suku Penyu",
    portraitAlt: "Suku Penyu memandang murid sambil melambai mesra di kebun.",
  },
  storyArt: {
    opening: {
      src: "__ASSET_KEBUN_OPENING__",
      alt: "Suku Penyu berdiri di tepi bangku kayu kebun yang sedia untuk membahagikan 8 benih ke dua bekas.",
    },
    closing: {
      src: "__ASSET_KEBUN_OPENING__",
      alt: "Suku Penyu di kebun selepas 8 benih siap dibahagikan kepada 5 dan 3.",
    },
  },
  copy: {
    wrong: IKATAN_COPY.wrong,
    partial: IKATAN_COPY.partial,
    promptRecall: IKATAN_COPY.promptRecall,
  },
  stops: {
    sapaan: {
      title: "Kenali misi hari ini",
      text: IKATAN_MISSION.greeting,
      nextLabel: "Ke Misi",
    },
    misi: {
      title: "Bahagikan 8 benih Suku",
      text: IKATAN_MISSION.story,
      nextLabel: "Ke Teroka",
      widgetType: "part_whole_diagram",
      widgetProps: {
        whole: 8,
        partA: null,
        partB: null,
        unknown: "bothParts",
        showObjects: true,
        labelWhole: "Jumlah semua",
        labelA: "Bahagian A",
        labelB: "Bahagian B",
        caption: "8 benih perlu diagihkan ke dalam dua bekas tanpa mengubah jumlah semua",
      },
    },
    teroka: IKATAN_EXPLORE,
    cuba: IKATAN_CUBA.map((item) => {
      if (item.interactionMode !== "single_choice") return item;
      const clean = { ...item };
      delete clean.answer;
      delete clean.hint2;
      delete clean.reason;
      if (clean.diagram) {
        const d = { ...clean.diagram };
        delete d.resolvedWhole;
        delete d.resolvedPartA;
        delete d.resolvedPartB;
        clean.diagram = d;
      }
      return clean;
    }),
    ingat: IKATAN_INGAT,
    pengukuhan: {
      core: IKATAN_CORE,
      bonus: IKATAN_BONUS,
      bonusInterlude: IKATAN_COPY.bonusInterlude,
    },
    misiAkhir: {
      title: "Lengkapkan dua bekas Suku",
      artAlt: "Bangku kebun Suku untuk menyelesaikan pembahagian 8 benih.",
      question: IKATAN_FINISH_QUESTION,
    },
    penutup: {
      finishText: IKATAN_MISSION.finish,
      physicalTransferText: IKATAN_MISSION.transfer,
      widgetType: "part_whole_diagram",
      widgetProps: {
        whole: 8,
        partA: 5,
        partB: 3,
        showObjects: true,
        labelWhole: "Jumlah semua",
        labelA: "Bahagian A",
        labelB: "Bahagian B",
        caption: "5 dan 3 membentuk 8 — jumlah semua kekal 8 benih",
      },
    },
  },
  requiredAudioTexts: publicAudioTexts,
};

const sanitizedPublic = sanitizeClientMissionSpec(rawPublic, {
  stripReasons: true,
  includeMisiAkhir: true,
});

const leakCheck = assertClientSpecClean(sanitizedPublic, { strictPengukuhan: true });
if (!leakCheck.clean) {
  console.error("EXPORT BLOCKED: Client spec leak detected:", leakCheck.leaks);
  process.exit(1);
}

const publicOutPath = path.resolve("src/data/engine/ikatanNomborPublicSpec.json");
fs.writeFileSync(publicOutPath, JSON.stringify(sanitizedPublic, null, 2) + "\n");

// Build updated complete audio plan (0 new TTS generated)
const clips = scripts.map((s) => {
  const existing = susunanRecorded[s.text];
  if (existing) {
    return {
      id: s.id,
      group: s.group,
      text: s.text,
      words: s.words,
      focus: s.focus,
      status: "reused-verified-leda",
      source: "susunanRecorded",
      sha256: existing.sha256,
      url: existing.url,
      seconds: existing.seconds,
    };
  }
  return {
    id: s.id,
    group: s.group,
    text: s.text,
    words: s.words,
    focus: s.focus,
    status: "awaiting-owner-approval",
  };
});

const reusedClips = clips.filter((c) => c.status === "reused-verified-leda").length;
const newClipsNeeded = clips.length - reusedClips;
const newWords = clips.filter((c) => c.status !== "reused-verified-leda").reduce((a, b) => a + b.words, 0);
// Calibrated from S323 Kedudukan actual billing: 23.9036 credits for 138 new Leda clips (~0.1732 credits/clip)
const estimatedCredits = Number((newClipsNeeded * (23.9036 / 138)).toFixed(2));
const planningMaxWithRetakes = Number((estimatedCredits * 1.25).toFixed(2));

const audioPlan = {
  module: "kp2027-t1-mat-1.2.1-ikatan-nombor",
  revision: "pilot-b-s327-audio-pending",
  voice: "Leda (BM Malaysia, gemini_3_8_flash_tts, 0.88x playback)",
  mode: "review-only; ZERO new TTS generated without specific Pilot B approval",
  cueStrategy:
    "Phrase-separated clips for Teroka bond targets (bond:partA / bond:partB / bond:whole) and separate question + reusable choice-option clips for neutral option:0/1/2 highlighting; zero uniform timestamp guessing.",
  uniqueClips: clips.length,
  reusedClips,
  newClipsNeeded,
  newWords,
  estimatedCredits,
  planningMaxWithRetakes,
  estimateBasis:
    "Calibrated from S323 Kedudukan actual billing (23.9036 credits for 138 new Leda clips incl. 5 retakes); actual billing may differ; no top-up.",
  clips,
};

const audioOutPath = path.resolve("docs/studyquest/ikatan-pilot-b-audio-plan.json");
fs.writeFileSync(audioOutPath, JSON.stringify(audioPlan, null, 2) + "\n");

console.log(
  JSON.stringify(
    {
      exportedPublicSpec: "src/data/engine/ikatanNomborPublicSpec.json",
      exportedAudioPlan: "docs/studyquest/ikatan-pilot-b-audio-plan.json",
      uniqueClips: audioPlan.uniqueClips,
      reusedClips,
      newClipsNeeded,
      newWords,
      estimatedCredits,
      planningMaxWithRetakes,
      clientLeaks: leakCheck.leaks.length,
    },
    null,
    2
  )
);
