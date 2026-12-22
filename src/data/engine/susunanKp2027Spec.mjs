// src/data/engine/susunanKp2027Spec.mjs
// Pilot A (Shadow Parity): Declarative MissionSpec v1 for Susunan Nombor (KP2027 SP 1.1.3 / S315).
// Reuses the exact approved model and byte-identical 65-clip Leda manifest with ZERO new TTS.
import { ENGINE_SCHEMA_VERSION } from "../../../base44/shared/learningEngineSpec.mjs";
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
} from "@/data/kp2027SusunanDraft.mjs";
import { guidedCuba } from "@/lib/kp2027SusunanVisual.mjs";
import { NUMBER_BOOK_ART, SUSUNAN_OPENING_ART } from "@/data/numberBookArt.mjs";

const pilotCuba = [
  ...practice.map((q) =>
    q.id === "c3"
      ? { ...q, interactionMode: "gap_fill", touchLineValues: [39, 40, 41, 42, 43], touchLineStart: 42 }
      : { ...q, interactionMode: q.kind === "sort" ? "sequence_sort" : "gap_fill" }
  ),
  ...guidedCuba.map((task) => ({
    id: task.id,
    interactionMode: "guided_demo",
    demoId: task.demo,
    values: task.values,
    dir: task.dir,
    step: task.step,
    hintText:
      task.step === 1
        ? "Lihat arah dan kira satu langkah."
        : "Perhatikan bilangan puluh. Bilangan sa tidak berubah.",
  })),
];

const pilotIngat = recall.map((entry, idx) => ({
  ...entry,
  reverseDemoId: idx === 2 ? "one-down" : idx === 3 ? "ten-down" : null,
  lineStep: idx === 2 ? 1 : idx === 3 ? 10 : null,
  showSeedModelIndex: idx === 3 ? 1 : undefined,
}));

export const SUSUNAN_KP2027_SPEC = Object.freeze({
  meta: {
    schemaVersion: ENGINE_SCHEMA_VERSION,
    missionId: "kp2027-susunan-nombor",
    curriculum: "KP2027",
    year: SCOPE.year,
    spCode: SCOPE.sp,
    title: SCOPE.title,
    source: SCOPE.source,
    revision: "pilot-a-s315-shadow-parity",
  },
  theme: {
    worldHeader: "Kebun Suku Penyu",
    portraitAlt: "Suku Penyu di kebun",
  },
  storyArt: {
    opening: {
      src: SUSUNAN_OPENING_ART,
      alt: "Suku di laluan kebun dengan papan 29, papan kosong dan 31.",
    },
    closing: {
      src: NUMBER_BOOK_ART.order,
      alt: "Laluan kebun selepas papan tanda dilengkapkan.",
    },
  },
  copy: {
    wrong,
    partial,
    promptRecall,
  },
  stops: {
    sapaan: {
      title: "Kenali misi hari ini",
      text: mission.greeting,
      nextLabel: "Ke Misi",
    },
    misi: {
      title: "Cari papan tanda yang hilang",
      text: mission.story,
      nextLabel: "Ke Teroka",
      trackValues: [29, null, 31],
      trackCaption: "Papan tanda belum lengkap",
    },
    teroka: explore,
    cuba: pilotCuba,
    ingat: pilotIngat,
    pengukuhan: {
      core: review,
      bonus,
      bonusInterlude: interlude,
    },
    misiAkhir: {
      title: "Selesaikan papan tanda Suku",
      artAlt: "Suku dan papan tanda kosong",
      question: finishQuestion,
    },
    penutup: {
      finishText: finish,
      physicalTransferText: extra,
      trackValues: [29, 30, 31],
      trackCaption: "Laluan siap",
    },
  },
  requiredAudioTexts: [
    ...voiceScripts().map((s) => s.text),
    ...[...practice, ...review, ...bonus, finishQuestion].map((q) => q.hint),
  ],
});
