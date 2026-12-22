// src/pages/AdminEnginePilotSusunan.jsx
// Admin-only Shadow Parity Preview route for Pilot A (Susunan Nombor KP2027 S315).
// Strictly read-only: never writes pupil progress, coins, XP, or Production data.
import React from "react";
import LearningEngineShell from "@/components/engine/LearningEngineShell";
import { SUSUNAN_KP2027_SPEC } from "@/data/engine/susunanKp2027Spec.mjs";
import { susunanRecorded } from "@/data/kp2027SusunanRecorded.mjs";

export default function AdminEnginePilotSusunan() {
  return (
    <LearningEngineShell
      spec={SUSUNAN_KP2027_SPEC}
      recorded={susunanRecorded}
      mode="preview"
    />
  );
}
