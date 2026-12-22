// src/pages/AdminEnginePilotIkatan.jsx
// Admin-only Preview route for Pilot B (Ikatan Nombor KP2027 · SK 1.2 · SP 1.2.1).
// Uses build-time zero-key public JSON spec; preview fixture adapter is lazy-loaded
// separately and never bundled into student specs or LessonPage.
import React, { useCallback } from "react";
import LearningEngineShell from "@/components/engine/LearningEngineShell";
import {
  IKATAN_NOMBOR_CLIENT_SPEC,
  IKATAN_REUSED_LEDA_CLIPS,
} from "@/data/engine/ikatanNomborKp2027Spec.mjs";

export default function AdminEnginePilotIkatan() {
  const handlePreviewCheck = useCallback(async (q, choice, idx, attempt) => {
    // Dev-only local fixture adapter is dead-code-eliminated by Vite during production builds,
    // ensuring ZERO server grader/answer keys ever enter static dist/assets/*.js bundles.
    if (import.meta.env.DEV) {
      const { previewCheckIkatanChoice } = await import(
        "@/data/engine/adminPreviewFixtures/ikatanPreviewAdapter.mjs"
      );
      return previewCheckIkatanChoice(q, choice, idx, attempt);
    }
    throw new Error("Semakan pelayan diperlukan pada binaan terhos.");
  }, []);

  return (
    <div className="space-y-2">
      <div
        role="note"
        className="mx-auto max-w-4xl rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-xs font-semibold text-sky-950"
      >
        Status Pilot B (S327):{" "}
        <strong>Visual / Pedagogi / Skrip Sedia · Audio Baharu Menunggu Kelulusan</strong>{" "}
        (2 klip Leda sedia ada diguna semula; tiada TTS baharu dijana).
      </div>
      <LearningEngineShell
        spec={IKATAN_NOMBOR_CLIENT_SPEC}
        recorded={IKATAN_REUSED_LEDA_CLIPS}
        allowMissingClips
        mode="preview"
        onValidateChoice={handlePreviewCheck}
      />
    </div>
  );
}
