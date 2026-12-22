// src/pages/AdminEnginePilotIkatan.jsx
// Admin-only Preview route for Pilot B (Ikatan Nombor KP2027 · SK 1.2 · SP 1.2.1).
// Uses LearningEngineShell + zero-key client spec + preview fixture check adapter.
// Strictly read-only: never writes pupil progress, wallet, XP, or Production data.
import React from "react";
import LearningEngineShell from "@/components/engine/LearningEngineShell";
import {
  IKATAN_NOMBOR_CLIENT_SPEC,
  IKATAN_REUSED_LEDA_CLIPS,
} from "@/data/engine/ikatanNomborKp2027Spec.mjs";
import { checkIkatanSingleAnswer } from "../../base44/shared/engineGraders/ikatanNomborKp2027Grader.mjs";

export default function AdminEnginePilotIkatan() {
  return (
    <div className="space-y-2">
      <div
        role="note"
        className="mx-auto max-w-4xl rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-xs font-semibold text-sky-950"
      >
        Status Pilot B (S326): <strong>Visual / Pedagogi / Skrip Sedia · Audio Baharu Menunggu Kelulusan</strong>{" "}
        (2 klip Leda sedia ada diguna semula; tiada TTS baharu dijana).
      </div>
      <LearningEngineShell
        spec={IKATAN_NOMBOR_CLIENT_SPEC}
        recorded={IKATAN_REUSED_LEDA_CLIPS}
        allowMissingClips
        mode="preview"
        onValidateChoice={(q, choice) => checkIkatanSingleAnswer(q.id, choice.value)}
      />
    </div>
  );
}
