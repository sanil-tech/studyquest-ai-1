// src/data/engine/ikatanNomborKp2027Spec.mjs
// Pure client-safe Pilot B MissionSpec loader.
// Imports ONLY the build-time sanitized public JSON + client-safe recorded Leda manifest
// (ZERO imports of canonical server models, server graders, or post-answer Pengukuhan reasons!).
import publicSpec from "./ikatanNomborPublicSpec.json";
import { ikatanRecorded } from "@/data/kp2027IkatanRecorded.mjs";
import sukuSapaanPortrait from "@/assets/images/kedudukan-sapaan-suku.webp";
import ikatanOpeningScene from "@/assets/images/ikatan-kebun-pembukaan.webp";
import ikatanClosingScene from "@/assets/images/ikatan-kebun-penutup.webp";

// Full client-safe verified Leda manifest (109 public clips; post-answer Pengukuhan reasons
// are returned server-side only upon correct grading so zero answer text enters client bundles).
export const IKATAN_RECORDED_CLIPS = ikatanRecorded;

// Backwards-compatible alias
export const IKATAN_REUSED_LEDA_CLIPS = Object.freeze({
  [publicSpec.copy.wrong]: ikatanRecorded[publicSpec.copy.wrong],
});

export const IKATAN_NOMBOR_CLIENT_SPEC = Object.freeze({
  ...publicSpec,
  theme: {
    ...publicSpec.theme,
    portraitSrc: sukuSapaanPortrait,
  },
  storyArt: {
    opening: {
      ...publicSpec.storyArt.opening,
      src: ikatanOpeningScene,
    },
    closing: {
      ...publicSpec.storyArt.closing,
      src: ikatanClosingScene,
    },
  },
});
