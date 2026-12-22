// src/data/engine/ikatanNomborKp2027Spec.mjs
// Pilot B: Declarative MissionSpec v1 for Ikatan Nombor KP2027 (SK 1.2, SP 1.2.1).
// Strictly sanitizes client Pengukuhan payload via sanitizeClientMissionSpec so ZERO
// Pengukuhan answer keys or exclusive post-answer reasons are exposed to the client spec.
import {
  ENGINE_SCHEMA_VERSION,
  sanitizeClientMissionSpec,
} from "../../../base44/shared/learningEngineSpec.mjs";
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
} from "../../../base44/shared/kp2027IkatanModel.mjs";
import { susunanRecorded } from "@/data/kp2027SusunanRecorded.mjs";
import sukuSapaanPortrait from "@/assets/images/kedudukan-sapaan-suku.webp";
import kebunOpeningScene from "@/assets/images/kedudukan-kebun-pintu.webp";

// Reuses ONLY verified byte-identical Leda clips already approved in Susunan & Kedudukan.
// ZERO new TTS generated; remaining clips are tracked in docs/studyquest/ikatan-pilot-b-audio-plan.json.
export const IKATAN_REUSED_LEDA_CLIPS = Object.freeze({
  [IKATAN_COPY.wrong]: susunanRecorded[IKATAN_COPY.wrong],
  [IKATAN_COPY.bonusInterlude]: susunanRecorded[IKATAN_COPY.bonusInterlude],
});

const rawSpec = {
  meta: {
    schemaVersion: ENGINE_SCHEMA_VERSION,
    missionId: "kp2027-ikatan-nombor",
    curriculum: IKATAN_SCOPE.curriculum,
    year: IKATAN_SCOPE.year,
    skCode: IKATAN_SCOPE.sk,
    spCode: IKATAN_SCOPE.sp,
    title: IKATAN_SCOPE.title,
    source: IKATAN_SCOPE.sourceNote,
    revision: "pilot-b-s326-audio-pending",
    audioStatus: "pending_owner_approval",
  },
  theme: {
    worldHeader: "Kebun Suku Penyu",
    portraitSrc: sukuSapaanPortrait,
    portraitAlt: "Suku Penyu memandang murid sambil melambai mesra di kebun.",
  },
  storyArt: {
    opening: {
      src: kebunOpeningScene,
      alt: "Suku Penyu berdiri di tepi bangku kayu kebun yang sedia untuk membahagikan benih ke dua bekas.",
    },
    closing: {
      src: kebunOpeningScene,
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
    },
    teroka: IKATAN_EXPLORE,
    cuba: IKATAN_CUBA,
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
        caption: "5 dan 3 membentuk 8 — jumlah kekal 8 benih",
      },
    },
  },
  requiredAudioTexts: [IKATAN_COPY.wrong, IKATAN_COPY.bonusInterlude],
};

// Client-safe spec: Pengukuhan `answer` and exclusive `reason` stripped by sanitizer.
export const IKATAN_NOMBOR_CLIENT_SPEC = Object.freeze(
  sanitizeClientMissionSpec(rawSpec, { stripReasons: true })
);
