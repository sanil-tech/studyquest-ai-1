// src/data/engine/ikatanNomborKp2027Spec.mjs
// Pure client-safe Pilot B MissionSpec loader.
// Imports ONLY the build-time sanitized public JSON (ZERO imports of canonical
// server models or server graders!).
import publicSpec from "./ikatanNomborPublicSpec.json";
import { susunanRecorded } from "@/data/kp2027SusunanRecorded.mjs";
import sukuSapaanPortrait from "@/assets/images/kedudukan-sapaan-suku.webp";
import ikatanOpeningScene from "@/assets/images/ikatan-kebun-pembukaan.webp";
import ikatanClosingScene from "@/assets/images/ikatan-kebun-penutup.webp";

// Reuse ONLY byte-identical Leda clips whose text, context, voice, and tempo match 100%.
// The bonus interlude clip is NOT reused because Misi Akhir finishes before bonus choice.
export const IKATAN_REUSED_LEDA_CLIPS = Object.freeze({
  [publicSpec.copy.wrong]: susunanRecorded[publicSpec.copy.wrong],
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
