// src/data/engine/ikatanNomborKp2027Spec.mjs
// Pure client-safe Pilot B MissionSpec loader.
// Imports ONLY the build-time sanitized public JSON (ZERO imports of canonical
// server models or server graders!).
import publicSpec from "./ikatanNomborPublicSpec.json";
import { susunanRecorded } from "@/data/kp2027SusunanRecorded.mjs";
import sukuSapaanPortrait from "@/assets/images/kedudukan-sapaan-suku.webp";
import kebunOpeningScene from "@/assets/images/kedudukan-kebun-pintu.webp";

export const IKATAN_REUSED_LEDA_CLIPS = Object.freeze({
  [publicSpec.copy.wrong]: susunanRecorded[publicSpec.copy.wrong],
  [publicSpec.stops.pengukuhan.bonusInterlude]:
    susunanRecorded[publicSpec.stops.pengukuhan.bonusInterlude],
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
      src: kebunOpeningScene,
    },
    closing: {
      ...publicSpec.storyArt.closing,
      src: kebunOpeningScene,
    },
  },
});
