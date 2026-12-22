// src/pages/AdminEnginePilotIkatan.jsx
// Admin-only Preview route for Pilot B (Ikatan Nombor KP2027 · SK 1.2 · SP 1.2.1).
// Uses build-time zero-key public JSON spec and invokes the server-authoritative
// admin-only `engineAdminPreviewCheck` function on hosted/production builds.
// Dev-only local fixture fallback is strictly gated by `import.meta.env.DEV` so
// Vite dead-code-eliminates all answer keys from static dist/assets/*.js bundles.
import React, { useCallback } from "react";
import { base44 } from "@/api/base44Client";
import LearningEngineShell from "@/components/engine/LearningEngineShell";
import {
  IKATAN_NOMBOR_CLIENT_SPEC,
  IKATAN_REUSED_LEDA_CLIPS,
} from "@/data/engine/ikatanNomborKp2027Spec.mjs";

export default function AdminEnginePilotIkatan() {
  const handlePreviewCheck = useCallback(async (q, choice, idx, attempt) => {
    const payload = {
      mission_id: IKATAN_NOMBOR_CLIENT_SPEC.meta.missionId,
      question_id: q.id,
      choice_value: choice?.value,
      attempt,
    };

    // Hosted/production builds ALWAYS verify on the server-authoritative admin endpoint
    // (protected by server-side auth.me() + admin role check; zero DB/student mutations).
    if (!import.meta.env.DEV || import.meta.env.VITE_BASE44_APP_ID) {
      const response = await base44.functions.invoke("engineAdminPreviewCheck", payload);
      const data = response?.data ?? response;
      if (!data || data.success !== true) {
        throw new Error(data?.error || "Semakan pratonton pelayan gagal.");
      }
      return {
        correct: Boolean(data.correct),
        reason: data.reason ?? null,
        resolvedDiagram: data.resolvedDiagram ?? null,
        hint: data.hint ?? null,
        helperDiagram: data.helperDiagram ?? null,
      };
    }

    // Offline local `vite dev` fallback only — dead-code-eliminated in production builds.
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
        Status Pilot B (S328):{" "}
        <strong>Visual / Pedagogi / Skrip Sedia · Audio Baharu Menunggu Kelulusan</strong>{" "}
        (1 klip Leda sedia ada diguna semula; tiada TTS baharu dijana · semakan pelayan baca sahaja).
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
